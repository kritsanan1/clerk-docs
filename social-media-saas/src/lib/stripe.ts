import Stripe from 'stripe';
import { loadStripe } from '@stripe/stripe-js';

// Server-side Stripe instance
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

// Client-side Stripe instance
export const getStripe = () => {
  return loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
};

// Stripe utility functions
export const stripeUtils = {
  // Create a Stripe customer
  async createCustomer(email: string, name?: string, metadata?: Record<string, string>) {
    return await stripe.customers.create({
      email,
      name,
      metadata,
    });
  },

  // Create a checkout session
  async createCheckoutSession({
    customerId,
    priceId,
    successUrl,
    cancelUrl,
    metadata = {},
  }: {
    customerId?: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    metadata?: Record<string, string>;
  }) {
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata,
    };

    if (customerId) {
      sessionParams.customer = customerId;
    } else {
      sessionParams.customer_creation = 'always';
    }

    return await stripe.checkout.sessions.create(sessionParams);
  },

  // Create a customer portal session
  async createPortalSession(customerId: string, returnUrl: string) {
    return await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  },

  // Retrieve a subscription
  async getSubscription(subscriptionId: string) {
    return await stripe.subscriptions.retrieve(subscriptionId, {
      expand: ['default_payment_method', 'items.data.price.product'],
    });
  },

  // Update a subscription
  async updateSubscription(subscriptionId: string, updates: Stripe.SubscriptionUpdateParams) {
    return await stripe.subscriptions.update(subscriptionId, updates);
  },

  // Cancel a subscription
  async cancelSubscription(subscriptionId: string, immediately = false) {
    if (immediately) {
      return await stripe.subscriptions.cancel(subscriptionId);
    } else {
      return await stripe.subscriptions.update(subscriptionId, {
        cancel_at_period_end: true,
      });
    }
  },

  // Retrieve a customer
  async getCustomer(customerId: string) {
    return await stripe.customers.retrieve(customerId);
  },

  // Update a customer
  async updateCustomer(customerId: string, updates: Stripe.CustomerUpdateParams) {
    return await stripe.customers.update(customerId, updates);
  },

  // List all products with prices
  async getProducts() {
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price'],
    });

    return products.data;
  },

  // Get subscription tiers from Stripe
  async getSubscriptionTiers() {
    const products = await stripe.products.list({
      active: true,
      expand: ['data.default_price'],
    });

    const tiers = products.data.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      metadata: product.metadata,
      defaultPrice: product.default_price as Stripe.Price | null,
    }));

    return tiers;
  },

  // Verify webhook signature
  verifyWebhookSignature(payload: string | Buffer, signature: string) {
    return stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  },

  // Handle subscription created event
  async handleSubscriptionCreated(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    const priceId = subscription.items.data[0]?.price.id;
    
    if (!priceId) {
      throw new Error('No price found in subscription');
    }

    // Get the price to find the product
    const price = await stripe.prices.retrieve(priceId);
    const productId = price.product as string;

    return {
      subscriptionId: subscription.id,
      customerId,
      productId,
      priceId,
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    };
  },

  // Handle subscription updated event
  async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    const priceId = subscription.items.data[0]?.price.id;
    
    if (!priceId) {
      throw new Error('No price found in subscription');
    }

    // Get the price to find the product
    const price = await stripe.prices.retrieve(priceId);
    const productId = price.product as string;

    return {
      subscriptionId: subscription.id,
      productId,
      priceId,
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    };
  },

  // Handle subscription deleted event
  handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    return {
      subscriptionId: subscription.id,
      status: subscription.status,
      canceledAt: subscription.canceled_at ? new Date(subscription.canceled_at * 1000) : null,
    };
  },

  // Handle invoice payment failed event
  handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    return {
      subscriptionId: invoice.subscription as string,
      customerId: invoice.customer as string,
      amount: invoice.amount_due,
      currency: invoice.currency,
      attemptCount: invoice.attempt_count,
      nextPaymentAttempt: invoice.next_payment_attempt ? new Date(invoice.next_payment_attempt * 1000) : null,
    };
  },
};

// Subscription tier configuration
export const SUBSCRIPTION_TIERS = {
  FREE: {
    name: 'Free',
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      'Basic scheduling',
      '1 social account',
      'Email support',
    ],
    limits: {
      postsPerMonth: 10,
      socialAccounts: 1,
      scheduledPosts: 5,
      teamMembers: 1,
    },
  },
  PRO: {
    name: 'Pro',
    priceMonthly: 2900, // $29.00
    priceYearly: 29000, // $290.00
    features: [
      'Advanced scheduling',
      '5 social accounts',
      'Analytics',
      'Priority support',
    ],
    limits: {
      postsPerMonth: 100,
      socialAccounts: 5,
      scheduledPosts: 50,
      teamMembers: 3,
    },
  },
  ENTERPRISE: {
    name: 'Enterprise',
    priceMonthly: 9900, // $99.00
    priceYearly: 99000, // $990.00
    features: [
      'Unlimited scheduling',
      'Unlimited accounts',
      'Advanced analytics',
      'White-label',
      'Dedicated support',
    ],
    limits: {
      postsPerMonth: -1, // unlimited
      socialAccounts: -1, // unlimited
      scheduledPosts: -1, // unlimited
      teamMembers: -1, // unlimited
    },
  },
} as const;