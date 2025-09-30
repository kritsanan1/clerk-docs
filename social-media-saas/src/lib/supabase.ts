import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { Database } from '@/types/database';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Client-side Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client with service role key
export const supabaseAdmin = createClient<Database>(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Server-side Supabase client with user session
export const createServerSupabaseClient = () => {
  const cookieStore = cookies();

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return cookieStore.get(name)?.value;
      },
      set(name: string, value: string, options: any) {
        cookieStore.set({ name, value, ...options });
      },
      remove(name: string, options: any) {
        cookieStore.set({ name, value: '', ...options });
      },
    },
  });
};

// Utility functions for database operations
export const db = {
  // User operations
  async getUserProfile(clerkUserId: string) {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .single();
    
    if (error) throw error;
    return data;
  },

  async createUserProfile(profile: Database['public']['Tables']['user_profiles']['Insert']) {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .insert(profile)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateUserProfile(clerkUserId: string, updates: Database['public']['Tables']['user_profiles']['Update']) {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update(updates)
      .eq('clerk_user_id', clerkUserId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Subscription operations
  async getUserSubscription(clerkUserId: string) {
    const { data, error } = await supabaseAdmin
      .from('user_subscriptions')
      .select(`
        *,
        subscription_tiers (*)
      `)
      .eq('user_profiles.clerk_user_id', clerkUserId)
      .eq('status', 'active')
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async createUserSubscription(subscription: Database['public']['Tables']['user_subscriptions']['Insert']) {
    const { data, error } = await supabaseAdmin
      .from('user_subscriptions')
      .insert(subscription)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateUserSubscription(subscriptionId: string, updates: Database['public']['Tables']['user_subscriptions']['Update']) {
    const { data, error } = await supabaseAdmin
      .from('user_subscriptions')
      .update(updates)
      .eq('id', subscriptionId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Social accounts operations
  async getUserSocialAccounts(clerkUserId: string) {
    const { data, error } = await supabaseAdmin
      .from('social_accounts')
      .select('*')
      .eq('user_profiles.clerk_user_id', clerkUserId)
      .eq('is_active', true);
    
    if (error) throw error;
    return data;
  },

  async createSocialAccount(account: Database['public']['Tables']['social_accounts']['Insert']) {
    const { data, error } = await supabaseAdmin
      .from('social_accounts')
      .insert(account)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateSocialAccount(accountId: string, updates: Database['public']['Tables']['social_accounts']['Update']) {
    const { data, error } = await supabaseAdmin
      .from('social_accounts')
      .update(updates)
      .eq('id', accountId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteSocialAccount(accountId: string) {
    const { error } = await supabaseAdmin
      .from('social_accounts')
      .delete()
      .eq('id', accountId);
    
    if (error) throw error;
  },

  // Posts operations
  async getUserPosts(clerkUserId: string, limit = 50, offset = 0) {
    const { data, error } = await supabaseAdmin
      .from('scheduled_posts')
      .select('*')
      .eq('user_profiles.clerk_user_id', clerkUserId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (error) throw error;
    return data;
  },

  async createPost(post: Database['public']['Tables']['scheduled_posts']['Insert']) {
    const { data, error } = await supabaseAdmin
      .from('scheduled_posts')
      .insert(post)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updatePost(postId: string, updates: Database['public']['Tables']['scheduled_posts']['Update']) {
    const { data, error } = await supabaseAdmin
      .from('scheduled_posts')
      .update(updates)
      .eq('id', postId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deletePost(postId: string) {
    const { error } = await supabaseAdmin
      .from('scheduled_posts')
      .delete()
      .eq('id', postId);
    
    if (error) throw error;
  },

  // Webhook operations
  async createWebhookEvent(event: Database['public']['Tables']['webhook_events']['Insert']) {
    const { data, error } = await supabaseAdmin
      .from('webhook_events')
      .insert(event)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async markWebhookEventProcessed(eventId: string, errorMessage?: string) {
    const { data, error } = await supabaseAdmin
      .from('webhook_events')
      .update({
        processed: true,
        processed_at: new Date().toISOString(),
        error_message: errorMessage || null,
      })
      .eq('id', eventId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Utility functions
  async getUserUsageStats(clerkUserId: string) {
    const { data, error } = await supabaseAdmin
      .rpc('get_user_subscription_status', { user_clerk_id: clerkUserId });
    
    if (error) throw error;
    return data;
  },

  async canUserCreatePost(clerkUserId: string) {
    const { data, error } = await supabaseAdmin
      .rpc('can_user_create_post', { user_clerk_id: clerkUserId });
    
    if (error) throw error;
    return data;
  },

  // Additional methods for Stripe integration
  async getSubscriptionTierByStripeProductId(stripeProductId: string) {
    const { data, error } = await supabaseAdmin
      .from('subscription_tiers')
      .select('*')
      .or(`stripe_price_id_monthly.eq.${stripeProductId},stripe_price_id_yearly.eq.${stripeProductId}`)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getUserSubscriptionByStripeId(stripeSubscriptionId: string) {
    const { data, error } = await supabaseAdmin
      .from('user_subscriptions')
      .select('*')
      .eq('stripe_subscription_id', stripeSubscriptionId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getPostByPostformeId(postformePostId: string) {
    const { data, error } = await supabaseAdmin
      .from('scheduled_posts')
      .select('*')
      .eq('postforme_job_id', postformePostId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },
};