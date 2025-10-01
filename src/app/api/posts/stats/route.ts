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

    // Get all posts for the user
    const posts = await DatabaseService.getScheduledPostsByUserId(user.id, 1000, 0)
    
    // Calculate stats
    const total = posts.length
    const byStatus = posts.reduce((acc, post) => {
      acc[post.status] = (acc[post.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const byPlatform = posts.reduce((acc, post) => {
      post.platforms.forEach(platform => {
        acc[platform] = (acc[platform] || 0) + 1
      })
      return acc
    }, {} as Record<string, number>)

    const now = new Date()
    const upcoming = posts.filter(post => 
      new Date(post.scheduled_for) > now && post.status === 'scheduled'
    ).length

    const thisMonth = new Date()
    thisMonth.setDate(1)
    thisMonth.setHours(0, 0, 0, 0)
    
    const publishedThisMonth = posts.filter(post => 
      post.published_at && new Date(post.published_at) >= thisMonth
    ).length

    return NextResponse.json({
      success: true,
      stats: {
        total,
        byStatus,
        byPlatform,
        upcoming,
        publishedThisMonth,
      },
    })
  } catch (error) {
    console.error('Error fetching post stats:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}