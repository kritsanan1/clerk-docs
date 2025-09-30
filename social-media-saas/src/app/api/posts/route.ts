import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs';
import { db } from '@/lib/supabase';
import { postformeUtils } from '@/lib/postforme';
import { createPostSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = createPostSchema.parse(body);

    // Get user profile
    const userProfile = await db.getUserProfile(user.id);
    if (!userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Check if user can create post
    const canCreatePost = await db.canUserCreatePost(user.id);
    if (!canCreatePost) {
      return NextResponse.json(
        { error: 'Post limit reached for your subscription tier' },
        { status: 403 }
      );
    }

    // Validate content for each platform
    for (const platform of validatedData.platforms) {
      const validation = postformeUtils.validatePostContent(validatedData.content, platform);
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error },
          { status: 400 }
        );
      }
    }

    // Create post in database
    const post = await db.createPost({
      user_id: userProfile.id,
      content: validatedData.content,
      media_urls: validatedData.media_urls || [],
      platforms: validatedData.platforms,
      scheduled_for: validatedData.scheduled_for,
      timezone: validatedData.timezone,
      status: 'draft',
    });

    // If not a draft, schedule with Postforme
    if (validatedData.status !== 'draft') {
      try {
        const postformePost = await postformeUtils.createScheduledPost({
          content: validatedData.content,
          media_urls: validatedData.media_urls || [],
          platforms: validatedData.platforms,
          scheduled_for: validatedData.scheduled_for,
          timezone: validatedData.timezone,
        });

        // Update post with Postforme job ID
        await db.updatePost(post.id, {
          postforme_job_id: postformePost.id,
          status: 'scheduled',
        });

        return NextResponse.json({
          success: true,
          data: {
            post: {
              ...post,
              postforme_job_id: postformePost.id,
              status: 'scheduled',
            },
          },
        });
      } catch (error) {
        console.error('Postforme scheduling error:', error);
        
        // Update post status to failed
        await db.updatePost(post.id, {
          status: 'failed',
          error_message: error instanceof Error ? error.message : 'Scheduling failed',
        });

        return NextResponse.json(
          { error: 'Failed to schedule post with social media platforms' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: { post },
    });
  } catch (error) {
    console.error('Create post error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');

    const offset = (page - 1) * limit;

    // Get user posts
    const posts = await db.getUserPosts(user.id, limit, offset);

    // Filter by status if provided
    const filteredPosts = status 
      ? posts.filter(post => post.status === status)
      : posts;

    return NextResponse.json({
      success: true,
      data: {
        posts: filteredPosts,
        pagination: {
          page,
          limit,
          total: filteredPosts.length,
          totalPages: Math.ceil(filteredPosts.length / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}