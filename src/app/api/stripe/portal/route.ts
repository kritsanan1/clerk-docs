import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { stripe, createCustomerPortalSession } from '@/lib/stripe'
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

    // Get user with subscription
    const userData = await DatabaseService.getUserWithSubscription(userId)
    if (!userData || !userData.subscription_id) {
      return NextResponse.json(
        { error: 'No active subscription found' },
        { status: 404 }
      )
    }

    // Get Stripe customer
    const customer = await stripe.customers.list({
      email: userData.email,
      limit: 1,
    })

    if (customer.data.length === 0) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing`
    
    const session = await createCustomerPortalSession(
      customer.data[0].id,
      returnUrl
    )

    return NextResponse.json({
      url: session.url,
    })
  } catch (error) {
    console.error('Error creating portal session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}