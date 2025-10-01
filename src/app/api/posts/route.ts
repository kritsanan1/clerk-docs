import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { PostformeClient } from '@/lib/postforme'
import { DatabaseService } from '@/lib/database'
import { SOCIAL_PLATFORMS } from '@/lib/constants'
import type { CreatePostRequest } from '@/types/api'

export async function POST(request: NextRequest) {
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

    const postData: CreatePostRequest = await request.json()

    // Validate platforms
    const invalidPlatforms = postData.platforms.filter(
      platform => !SOCIAL_PLATFORMS.find(p => p.id === platform)
    )

    if (invalidPlatforms.length > 0) {
      return NextResponse.json(
        { error: `Invalid platforms: ${invalidPlatforms.join(', ')}` },
        { status: 400 }
      )
    }

    // Check if user has connected accounts for the platforms
    const connectedAccounts = await DatabaseService.getSocialAccountsByUserId(user.id)
    const connectedPlatforms = connectedAccounts.map(acc => acc.platform)
    
    const missingPlatforms = postData.platforms.filter(
      platform => !connectedPlatforms.includes(platform as any)
    )

    if (missingPlatforms.length > 0) {
      return NextResponse.json(
        { error: `Please connect accounts for: ${missingPlatforms.join(', ')}` },
        { status: 400 }
      )
    }

    // Validate character limits for each platform
    for (const platform of postData.platforms) {
      const platformConfig = SOCIAL_PLATFORMS.find(p => p.id === platform)
      if (platformConfig && postData.content.length > platformConfig.characterLimit) {
        return NextResponse.json(
          { error: `Content too long for ${platformConfig.name} (max ${platformConfig.characterLimit} characters)` },
          { status: 400 }
        )
      }
    }

    // Create post in our database
    const scheduledPost = await DatabaseService.createScheduledPost({
      user_id: user.id,
      content: postData.content,
      media_urls: postData.mediaUrls || [],
      scheduled_for: postData.scheduledFor,
      timezone: postData.timezone,
      status: 'draft',
      platforms: postData.platforms,
      platform_specific_data: postData.platformSpecificData || {},
    })

    // Create post in Postforme.dev
    try {
      const postformePost = await PostformeClient.createPost({
        content: postData.content,
        platforms: postData.platforms,
        scheduled_for: postData.scheduledFor,
        media_urls: postData.mediaUrls,
        platform_specific_data: postData.platformSpecificData,
      })

      // Update our post with Postforme ID
      // Note: In a real implementation, you'd have an update method
      console.log('Post created in Postforme.dev:', postformePost.id)
    } catch (error) {
      console.error('Error creating post in Postforme.dev:', error)
      // Continue anyway - we have the post in our database
    }

    // Update usage stats
    await DatabaseService.incrementUsageStats(user.id, 'posts_scheduled')

    return NextResponse.json({
      success: true,
      post: {
        id: scheduledPost.id,
        content: scheduledPost.content,
        mediaUrls: scheduledPost.media_urls,
        scheduledFor: scheduledPost.scheduled_for,
        timezone: scheduledPost.timezone,
        status: scheduledPost.status,
        platforms: scheduledPost.platforms,
        createdAt: scheduledPost.created_at,
      },
    })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const posts = await DatabaseService.getScheduledPostsByUserId(user.id, limit, offset)

    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      mediaUrls: post.media_urls,
      scheduledFor: post.scheduled_for,
      timezone: post.timezone,
      status: post.status,
      platforms: post.platforms,
      publishedAt: post.published_at,
      createdAt: post.created_at,
      updatedAt: post.updated_at,
    }))

    return NextResponse.json({
      success: true,
      posts: formattedPosts,
    })
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}