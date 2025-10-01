import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { stripe, createCheckoutSession } from '@/lib/stripe'
import { SUBSCRIPTION_TIERS } from '@/lib/constants'
import { DatabaseService } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { priceId, billingPeriod } = await request.json()

    // Validate price ID
    const tier = Object.values(SUBSCRIPTION_TIERS).find(t => 
      t.stripe_price_id_monthly === priceId || t.stripe_price_id_yearly === priceId
    )

    if (!tier) {
      return NextResponse.json(
        { error: 'Invalid price ID' },
        { status: 400 }
      )
    }

    // Get user data
    const user = await DatabaseService.getUserByClerkId(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`
    const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`

    const session = await createCheckoutSession({
      priceId,
      userId,
      userEmail: user.email,
      successUrl,
      cancelUrl,
    })

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    })
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}