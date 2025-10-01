import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { stripe, verifyWebhookSignature } from '@/lib/stripe'
import { DatabaseService } from '@/lib/database'
import { WEBHOOK_EVENTS } from '@/lib/constants'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = headers().get('stripe-signature')

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe signature' },
        { status: 400 }
      )
    }

    const event = verifyWebhookSignature(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )

    // Store webhook event
    await DatabaseService.createWebhookEvent({
      event_type: event.type,
      source: 'stripe',
      payload: event,
      processed: false,
    })

    // Handle different event types
    switch (event.type) {
      case WEBHOOK_EVENTS.STRIPE.SUBSCRIPTION_CREATED:
        await handleSubscriptionCreated(event.data.object)
        break

      case WEBHOOK_EVENTS.STRIPE.SUBSCRIPTION_UPDATED:
        await handleSubscriptionUpdated(event.data.object)
        break

      case WEBHOOK_EVENTS.STRIPE.SUBSCRIPTION_DELETED:
        await handleSubscriptionDeleted(event.data.object)
        break

      case WEBHOOK_EVENTS.STRIPE.INVOICE_PAYMENT_FAILED:
        await handlePaymentFailed(event.data.object)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    // Mark webhook as processed
    // Note: In a real implementation, you'd update the webhook event record

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    )
  }
}

async function handleSubscriptionCreated(subscription: any) {
  try {
    const customer = await stripe.customers.retrieve(subscription.customer)
    
    if (!customer || customer.deleted) {
      console.error('Customer not found for subscription:', subscription.id)
      return
    }

    const user = await DatabaseService.getUserByClerkId(
      customer.metadata?.userId
    )

    if (!user) {
      console.error('User not found for customer:', customer.id)
      return
    }

    // Find subscription tier by price ID
    const priceId = subscription.items.data[0]?.price.id
    // In a real implementation, you'd look up the tier by price ID

    await DatabaseService.createUserSubscription({
      user_id: user.id,
      subscription_tier_id: 'tier-id', // You'd get this from the price lookup
      stripe_subscription_id: subscription.id,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
    })

    console.log('Subscription created for user:', user.id)
  } catch (error) {
    console.error('Error handling subscription created:', error)
  }
}

async function handleSubscriptionUpdated(subscription: any) {
  try {
    // Update subscription in database
    // Implementation would update the existing subscription record
    console.log('Subscription updated:', subscription.id)
  } catch (error) {
    console.error('Error handling subscription updated:', error)
  }
}

async function handleSubscriptionDeleted(subscription: any) {
  try {
    // Handle subscription cancellation
    // Implementation would update the subscription status
    console.log('Subscription deleted:', subscription.id)
  } catch (error) {
    console.error('Error handling subscription deleted:', error)
  }
}

async function handlePaymentFailed(invoice: any) {
  try {
    // Handle failed payment
    // Implementation would notify user and potentially suspend account
    console.log('Payment failed for invoice:', invoice.id)
  } catch (error) {
    console.error('Error handling payment failed:', error)
  }
}