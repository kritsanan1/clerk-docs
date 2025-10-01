import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { DatabaseService } from './database';

export async function getCurrentUser() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  try {
    const user = await DatabaseService.getUserByClerkId(userId);
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function requireAuth() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return userId;
}

export async function requireUser() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  return user;
}

export async function getCurrentUserWithSubscription() {
  const { userId } = await auth();
  
  if (!userId) {
    return null;
  }

  try {
    const userData = await DatabaseService.getUserWithSubscription(userId);
    return userData;
  } catch (error) {
    console.error('Error fetching user with subscription:', error);
    return null;
  }
}

export async function requireActiveSubscription() {
  const userData = await getCurrentUserWithSubscription();
  
  if (!userData) {
    redirect('/sign-in');
  }

  if (!userData.subscription_id || userData.status !== 'active') {
    redirect('/pricing');
  }

  return userData;
}