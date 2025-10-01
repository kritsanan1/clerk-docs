import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PostformeClient } from '@/lib/postforme'
import { DatabaseService } from '@/lib/database'
import { SOCIAL_PLATFORMS } from '@/lib/constants'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { platform, code, state } = await request.json()

    // Validate platform
    const platformConfig = SOCIAL_PLATFORMS.find(p => p.id === platform)
    if (!platformConfig) {
      return NextResponse.json(
        { error: 'Invalid platform' },
        { status: 400 }
      )
    }

    // Get user
    const user = await DatabaseService.getUserByClerkId(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Exchange OAuth code for tokens
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/social/connect`
    const authData = await PostformeClient.exchangeOAuthCode(
      platform,
      code,
      redirectUri
    )

    // Create social account in our database
    const socialAccount = await DatabaseService.createSocialAccount({
      user_id: user.id,
      platform,
      platform_user_id: authData.user_info.id,
      username: authData.user_info.username,
      display_name: authData.user_info.display_name,
      profile_image_url: authData.user_info.profile_image_url,
      access_token: authData.access_token,
      refresh_token: authData.refresh_token,
      token_expires_at: authData.expires_in 
        ? new Date(Date.now() + authData.expires_in * 1000).toISOString()
        : null,
      is_active: true,
    })

    // Also create account in Postforme.dev
    try {
      await PostformeClient.connectSocialAccount(user.id, platform, {
        access_token: authData.access_token,
        refresh_token: authData.refresh_token,
        expires_at: authData.expires_in 
          ? new Date(Date.now() + authData.expires_in * 1000).toISOString()
          : undefined,
      })
    } catch (error) {
      console.error('Error connecting to Postforme.dev:', error)
      // Continue anyway - we have the account in our database
    }

    // Update usage stats
    await DatabaseService.incrementUsageStats(user.id, 'social_accounts_connected')

    return NextResponse.json({
      success: true,
      account: {
        id: socialAccount.id,
        platform: socialAccount.platform,
        username: socialAccount.username,
        displayName: socialAccount.display_name,
        profileImageUrl: socialAccount.profile_image_url,
        isActive: socialAccount.is_active,
      },
    })
  } catch (error) {
    console.error('Error connecting social account:', error)
    return NextResponse.json(
      { error: 'Failed to connect account' },
      { status: 500 }
    )
  }
}