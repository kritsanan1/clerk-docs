'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Tables } from '@/types/database';

interface SubscriptionContextType {
  subscription: Tables<'user_subscriptions'> | null;
  subscriptionTier: Tables<'subscription_tiers'> | null;
  loading: boolean;
  error: string | null;
  refreshSubscription: () => Promise<void>;
  canCreatePost: boolean;
  usageStats: {
    posts_this_month: number;
    social_accounts: number;
    scheduled_posts: number;
    limits: {
      posts_per_month: number;
      social_accounts: number;
      scheduled_posts: number;
    };
  } | null;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const [subscription, setSubscription] = useState<Tables<'user_subscriptions'> | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState<Tables<'subscription_tiers'> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canCreatePost, setCanCreatePost] = useState(false);
  const [usageStats, setUsageStats] = useState<SubscriptionContextType['usageStats']>(null);

  const fetchSubscription = async () => {
    if (!user || !isLoaded) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/subscription/status');
      if (!response.ok) {
        throw new Error('Failed to fetch subscription status');
      }

      const data = await response.json();
      
      if (data.success) {
        setSubscription(data.data.subscription);
        setSubscriptionTier(data.data.subscriptionTier);
        setCanCreatePost(data.data.canCreatePost);
        setUsageStats(data.data.usageStats);
      } else {
        setError(data.error || 'Failed to fetch subscription');
      }
    } catch (err) {
      console.error('Error fetching subscription:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoaded && user) {
      fetchSubscription();
    } else if (isLoaded && !user) {
      setLoading(false);
    }
  }, [user, isLoaded]);

  const refreshSubscription = async () => {
    await fetchSubscription();
  };

  const value: SubscriptionContextType = {
    subscription,
    subscriptionTier,
    loading,
    error,
    refreshSubscription,
    canCreatePost,
    usageStats,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}