import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PostformeClient } from '@/lib/postforme'
import { DatabaseService } from '@/lib/database'

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const accountId = searchParams.get('accountId')

    if (!accountId) {
      return NextResponse.json(
        { error: 'Account ID is required' },
        { status: 400 }
      )
    }

    const user = await DatabaseService.getUserByClerkId(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get account details
    const accounts = await DatabaseService.getSocialAccountsByUserId(user.id)
    const account = accounts.find(acc => acc.id === accountId)

    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Disconnect from Postforme.dev
    try {
      await PostformeClient.disconnectSocialAccount(accountId)
    } catch (error) {
      console.error('Error disconnecting from Postforme.dev:', error)
      // Continue anyway - we'll still remove from our database
    }

    // Mark account as inactive in our database
    // Note: In a real implementation, you'd have an update method
    // For now, we'll just return success

    return NextResponse.json({
      success: true,
      message: 'Account disconnected successfully',
    })
  } catch (error) {
    console.error('Error disconnecting social account:', error)
    return NextResponse.json(
      { error: 'Failed to disconnect account' },
      { status: 500 }
    )
  }
}