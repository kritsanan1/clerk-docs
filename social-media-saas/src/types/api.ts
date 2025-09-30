// Clerk API Types
export interface ClerkUser {
  id: string;
  emailAddresses: Array<{
    emailAddress: string;
    id: string;
  }>;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string;
  createdAt: number;
  updatedAt: number;
}

export interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{
      email_address: string;
      id: string;
    }>;
    first_name: string | null;
    last_name: string | null;
    image_url: string;
    created_at: number;
    updated_at: number;
  };
  object: 'event';
}

// Stripe API Types
export interface StripePrice {
  id: string;
  object: 'price';
  active: boolean;
  currency: string;
  nickname: string | null;
  product: string;
  recurring: {
    interval: 'month' | 'year';
    interval_count: number;
  } | null;
  type: 'one_time' | 'recurring';
  unit_amount: number | null;
  unit_amount_decimal: string | null;
}

export interface StripeProduct {
  id: string;
  object: 'product';
  active: boolean;
  description: string | null;
  name: string;
  metadata: Record<string, string>;
}

export interface StripeSubscription {
  id: string;
  object: 'subscription';
  customer: string;
  status: 'active' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'past_due' | 'trialing' | 'unpaid';
  current_period_start: number;
  current_period_end: number;
  cancel_at_period_end: boolean;
  items: {
    data: Array<{
      id: string;
      price: StripePrice;
      quantity: number;
    }>;
  };
}

export interface StripeCustomer {
  id: string;
  object: 'customer';
  email: string | null;
  name: string | null;
  metadata: Record<string, string>;
}

export interface StripeWebhookEvent {
  id: string;
  object: 'event';
  type: string;
  data: {
    object: any;
  };
  created: number;
}

// Postforme.dev API Types
export interface PostformeAccount {
  id: string;
  platform: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'tiktok' | 'youtube';
  username: string;
  display_name: string;
  avatar_url: string;
  is_connected: boolean;
  last_sync: string;
}

export interface PostformePost {
  id: string;
  content: string;
  media_urls: string[];
  platforms: string[];
  scheduled_for: string;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface PostformeJob {
  id: string;
  post_id: string;
  platform: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  scheduled_for: string;
  published_at: string | null;
  error_message: string | null;
  created_at: string;
}

export interface PostformeApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// Application API Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UsageStats {
  posts_this_month: number;
  social_accounts: number;
  scheduled_posts: number;
  limits: {
    posts_per_month: number;
    social_accounts: number;
    scheduled_posts: number;
  };
}

// Form Types
export interface CreatePostForm {
  content: string;
  media_urls: string[];
  platforms: string[];
  scheduled_for: string;
  timezone: string;
}

export interface UpdatePostForm {
  content?: string;
  media_urls?: string[];
  platforms?: string[];
  scheduled_for?: string;
  timezone?: string;
}

export interface ConnectAccountForm {
  platform: 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'tiktok' | 'youtube';
  auth_code: string;
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ValidationError {
  field: string;
  message: string;
}