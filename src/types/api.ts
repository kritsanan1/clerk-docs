// API response types and request types

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Auth API types
export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface SignInRequest {
  email: string;
  password: string;
}

// Subscription API types
export interface CreateCheckoutSessionRequest {
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CreateCheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export interface SubscriptionStatusResponse {
  hasActiveSubscription: boolean;
  subscription: {
    id: string;
    status: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
    plan: {
      name: string;
      limits: any;
    };
  } | null;
}

// Social Accounts API types
export interface ConnectSocialAccountRequest {
  platform: string;
  code: string;
  state?: string;
}

export interface SocialAccountResponse {
  id: string;
  platform: string;
  username: string;
  displayName: string;
  profileImageUrl: string | null;
  isActive: boolean;
  lastSyncAt: string | null;
}

// Posts API types
export interface CreatePostRequest {
  content: string;
  mediaUrls?: string[];
  scheduledFor: string;
  timezone: string;
  platforms: string[];
  platformSpecificData?: Record<string, any>;
}

export interface UpdatePostRequest {
  content?: string;
  mediaUrls?: string[];
  scheduledFor?: string;
  platforms?: string[];
  platformSpecificData?: Record<string, any>;
}

export interface PostResponse {
  id: string;
  content: string;
  mediaUrls: string[];
  scheduledFor: string;
  timezone: string;
  status: string;
  platforms: string[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PostStatsResponse {
  total: number;
  byStatus: Record<string, number>;
  byPlatform: Record<string, number>;
  upcoming: number;
  publishedThisMonth: number;
}

// Postforme.dev API types
export interface PostformePostRequest {
  content: string;
  platforms: string[];
  scheduled_for: string;
  media_urls?: string[];
  platform_specific_data?: Record<string, any>;
}

export interface PostformePostResponse {
  id: string;
  status: string;
  platforms: string[];
  scheduled_for: string;
  created_at: string;
}

export interface PostformeSocialAccount {
  id: string;
  platform: string;
  username: string;
  display_name: string;
  profile_image_url: string | null;
  is_connected: boolean;
}

// Webhook types
export interface StripeWebhookEvent {
  id: string;
  type: string;
  data: {
    object: any;
  };
  created: number;
}

export interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{
      email_address: string;
      id: string;
    }>;
    first_name: string;
    last_name: string;
    profile_image_url: string;
  };
}