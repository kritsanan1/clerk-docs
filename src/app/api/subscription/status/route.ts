import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { DatabaseService } from '@/lib/database'

export async function GET() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const userData = await DatabaseService.getUserWithSubscription(userId)
    
    if (!userData) {
      return NextResponse.json({
        hasActiveSubscription: false,
        subscription: null,
      })
    }

    const hasActiveSubscription = userData.subscription_id && 
      userData.status === 'active'

    return NextResponse.json({
      hasActiveSubscription,
      subscription: hasActiveSubscription ? {
        id: userData.subscription_id,
        status: userData.status,
        currentPeriodEnd: userData.current_period_end,
        cancelAtPeriodEnd: userData.cancel_at_period_end,
        plan: {
          name: userData.name,
          limits: userData.limits,
        },
      } : null,
    })
  } catch (error) {
    console.error('Error fetching subscription status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}