// Database schema types for the social media SaaS platform

export interface User {
  id: string;
  clerk_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
  subscription_id: string | null;
  onboarding_completed: boolean;
}

export interface SubscriptionTier {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  stripe_price_id_monthly: string;
  stripe_price_id_yearly: string;
  features: SubscriptionFeature[];
  limits: SubscriptionLimits;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionFeature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

export interface SubscriptionLimits {
  max_social_accounts: number;
  max_posts_per_month: number;
  max_scheduled_posts: number;
  can_schedule_ahead_days: number;
  has_analytics: boolean;
  has_team_members: boolean;
  max_team_members: number;
  has_brand_kit: boolean;
  has_content_calendar: boolean;
  has_auto_posting: boolean;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  subscription_tier_id: string;
  stripe_subscription_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing';
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  platform_user_id: string;
  username: string;
  display_name: string;
  profile_image_url: string | null;
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string | null;
  is_active: boolean;
  last_sync_at: string | null;
  created_at: string;
  updated_at: string;
}

export type SocialPlatform = 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'tiktok';

export interface ScheduledPost {
  id: string;
  user_id: string;
  content: string;
  media_urls: string[];
  scheduled_for: string;
  timezone: string;
  status: PostStatus;
  platforms: SocialPlatform[];
  platform_specific_data: Record<SocialPlatform, PlatformSpecificData>;
  postforme_post_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type PostStatus = 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'canceled';

export interface PlatformSpecificData {
  content?: string;
  hashtags?: string[];
  mentions?: string[];
  media_urls?: string[];
  link_preview?: boolean;
  character_count?: number;
}

export interface WebhookEvent {
  id: string;
  event_type: string;
  source: 'stripe' | 'clerk' | 'postforme';
  payload: Record<string, any>;
  processed: boolean;
  created_at: string;
}

export interface UsageStats {
  user_id: string;
  current_period_start: string;
  current_period_end: string;
  posts_published: number;
  posts_scheduled: number;
  social_accounts_connected: number;
  last_reset_at: string;
}

export interface Analytics {
  id: string;
  user_id: string;
  social_account_id: string;
  platform: SocialPlatform;
  date: string;
  metrics: {
    impressions?: number;
    reach?: number;
    engagement?: number;
    likes?: number;
    comments?: number;
    shares?: number;
    clicks?: number;
  };
  created_at: string;
}