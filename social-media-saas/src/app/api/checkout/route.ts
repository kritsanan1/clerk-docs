import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs';
import { stripeUtils } from '@/lib/stripe';
import { db } from '@/lib/supabase';
import { createSubscriptionSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = createSubscriptionSchema.parse(body);

    // Get user profile from database
    const userProfile = await db.getUserProfile(user.id);
    
    if (!userProfile) {
      return NextResponse.json(
        { error: 'User profile not found' },
        { status: 404 }
      );
    }

    // Check if user already has an active subscription
    const existingSubscription = await db.getUserSubscription(user.id);
    if (existingSubscription) {
      return NextResponse.json(
        { error: 'User already has an active subscription' },
        { status: 400 }
      );
    }

    // Create or get Stripe customer
    let customerId: string;
    if (userProfile.stripe_customer_id) {
      customerId = userProfile.stripe_customer_id;
    } else {
      const customer = await stripeUtils.createCustomer(
        userProfile.email,
        `${userProfile.first_name} ${userProfile.last_name}`.trim(),
        { clerk_user_id: user.id }
      );
      customerId = customer.id;
      
      // Update user profile with Stripe customer ID
      await db.updateUserProfile(user.id, {
        stripe_customer_id: customerId,
      });
    }

    // Create checkout session
    const session = await stripeUtils.createCheckoutSession({
      customerId,
      priceId: validatedData.price_id,
      successUrl: validatedData.success_url,
      cancelUrl: validatedData.cancel_url,
      metadata: {
        clerk_user_id: user.id,
        user_profile_id: userProfile.id,
      },
    });

    return NextResponse.json({ 
      success: true, 
      data: { 
        sessionId: session.id,
        url: session.url 
      } 
    });
  } catch (error) {
    console.error('Checkout error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}