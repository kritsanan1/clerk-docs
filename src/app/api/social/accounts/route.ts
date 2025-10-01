import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { DatabaseService } from '@/lib/database'

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const user = await DatabaseService.getUserByClerkId(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const accounts = await DatabaseService.getSocialAccountsByUserId(user.id)

    const formattedAccounts = accounts.map(account => ({
      id: account.id,
      platform: account.platform,
      username: account.username,
      displayName: account.display_name,
      profileImageUrl: account.profile_image_url,
      isActive: account.is_active,
      lastSyncAt: account.last_sync_at,
      createdAt: account.created_at,
    }))

    return NextResponse.json({
      success: true,
      accounts: formattedAccounts,
    })
  } catch (error) {
    console.error('Error fetching social accounts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}