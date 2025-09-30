-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE subscription_status AS ENUM ('active', 'canceled', 'past_due', 'unpaid', 'trialing');
CREATE TYPE post_status AS ENUM ('draft', 'scheduled', 'published', 'failed', 'canceled');
CREATE TYPE social_platform AS ENUM ('twitter', 'facebook', 'instagram', 'linkedin', 'tiktok', 'youtube');
CREATE TYPE webhook_source AS ENUM ('stripe', 'clerk', 'postforme');

-- User profiles table
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_user_id TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    first_name TEXT,
    last_name TEXT,
    avatar_url TEXT,
    stripe_customer_id TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Subscription tiers table
CREATE TABLE subscription_tiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    price_monthly INTEGER NOT NULL, -- in cents
    price_yearly INTEGER NOT NULL, -- in cents
    stripe_price_id_monthly TEXT,
    stripe_price_id_yearly TEXT,
    features JSONB NOT NULL DEFAULT '[]',
    limits JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User subscriptions table
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    subscription_tier_id UUID NOT NULL REFERENCES subscription_tiers(id),
    stripe_subscription_id TEXT UNIQUE,
    stripe_customer_id TEXT,
    status subscription_status DEFAULT 'trialing',
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Social media accounts table
CREATE TABLE social_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    platform social_platform NOT NULL,
    platform_user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, platform, platform_user_id)
);

-- Scheduled posts table
CREATE TABLE scheduled_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    media_urls JSONB DEFAULT '[]',
    platforms JSONB NOT NULL DEFAULT '[]',
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    status post_status DEFAULT 'draft',
    postforme_job_id TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Webhook events table
CREATE TABLE webhook_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type TEXT NOT NULL,
    event_id TEXT UNIQUE NOT NULL,
    source webhook_source NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_user_profiles_clerk_user_id ON user_profiles(clerk_user_id);
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_stripe_subscription_id ON user_subscriptions(stripe_subscription_id);
CREATE INDEX idx_social_accounts_user_id ON social_accounts(user_id);
CREATE INDEX idx_social_accounts_platform ON social_accounts(platform);
CREATE INDEX idx_scheduled_posts_user_id ON scheduled_posts(user_id);
CREATE INDEX idx_scheduled_posts_status ON scheduled_posts(status);
CREATE INDEX idx_scheduled_posts_scheduled_for ON scheduled_posts(scheduled_for);
CREATE INDEX idx_webhook_events_source ON webhook_events(source);
CREATE INDEX idx_webhook_events_processed ON webhook_events(processed);
CREATE INDEX idx_webhook_events_event_id ON webhook_events(event_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscription_tiers_updated_at BEFORE UPDATE ON subscription_tiers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_social_accounts_updated_at BEFORE UPDATE ON social_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_scheduled_posts_updated_at BEFORE UPDATE ON scheduled_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE scheduled_posts ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (clerk_user_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (clerk_user_id = auth.jwt() ->> 'sub');

-- User subscriptions policies
CREATE POLICY "Users can view own subscription" ON user_subscriptions
    FOR SELECT USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

-- Social accounts policies
CREATE POLICY "Users can view own social accounts" ON social_accounts
    FOR SELECT USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can insert own social accounts" ON social_accounts
    FOR INSERT WITH CHECK (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can update own social accounts" ON social_accounts
    FOR UPDATE USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can delete own social accounts" ON social_accounts
    FOR DELETE USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

-- Scheduled posts policies
CREATE POLICY "Users can view own posts" ON scheduled_posts
    FOR SELECT USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can insert own posts" ON scheduled_posts
    FOR INSERT WITH CHECK (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can update own posts" ON scheduled_posts
    FOR UPDATE USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

CREATE POLICY "Users can delete own posts" ON scheduled_posts
    FOR DELETE USING (user_id IN (
        SELECT id FROM user_profiles WHERE clerk_user_id = auth.jwt() ->> 'sub'
    ));

-- Insert default subscription tiers
INSERT INTO subscription_tiers (name, description, price_monthly, price_yearly, features, limits) VALUES
('Free', 'Perfect for getting started', 0, 0, 
 '["Basic scheduling", "1 social account", "Email support"]',
 '{"posts_per_month": 10, "social_accounts": 1, "scheduled_posts": 5, "team_members": 1}'),
 
('Pro', 'For growing businesses', 2900, 29000, 
 '["Advanced scheduling", "5 social accounts", "Analytics", "Priority support"]',
 '{"posts_per_month": 100, "social_accounts": 5, "scheduled_posts": 50, "team_members": 3}'),
 
('Enterprise', 'For large teams', 9900, 99000, 
 '["Unlimited scheduling", "Unlimited accounts", "Advanced analytics", "White-label", "Dedicated support"]',
 '{"posts_per_month": -1, "social_accounts": -1, "scheduled_posts": -1, "team_members": -1}');

-- Create function to get user subscription status
CREATE OR REPLACE FUNCTION get_user_subscription_status(user_clerk_id TEXT)
RETURNS TABLE (
    tier_name TEXT,
    status subscription_status,
    current_period_end TIMESTAMP WITH TIME ZONE,
    limits JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        st.name,
        us.status,
        us.current_period_end,
        st.limits
    FROM user_profiles up
    JOIN user_subscriptions us ON up.id = us.user_id
    JOIN subscription_tiers st ON us.subscription_tier_id = st.id
    WHERE up.clerk_user_id = user_clerk_id
    AND us.status IN ('active', 'trialing')
    ORDER BY us.created_at DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user can create post
CREATE OR REPLACE FUNCTION can_user_create_post(user_clerk_id TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_limits JSONB;
    current_posts INTEGER;
    posts_limit INTEGER;
BEGIN
    -- Get user limits
    SELECT limits INTO user_limits
    FROM get_user_subscription_status(user_clerk_id);
    
    -- If no subscription found, return false
    IF user_limits IS NULL THEN
        RETURN false;
    END IF;
    
    -- Check if unlimited posts
    posts_limit := (user_limits->>'posts_per_month')::INTEGER;
    IF posts_limit = -1 THEN
        RETURN true;
    END IF;
    
    -- Count current month posts
    SELECT COUNT(*) INTO current_posts
    FROM scheduled_posts sp
    JOIN user_profiles up ON sp.user_id = up.id
    WHERE up.clerk_user_id = user_clerk_id
    AND sp.created_at >= date_trunc('month', NOW())
    AND sp.status IN ('scheduled', 'published');
    
    RETURN current_posts < posts_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;