'use client';

import React from 'react';
import { useSubscription } from '@/contexts/subscription-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Crown, Zap, BarChart3, Users, Code } from 'lucide-react';
import Link from 'next/link';

interface FeatureGateProps {
  children: React.ReactNode;
  feature: 'posts' | 'accounts' | 'analytics' | 'team' | 'api';
  fallback?: React.ReactNode;
  showUpgrade?: boolean;
}

const featureConfig = {
  posts: {
    title: 'Post Scheduling',
    description: 'Schedule posts across multiple social media platforms',
    icon: Zap,
    requiredTier: 'Free',
  },
  accounts: {
    title: 'Social Media Accounts',
    description: 'Connect and manage multiple social media accounts',
    icon: Crown,
    requiredTier: 'Free',
  },
  analytics: {
    title: 'Analytics & Insights',
    description: 'Track performance and get actionable insights',
    icon: BarChart3,
    requiredTier: 'Pro',
  },
  team: {
    title: 'Team Collaboration',
    description: 'Work together with your team on content creation',
    icon: Users,
    requiredTier: 'Pro',
  },
  api: {
    title: 'API Access',
    description: 'Integrate with your existing tools and workflows',
    icon: Code,
    requiredTier: 'Enterprise',
  },
};

export function FeatureGate({ 
  children, 
  feature, 
  fallback, 
  showUpgrade = true 
}: FeatureGateProps) {
  const { subscriptionTier, loading } = useSubscription();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const config = featureConfig[feature];
  const hasAccess = checkFeatureAccess(feature, subscriptionTier?.name);

  if (hasAccess) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (!showUpgrade) {
    return null;
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 p-3 bg-slate-700 rounded-full w-fit">
          <config.icon className="h-6 w-6 text-slate-400" />
        </div>
        <CardTitle className="text-white">{config.title}</CardTitle>
        <CardDescription className="text-slate-400">
          {config.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2 text-slate-400">
          <Lock className="h-4 w-4" />
          <span className="text-sm">
            Available on {config.requiredTier} plan and above
          </span>
        </div>
        <Link href="/pricing">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            Upgrade to {config.requiredTier}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function checkFeatureAccess(feature: string, currentTier: string | null | undefined): boolean {
  if (!currentTier) return false;

  const tierHierarchy = ['Free', 'Pro', 'Enterprise'];
  const currentTierIndex = tierHierarchy.indexOf(currentTier);
  
  if (currentTierIndex === -1) return false;

  const featureRequirements: Record<string, string> = {
    posts: 'Free',
    accounts: 'Free',
    analytics: 'Pro',
    team: 'Pro',
    api: 'Enterprise',
  };

  const requiredTier = featureRequirements[feature];
  const requiredTierIndex = tierHierarchy.indexOf(requiredTier);

  return currentTierIndex >= requiredTierIndex;
}

// Usage limit component
interface UsageLimitProps {
  current: number;
  limit: number;
  label: string;
  showUpgrade?: boolean;
}

export function UsageLimit({ current, limit, label, showUpgrade = true }: UsageLimitProps) {
  const isUnlimited = limit === -1;
  const percentage = isUnlimited ? 0 : (current / limit) * 100;
  const isNearLimit = percentage > 80;
  const isAtLimit = percentage >= 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-300">{label}</span>
        <span className="text-sm text-slate-400">
          {isUnlimited ? 'Unlimited' : `${current} / ${limit}`}
        </span>
      </div>
      
      {!isUnlimited && (
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              isAtLimit
                ? 'bg-red-500'
                : isNearLimit
                ? 'bg-yellow-500'
                : 'bg-blue-500'
            }`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      )}
      
      {isAtLimit && showUpgrade && (
        <div className="text-center">
          <Link href="/pricing">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
              Upgrade Plan
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}