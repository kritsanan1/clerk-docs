import { createClient } from '@bolt-io/client';
import type { User, SocialAccount, ScheduledPost, UserSubscription, SubscriptionTier, WebhookEvent, UsageStats, Analytics } from '@/types/database';

// Database client configuration
const boltClient = createClient({
  url: process.env.DATABASE_URL!,
});

// Database schema creation
export async function initializeDatabase() {
  try {
    // Create users table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        clerk_id VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        first_name VARCHAR(255),
        last_name VARCHAR(255),
        profile_image_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        subscription_id UUID REFERENCES user_subscriptions(id),
        onboarding_completed BOOLEAN DEFAULT FALSE
      )
    `;

    // Create subscription tiers table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS subscription_tiers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price_monthly INTEGER NOT NULL,
        price_yearly INTEGER NOT NULL,
        stripe_price_id_monthly VARCHAR(255),
        stripe_price_id_yearly VARCHAR(255),
        features JSONB NOT NULL DEFAULT '[]',
        limits JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Create user subscriptions table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS user_subscriptions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subscription_tier_id UUID NOT NULL REFERENCES subscription_tiers(id),
        stripe_subscription_id VARCHAR(255) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
        current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
        cancel_at_period_end BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Create social accounts table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS social_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        platform VARCHAR(50) NOT NULL,
        platform_user_id VARCHAR(255) NOT NULL,
        username VARCHAR(255) NOT NULL,
        display_name VARCHAR(255) NOT NULL,
        profile_image_url TEXT,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        token_expires_at TIMESTAMP WITH TIME ZONE,
        is_active BOOLEAN DEFAULT TRUE,
        last_sync_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, platform, platform_user_id)
      )
    `;

    // Create scheduled posts table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS scheduled_posts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        media_urls JSONB DEFAULT '[]',
        scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
        timezone VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        platforms JSONB NOT NULL DEFAULT '[]',
        platform_specific_data JSONB DEFAULT '{}',
        postforme_post_id VARCHAR(255),
        published_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Create webhook events table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS webhook_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_type VARCHAR(100) NOT NULL,
        source VARCHAR(50) NOT NULL,
        payload JSONB NOT NULL,
        processed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Create usage stats table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS usage_stats (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
        current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
        posts_published INTEGER DEFAULT 0,
        posts_scheduled INTEGER DEFAULT 0,
        social_accounts_connected INTEGER DEFAULT 0,
        last_reset_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `;

    // Create analytics table
    await boltClient.sql`
      CREATE TABLE IF NOT EXISTS analytics (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        social_account_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
        platform VARCHAR(50) NOT NULL,
        date DATE NOT NULL,
        metrics JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, social_account_id, date)
      )
    `;

    // Create indexes for performance
    await boltClient.sql`
      CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_social_accounts_user_id ON social_accounts(user_id);
      CREATE INDEX IF NOT EXISTS idx_social_accounts_platform ON social_accounts(platform);
      CREATE INDEX IF NOT EXISTS idx_scheduled_posts_user_id ON scheduled_posts(user_id);
      CREATE INDEX IF NOT EXISTS idx_scheduled_posts_scheduled_for ON scheduled_posts(scheduled_for);
      CREATE INDEX IF NOT EXISTS idx_scheduled_posts_status ON scheduled_posts(status);
      CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON webhook_events(processed);
      CREATE INDEX IF NOT EXISTS idx_usage_stats_user_id ON usage_stats(user_id);
      CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);
      CREATE INDEX IF NOT EXISTS idx_analytics_date ON analytics(date);
    `;

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Database query functions
export class DatabaseService {
  // User operations
  static async createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>) {
    const result = await boltClient.sql`
      INSERT INTO users (clerk_id, email, first_name, last_name, profile_image_url, onboarding_completed)
      VALUES (${userData.clerk_id}, ${userData.email}, ${userData.first_name}, ${userData.last_name}, ${userData.profile_image_url}, ${userData.onboarding_completed})
      RETURNING *
    `;
    return result[0] as User;
  }

  static async getUserByClerkId(clerkId: string) {
    const result = await boltClient.sql`
      SELECT * FROM users WHERE clerk_id = ${clerkId}
    `;
    return result[0] as User | undefined;
  }

  static async getUserWithSubscription(clerkId: string) {
    const result = await boltClient.sql`
      SELECT u.*, s.*, st.*
      FROM users u
      LEFT JOIN user_subscriptions s ON u.subscription_id = s.id
      LEFT JOIN subscription_tiers st ON s.subscription_tier_id = st.id
      WHERE u.clerk_id = ${clerkId}
    `;
    return result[0];
  }

  // Social accounts operations
  static async createSocialAccount(accountData: Omit<SocialAccount, 'id' | 'created_at' | 'updated_at'>) {
    const result = await boltClient.sql`
      INSERT INTO social_accounts (user_id, platform, platform_user_id, username, display_name, profile_image_url, access_token, refresh_token, token_expires_at, is_active)
      VALUES (${accountData.user_id}, ${accountData.platform}, ${accountData.platform_user_id}, ${accountData.username}, ${accountData.display_name}, ${accountData.profile_image_url}, ${accountData.access_token}, ${accountData.refresh_token}, ${accountData.token_expires_at}, ${accountData.is_active})
      RETURNING *
    `;
    return result[0] as SocialAccount;
  }

  static async getSocialAccountsByUserId(userId: string) {
    const result = await boltClient.sql`
      SELECT * FROM social_accounts WHERE user_id = ${userId} AND is_active = true
      ORDER BY created_at DESC
    `;
    return result as SocialAccount[];
  }

  // Posts operations
  static async createScheduledPost(postData: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'>) {
    const result = await boltClient.sql`
      INSERT INTO scheduled_posts (user_id, content, media_urls, scheduled_for, timezone, status, platforms, platform_specific_data)
      VALUES (${postData.user_id}, ${JSON.stringify(postData.media_urls)}, ${postData.scheduled_for}, ${postData.timezone}, ${postData.status}, ${JSON.stringify(postData.platforms)}, ${JSON.stringify(postData.platform_specific_data)})
      RETURNING *
    `;
    return result[0] as ScheduledPost;
  }

  static async getScheduledPostsByUserId(userId: string, limit = 50, offset = 0) {
    const result = await boltClient.sql`
      SELECT * FROM scheduled_posts 
      WHERE user_id = ${userId}
      ORDER BY scheduled_for DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
    return result as ScheduledPost[];
  }

  // Subscription operations
  static async createUserSubscription(subscriptionData: Omit<UserSubscription, 'id' | 'created_at' | 'updated_at'>) {
    const result = await boltClient.sql`
      INSERT INTO user_subscriptions (user_id, subscription_tier_id, stripe_subscription_id, status, current_period_start, current_period_end, cancel_at_period_end)
      VALUES (${subscriptionData.user_id}, ${subscriptionData.subscription_tier_id}, ${subscriptionData.stripe_subscription_id}, ${subscriptionData.status}, ${subscriptionData.current_period_start}, ${subscriptionData.current_period_end}, ${subscriptionData.cancel_at_period_end})
      RETURNING *
    `;
    return result[0] as UserSubscription;
  }

  // Webhook operations
  static async createWebhookEvent(eventData: Omit<WebhookEvent, 'id' | 'created_at'>) {
    const result = await boltClient.sql`
      INSERT INTO webhook_events (event_type, source, payload, processed)
      VALUES (${eventData.event_type}, ${eventData.source}, ${JSON.stringify(eventData.payload)}, ${eventData.processed})
      RETURNING *
    `;
    return result[0] as WebhookEvent;
  }

  // Usage stats operations
  static async getUsageStats(userId: string) {
    const result = await boltClient.sql`
      SELECT * FROM usage_stats WHERE user_id = ${userId}
      ORDER BY current_period_start DESC
      LIMIT 1
    `;
    return result[0] as UsageStats | undefined;
  }

  static async incrementUsageStats(userId: string, field: 'posts_published' | 'posts_scheduled' | 'social_accounts_connected') {
    const result = await boltClient.sql`
      INSERT INTO usage_stats (user_id, current_period_start, current_period_end, ${field})
      VALUES (${userId}, NOW(), NOW() + INTERVAL '1 month', 1)
      ON CONFLICT (user_id, current_period_start)
      DO UPDATE SET ${field} = usage_stats.${field} + 1, updated_at = NOW()
      RETURNING *
    `;
    return result[0] as UsageStats;
  }
}

export { boltClient };