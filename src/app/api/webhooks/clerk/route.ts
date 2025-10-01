import { NextRequest, NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { DatabaseService } from '@/lib/database'
import { WEBHOOK_EVENTS } from '@/lib/constants'

export async function POST(request: NextRequest) {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

    if (!WEBHOOK_SECRET) {
      throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local')
    }

    // Get the headers
    const headerPayload = headers()
    const svix_id = headerPayload.get('svix-id')
    const svix_timestamp = headerPayload.get('svix-timestamp')
    const svix_signature = headerPayload.get('svix-signature')

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return NextResponse.json(
        { error: 'Missing svix headers' },
        { status: 400 }
      )
    }

    // Get the body
    const payload = await request.json()
    const body = JSON.stringify(payload)

    // Create a new Svix instance with your secret.
    const wh = new Webhook(WEBHOOK_SECRET)

    let evt: any

    // Verify the payload with the headers
    try {
      evt = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      })
    } catch (err) {
      console.error('Error verifying webhook:', err)
      return NextResponse.json(
        { error: 'Error occurred' },
        { status: 400 }
      )
    }

    // Store webhook event
    await DatabaseService.createWebhookEvent({
      event_type: evt.type,
      source: 'clerk',
      payload: evt,
      processed: false,
    })

    // Handle the webhook
    switch (evt.type) {
      case WEBHOOK_EVENTS.CLERK.USER_CREATED:
        await handleUserCreated(evt.data)
        break

      case WEBHOOK_EVENTS.CLERK.USER_UPDATED:
        await handleUserUpdated(evt.data)
        break

      case WEBHOOK_EVENTS.CLERK.USER_DELETED:
        await handleUserDeleted(evt.data)
        break

      default:
        console.log(`Unhandled event type: ${evt.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 400 }
    )
  }
}

async function handleUserCreated(userData: any) {
  try {
    const email = userData.email_addresses?.[0]?.email_address
    if (!email) {
      console.error('No email found for user:', userData.id)
      return
    }

    await DatabaseService.createUser({
      clerk_id: userData.id,
      email,
      first_name: userData.first_name,
      last_name: userData.last_name,
      profile_image_url: userData.profile_image_url,
      onboarding_completed: false,
    })

    console.log('User created in database:', userData.id)
  } catch (error) {
    console.error('Error handling user created:', error)
  }
}

async function handleUserUpdated(userData: any) {
  try {
    // Update user in database
    // Implementation would update the existing user record
    console.log('User updated:', userData.id)
  } catch (error) {
    console.error('Error handling user updated:', error)
  }
}

async function handleUserDeleted(userData: any) {
  try {
    // Handle user deletion
    // Implementation would mark user as deleted or remove related data
    console.log('User deleted:', userData.id)
  } catch (error) {
    console.error('Error handling user deleted:', error)
  }
}