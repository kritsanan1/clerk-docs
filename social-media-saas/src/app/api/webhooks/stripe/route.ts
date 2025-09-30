import { NextRequest, NextResponse } from 'next/server';
import { stripeUtils } from '@/lib/stripe';
import { db } from '@/lib/supabase';
import { stripeWebhookSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event;
    try {
      event = stripeUtils.verifyWebhookSignature(body, signature);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Validate the webhook payload
    const validatedEvent = stripeWebhookSchema.parse(event);

    // Store the webhook event
    await db.createWebhookEvent({
      event_type: event.type,
      event_id: event.id,
      source: 'stripe',
      payload: event,
    });

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;
      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;
      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    // Mark the webhook as processed
    await db.markWebhookEventProcessed(event.id);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(session: any) {
  try {
    const clerkUserId = session.metadata?.clerk_user_id;
    const userProfileId = session.metadata?.user_profile_id;

    if (!clerkUserId || !userProfileId) {
      throw new Error('Missing required metadata in checkout session');
    }

    console.log(`Checkout session completed for user: ${clerkUserId}`);
  } catch (error) {
    console.error('Error handling checkout session completed:', error);
    throw error;
  }
}

async function handleSubscriptionCreated(subscription: any) {
  try {
    const subscriptionData = await stripeUtils.handleSubscriptionCreated(subscription);
    
    // Find user by Stripe customer ID
    const userProfile = await db.getUserProfile(subscriptionData.customerId);
    if (!userProfile) {
      throw new Error(`User profile not found for customer: ${subscriptionData.customerId}`);
    }

    // Get subscription tier by Stripe product ID
    const subscriptionTier = await db.getSubscriptionTierByStripeProductId(subscriptionData.productId);
    if (!subscriptionTier) {
      throw new Error(`Subscription tier not found for product: ${subscriptionData.productId}`);
    }

    // Create user subscription
    await db.createUserSubscription({
      user_id: userProfile.id,
      subscription_tier_id: subscriptionTier.id,
      stripe_subscription_id: subscriptionData.subscriptionId,
      stripe_customer_id: subscriptionData.customerId,
      status: subscriptionData.status as any,
      current_period_start: subscriptionData.currentPeriodStart.toISOString(),
      current_period_end: subscriptionData.currentPeriodEnd.toISOString(),
      cancel_at_period_end: subscriptionData.cancelAtPeriodEnd,
    });

    console.log(`Subscription created for user: ${userProfile.clerk_user_id}`);
  } catch (error) {
    console.error('Error handling subscription created:', error);
    throw error;
  }
}

async function handleSubscriptionUpdated(subscription: any) {
  try {
    const subscriptionData = await stripeUtils.handleSubscriptionUpdated(subscription);
    
    // Find existing subscription
    const existingSubscription = await db.getUserSubscriptionByStripeId(subscriptionData.subscriptionId);
    if (!existingSubscription) {
      throw new Error(`Subscription not found: ${subscriptionData.subscriptionId}`);
    }

    // Get subscription tier by Stripe product ID
    const subscriptionTier = await db.getSubscriptionTierByStripeProductId(subscriptionData.productId);
    if (!subscriptionTier) {
      throw new Error(`Subscription tier not found for product: ${subscriptionData.productId}`);
    }

    // Update user subscription
    await db.updateUserSubscription(existingSubscription.id, {
      subscription_tier_id: subscriptionTier.id,
      status: subscriptionData.status as any,
      current_period_start: subscriptionData.currentPeriodStart.toISOString(),
      current_period_end: subscriptionData.currentPeriodEnd.toISOString(),
      cancel_at_period_end: subscriptionData.cancelAtPeriodEnd,
    });

    console.log(`Subscription updated: ${subscriptionData.subscriptionId}`);
  } catch (error) {
    console.error('Error handling subscription updated:', error);
    throw error;
  }
}

async function handleSubscriptionDeleted(subscription: any) {
  try {
    const subscriptionData = stripeUtils.handleSubscriptionDeleted(subscription);
    
    // Find existing subscription
    const existingSubscription = await db.getUserSubscriptionByStripeId(subscriptionData.subscriptionId);
    if (!existingSubscription) {
      throw new Error(`Subscription not found: ${subscriptionData.subscriptionId}`);
    }

    // Update subscription status
    await db.updateUserSubscription(existingSubscription.id, {
      status: 'canceled',
    });

    console.log(`Subscription canceled: ${subscriptionData.subscriptionId}`);
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
    throw error;
  }
}

async function handleInvoicePaymentSucceeded(invoice: any) {
  try {
    const subscriptionId = invoice.subscription;
    if (!subscriptionId) {
      console.log('Invoice payment succeeded but no subscription found');
      return;
    }

    // Find existing subscription
    const existingSubscription = await db.getUserSubscriptionByStripeId(subscriptionId);
    if (!existingSubscription) {
      throw new Error(`Subscription not found: ${subscriptionId}`);
    }

    // Update subscription status to active
    await db.updateUserSubscription(existingSubscription.id, {
      status: 'active',
    });

    console.log(`Invoice payment succeeded for subscription: ${subscriptionId}`);
  } catch (error) {
    console.error('Error handling invoice payment succeeded:', error);
    throw error;
  }
}

async function handleInvoicePaymentFailed(invoice: any) {
  try {
    const subscriptionData = stripeUtils.handleInvoicePaymentFailed(invoice);
    
    // Find existing subscription
    const existingSubscription = await db.getUserSubscriptionByStripeId(subscriptionData.subscriptionId);
    if (!existingSubscription) {
      throw new Error(`Subscription not found: ${subscriptionData.subscriptionId}`);
    }

    // Update subscription status
    await db.updateUserSubscription(existingSubscription.id, {
      status: 'past_due',
    });

    console.log(`Invoice payment failed for subscription: ${subscriptionData.subscriptionId}`);
  } catch (error) {
    console.error('Error handling invoice payment failed:', error);
    throw error;
  }
}