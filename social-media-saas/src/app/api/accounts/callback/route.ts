import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs';
import { postformeUtils } from '@/lib/postforme';
import { db } from '@/lib/supabase';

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
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const platform = searchParams.get('platform') || state;

    if (!code || !platform) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Validate platform
    const supportedPlatforms = ['twitter', 'facebook', 'instagram', 'linkedin', 'tiktok', 'youtube'];
    if (!supportedPlatforms.includes(platform)) {
      return NextResponse.json(
        { error: 'Unsupported platform' },
        { status: 400 }
      );
    }

    // Get user profile
    const userProfile = await db.getUserProfile(user.id);
    if (!userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Connect account using Postforme
    const accountData = await postformeUtils.connectAccount(platform, code);

    // Store account in database
    const socialAccount = await db.createSocialAccount({
      user_id: userProfile.id,
      platform: platform as any,
      platform_user_id: accountData.id,
      username: accountData.username,
      display_name: accountData.display_name,
      avatar_url: accountData.avatar_url,
      access_token: accountData.access_token,
      refresh_token: accountData.refresh_token,
      token_expires_at: accountData.token_expires_at,
      is_active: accountData.is_connected,
    });

    // Redirect to accounts page with success message
    const redirectUrl = new URL('/accounts', req.url);
    redirectUrl.searchParams.set('connected', platform);
    redirectUrl.searchParams.set('success', 'true');

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error('OAuth callback error:', error);
    
    // Redirect to accounts page with error message
    const redirectUrl = new URL('/accounts', req.url);
    redirectUrl.searchParams.set('error', 'connection_failed');
    
    return NextResponse.redirect(redirectUrl);
  }
}