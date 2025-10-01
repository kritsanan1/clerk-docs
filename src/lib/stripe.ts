import Stripe from 'stripe';
import { SUBSCRIPTION_TIERS } from './constants';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

export async function createCheckoutSession({
  priceId,
  userId,
  userEmail,
  successUrl,
  cancelUrl,
}: {
  priceId: string;
  userId: string;
  userEmail: string;
  successUrl: string;
  cancelUrl: string;
}) {
  try {
    // Create or retrieve Stripe customer
    let customer: Stripe.Customer;
    
    const existingCustomers = await stripe.customers.list({
      email: userEmail,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      customer = existingCustomers.data[0];
    } else {
      customer = await stripe.customers.create({
        email: userEmail,
        metadata: {
          userId,
        },
      });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customer.id,
      payment_method_types: ['card'],
      billing_address_collection: 'required',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      subscription_data: {
        metadata: {
          userId,
        },
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return session;
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw error;
  }
}

export async function createCustomerPortalSession(customerId: string, returnUrl: string) {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return session;
  } catch (error) {
    console.error('Error creating portal session:', error);
    throw error;
  }
}

export async function getSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error retrieving subscription:', error);
    throw error;
  }
}

export async function cancelSubscription(subscriptionId: string, atPeriodEnd = true) {
  try {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: atPeriodEnd,
    });

    return subscription;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }
}

export async function createOrRetrieveCustomer(userId: string, email: string) {
  try {
    const existingCustomers = await stripe.customers.list({
      email,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0];
    }

    const customer = await stripe.customers.create({
      email,
      metadata: {
        userId,
      },
    });

    return customer;
  } catch (error) {
    console.error('Error creating/retrieving customer:', error);
    throw error;
  }
}

export function getPriceIdForTier(tier: string, billingPeriod: 'monthly' | 'yearly') {
  const tierConfig = SUBSCRIPTION_TIERS[tier.toUpperCase() as keyof typeof SUBSCRIPTION_TIERS];
  
  if (!tierConfig) {
    throw new Error(`Invalid subscription tier: ${tier}`);
  }

  if (billingPeriod === 'monthly') {
    return tierConfig.stripe_price_id_monthly;
  } else {
    return tierConfig.stripe_price_id_yearly;
  }
}

export function calculateProration(
  currentSubscription: Stripe.Subscription,
  newPriceId: string
) {
  const currentPriceId = currentSubscription.items.data[0]?.price.id;
  
  if (currentPriceId === newPriceId) {
    return null; // No change needed
  }

  // Calculate proration based on usage
  return {
    proration_behavior: 'create_prorations' as const,
    items: [
      {
        id: currentSubscription.items.data[0]?.id,
        price: newPriceId,
      },
    ],
  };
}

export async function updateSubscriptionPrice(
  subscriptionId: string,
  newPriceId: string
) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const proration = calculateProration(subscription, newPriceId);

    if (!proration) {
      return subscription;
    }

    const updatedSubscription = await stripe.subscriptions.update(
      subscriptionId,
      proration
    );

    return updatedSubscription;
  } catch (error) {
    console.error('Error updating subscription price:', error);
    throw error;
  }
}

// Webhook signature verification
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string,
  secret: string
) {
  try {
    const event = stripe.webhooks.constructEvent(payload, signature, secret);
    return event;
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    throw new Error('Invalid signature');
  }
}