import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { db } from '@/lib/supabase';
import { clerkWebhookSchema } from '@/lib/validations';

export async function POST(req: NextRequest) {
  try {
    // Get the headers
    const headerPayload = headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_timestamp = headerPayload.get('svix-timestamp');
    const svix_signature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return NextResponse.json(
        { error: 'Missing svix headers' },
        { status: 400 }
      );
    }

    // Get the body
    const payload = await req.text();
    const body = JSON.parse(payload);

    // Validate the webhook payload
    const validatedPayload = clerkWebhookSchema.parse(body);

    // Create a new Svix instance with your webhook secret
    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET!);

    let evt: any;

    // Verify the payload with the headers
    try {
      evt = wh.verify(payload, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      });
    } catch (err) {
      console.error('Error verifying webhook:', err);
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    // Store the webhook event
    await db.createWebhookEvent({
      event_type: evt.type,
      event_id: evt.data.id,
      source: 'clerk',
      payload: evt,
    });

    // Handle the webhook event
    switch (evt.type) {
      case 'user.created':
        await handleUserCreated(evt.data);
        break;
      case 'user.updated':
        await handleUserUpdated(evt.data);
        break;
      case 'user.deleted':
        await handleUserDeleted(evt.data);
        break;
      default:
        console.log(`Unhandled webhook event type: ${evt.type}`);
    }

    // Mark the webhook as processed
    await db.markWebhookEventProcessed(evt.data.id);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handleUserCreated(userData: any) {
  try {
    const email = userData.email_addresses?.[0]?.email_address;
    if (!email) {
      throw new Error('No email found in user data');
    }

    // Create user profile in database
    await db.createUserProfile({
      clerk_user_id: userData.id,
      email,
      first_name: userData.first_name,
      last_name: userData.last_name,
      avatar_url: userData.image_url,
    });

    console.log(`User profile created for: ${email}`);
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
}

async function handleUserUpdated(userData: any) {
  try {
    const email = userData.email_addresses?.[0]?.email_address;
    if (!email) {
      throw new Error('No email found in user data');
    }

    // Update user profile in database
    await db.updateUserProfile(userData.id, {
      email,
      first_name: userData.first_name,
      last_name: userData.last_name,
      avatar_url: userData.image_url,
    });

    console.log(`User profile updated for: ${email}`);
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

async function handleUserDeleted(userData: any) {
  try {
    // Note: We don't actually delete the user profile to maintain data integrity
    // Instead, we could mark it as deleted or handle it according to business requirements
    console.log(`User deleted: ${userData.id}`);
  } catch (error) {
    console.error('Error handling user deletion:', error);
    throw error;
  }
}