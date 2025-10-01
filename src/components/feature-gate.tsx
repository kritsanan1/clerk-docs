'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lock, Crown, Zap } from 'lucide-react'
import Link from 'next/link'
import { ROUTES } from '@/lib/constants'

interface FeatureGateProps {
  children: React.ReactNode
  requiredTier: 'free' | 'pro' | 'enterprise'
  currentTier?: string
  featureName: string
  description?: string
}

export function FeatureGate({ 
  children, 
  requiredTier, 
  currentTier = 'free',
  featureName,
  description 
}: FeatureGateProps) {
  const tierOrder = { free: 0, pro: 1, enterprise: 2 }
  const hasAccess = tierOrder[currentTier as keyof typeof tierOrder] >= tierOrder[requiredTier]

  if (hasAccess) {
    return <>{children}</>
  }

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'pro':
        return <Crown className="h-5 w-5" />
      case 'enterprise':
        return <Zap className="h-5 w-5" />
      default:
        return <Lock className="h-5 w-5" />
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'pro':
        return 'bg-blue-500'
      case 'enterprise':
        return 'bg-purple-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <Card className="border-dashed">
      <CardContent className="pt-6">
        <div className="text-center">
          <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${getTierColor(requiredTier)} text-white`}>
            {getTierIcon(requiredTier)}
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {featureName}
          </h3>
          
          {description && (
            <p className="text-gray-600 mb-4">
              {description}
            </p>
          )}
          
          <Badge variant="secondary" className="mb-4">
            {requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)} Plan Required
          </Badge>
          
          <p className="text-sm text-gray-500 mb-6">
            Upgrade to {requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)} to access this feature and unlock the full potential of SocialFlow.
          </p>
          
          <div className="space-y-3">
            <Link href={ROUTES.PRICING} className="block">
              <Button className="w-full">
                Upgrade to {requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1)}
              </Button>
            </Link>
            
            <Link href={ROUTES.PRICING} className="block">
              <Button variant="outline" className="w-full">
                View All Plans
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}