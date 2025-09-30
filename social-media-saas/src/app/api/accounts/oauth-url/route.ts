import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs';
import { postformeUtils } from '@/lib/postforme';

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
    const platform = searchParams.get('platform');

    if (!platform) {
      return NextResponse.json(
        { error: 'Platform parameter is required' },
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

    // Get OAuth URL from Postforme
    const authUrl = await postformeUtils.getOAuthUrl(platform);

    return NextResponse.json({
      success: true,
      data: {
        auth_url: authUrl,
        platform,
      },
    });
  } catch (error) {
    console.error('OAuth URL error:', error);
    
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