import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs';
import { db, supabaseAdmin } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  try {
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user subscription
    const subscription = await db.getUserSubscription(user.id);
    
    // Get subscription tier if subscription exists
    let subscriptionTier = null;
    if (subscription) {
      const { data, error } = await supabaseAdmin
        .from('subscription_tiers')
        .select('*')
        .eq('id', subscription.subscription_tier_id)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      subscriptionTier = data;
    }

    // Get usage stats
    const usageStats = await db.getUserUsageStats(user.id);
    
    // Check if user can create post
    const canCreatePost = await db.canUserCreatePost(user.id);

    return NextResponse.json({
      success: true,
      data: {
        subscription,
        subscriptionTier,
        canCreatePost,
        usageStats: usageStats?.[0] || null,
      },
    });
  } catch (error) {
    console.error('Subscription status error:', error);
    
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