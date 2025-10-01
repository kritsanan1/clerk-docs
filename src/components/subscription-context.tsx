'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { UserSubscription, SubscriptionTier } from '@/types/database'

interface SubscriptionContextType {
  subscription: UserSubscription | null
  tier: SubscriptionTier | null
  isLoading: boolean
  hasActiveSubscription: boolean
  canAccessFeature: (feature: string) => boolean
  isWithinLimits: (limitType: string, currentUsage: number) => boolean
  refetch: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null)
  const [tier, setTier] = useState<SubscriptionTier | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchSubscription = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/subscription/status')
      const data = await response.json()
      
      if (data.success) {
        setSubscription(data.subscription)
        // In a real app, you'd fetch the tier details from the subscription
        // For now, we'll use mock data
        setTier({
          id: 'pro',
          name: 'Pro',
          description: 'For growing businesses',
          price_monthly: 2900,
          price_yearly: 29000,
          stripe_price_id_monthly: 'price_pro_monthly',
          stripe_price_id_yearly: 'price_pro_yearly',
          features: [],
          limits: {
            max_social_accounts: -1,
            max_posts_per_month: -1,
            max_scheduled_posts: -1,
            can_schedule_ahead_days: 365,
            has_analytics: true,
            has_team_members: false,
            max_team_members: 0,
            has_brand_kit: true,
            has_content_calendar: true,
            has_auto_posting: true,
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSubscription()
  }, [])

  const hasActiveSubscription = subscription?.status === 'active'

  const canAccessFeature = (feature: string): boolean => {
    if (!tier) return false
    
    switch (feature) {
      case 'analytics':
        return tier.limits.has_analytics
      case 'team_members':
        return tier.limits.has_team_members
      case 'brand_kit':
        return tier.limits.has_brand_kit
      case 'content_calendar':
        return tier.limits.has_content_calendar
      case 'auto_posting':
        return tier.limits.has_auto_posting
      default:
        return false
    }
  }

  const isWithinLimits = (limitType: string, currentUsage: number): boolean => {
    if (!tier) return false
    
    switch (limitType) {
      case 'social_accounts':
        return tier.limits.max_social_accounts === -1 || currentUsage < tier.limits.max_social_accounts
      case 'posts_per_month':
        return tier.limits.max_posts_per_month === -1 || currentUsage < tier.limits.max_posts_per_month
      case 'scheduled_posts':
        return tier.limits.max_scheduled_posts === -1 || currentUsage < tier.limits.max_scheduled_posts
      default:
        return true
    }
  }

  const value: SubscriptionContextType = {
    subscription,
    tier,
    isLoading,
    hasActiveSubscription,
    canAccessFeature,
    isWithinLimits,
    refetch: fetchSubscription,
  }

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export function useSubscription() {
  const context = useContext(SubscriptionContext)
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider')
  }
  return context
}