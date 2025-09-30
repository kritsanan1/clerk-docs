import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { postformeWebhookSchema } from '@/lib/validations';
import { postformeUtils } from '@/lib/postforme';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate webhook payload
    const validatedPayload = postformeWebhookSchema.parse(body);

    // Store the webhook event
    await db.createWebhookEvent({
      event_type: validatedPayload.type,
      event_id: `${validatedPayload.data.post_id}-${validatedPayload.data.job_id}`,
      source: 'postforme',
      payload: validatedPayload,
    });

    // Handle the webhook event
    switch (validatedPayload.type) {
      case 'post.completed':
        await handlePostCompleted(validatedPayload.data);
        break;
      case 'post.failed':
        await handlePostFailed(validatedPayload.data);
        break;
      case 'post.processing':
        await handlePostProcessing(validatedPayload.data);
        break;
      default:
        console.log(`Unhandled Postforme webhook event type: ${validatedPayload.type}`);
    }

    // Mark the webhook as processed
    await db.markWebhookEventProcessed(
      `${validatedPayload.data.post_id}-${validatedPayload.data.job_id}`
    );

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Postforme webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handlePostCompleted(data: any) {
  try {
    // Find the post in our database
    const post = await db.getPostByPostformeId(data.post_id);
    if (!post) {
      throw new Error(`Post not found: ${data.post_id}`);
    }

    // Update post status
    await db.updatePost(post.id, {
      status: 'published',
      published_at: data.published_at,
      error_message: null,
    });

    console.log(`Post completed: ${data.post_id}`);
  } catch (error) {
    console.error('Error handling post completed:', error);
    throw error;
  }
}

async function handlePostFailed(data: any) {
  try {
    // Find the post in our database
    const post = await db.getPostByPostformeId(data.post_id);
    if (!post) {
      throw new Error(`Post not found: ${data.post_id}`);
    }

    // Update post status
    await db.updatePost(post.id, {
      status: 'failed',
      error_message: data.error_message,
    });

    console.log(`Post failed: ${data.post_id} - ${data.error_message}`);
  } catch (error) {
    console.error('Error handling post failed:', error);
    throw error;
  }
}

async function handlePostProcessing(data: any) {
  try {
    // Find the post in our database
    const post = await db.getPostByPostformeId(data.post_id);
    if (!post) {
      throw new Error(`Post not found: ${data.post_id}`);
    }

    // Update post status to processing
    await db.updatePost(post.id, {
      status: 'scheduled', // Keep as scheduled while processing
    });

    console.log(`Post processing: ${data.post_id}`);
  } catch (error) {
    console.error('Error handling post processing:', error);
    throw error;
  }
}