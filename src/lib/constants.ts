// Application constants

export const SUBSCRIPTION_TIERS = {
  FREE: {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      'Up to 3 social accounts',
      '10 posts per month',
      'Basic scheduling',
      'Community support'
    ],
    limits: {
      maxSocialAccounts: 3,
      maxPostsPerMonth: 10,
      maxScheduledPosts: 5,
      canScheduleAheadDays: 7,
      hasAnalytics: false,
      hasTeamMembers: false,
      maxTeamMembers: 0,
      hasBrandKit: false,
      hasContentCalendar: false,
      hasAutoPosting: false,
    }
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    description: 'For growing businesses',
    priceMonthly: 2900, // $29.00
    priceYearly: 29000, // $290.00 (2 months free)
    features: [
      'Unlimited social accounts',
      'Unlimited posts',
      'Advanced scheduling',
      'Analytics & insights',
      'Content calendar',
      'Priority support'
    ],
    limits: {
      maxSocialAccounts: -1, // unlimited
      maxPostsPerMonth: -1, // unlimited
      maxScheduledPosts: -1, // unlimited
      canScheduleAheadDays: 365,
      hasAnalytics: true,
      hasTeamMembers: false,
      maxTeamMembers: 0,
      hasBrandKit: true,
      hasContentCalendar: true,
      hasAutoPosting: true,
    }
  },
  ENTERPRISE: {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large teams',
    priceMonthly: 9900, // $99.00
    priceYearly: 99000, // $990.00 (2 months free)
    features: [
      'Everything in Pro',
      'Team collaboration',
      'Advanced analytics',
      'Custom integrations',
      'Dedicated support',
      'White-label options'
    ],
    limits: {
      maxSocialAccounts: -1, // unlimited
      maxPostsPerMonth: -1, // unlimited
      maxScheduledPosts: -1, // unlimited
      canScheduleAheadDays: 365,
      hasAnalytics: true,
      hasTeamMembers: true,
      maxTeamMembers: -1, // unlimited
      hasBrandKit: true,
      hasContentCalendar: true,
      hasAutoPosting: true,
    }
  }
} as const;

export const SOCIAL_PLATFORMS = [
  {
    id: 'twitter',
    name: 'Twitter',
    icon: '🐦',
    color: 'bg-blue-500',
    characterLimit: 280,
    supportsMedia: true,
    supportsLinks: true,
    oauthUrl: '/api/auth/twitter',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: '📘',
    color: 'bg-blue-600',
    characterLimit: 63206,
    supportsMedia: true,
    supportsLinks: true,
    oauthUrl: '/api/auth/facebook',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: '📷',
    color: 'bg-gradient-to-r from-purple-500 to-pink-500',
    characterLimit: 2200,
    supportsMedia: true,
    supportsLinks: false,
    oauthUrl: '/api/auth/instagram',
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: '💼',
    color: 'bg-blue-700',
    characterLimit: 3000,
    supportsMedia: true,
    supportsLinks: true,
    oauthUrl: '/api/auth/linkedin',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: '📺',
    color: 'bg-red-600',
    characterLimit: 5000,
    supportsMedia: true,
    supportsLinks: true,
    oauthUrl: '/api/auth/youtube',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: '🎵',
    color: 'bg-black',
    characterLimit: 2200,
    supportsMedia: true,
    supportsLinks: false,
    oauthUrl: '/api/auth/tiktok',
  },
] as const;

export const POST_STATUSES = [
  { id: 'draft', label: 'Draft', color: 'bg-gray-500' },
  { id: 'scheduled', label: 'Scheduled', color: 'bg-blue-500' },
  { id: 'publishing', label: 'Publishing', color: 'bg-yellow-500' },
  { id: 'published', label: 'Published', color: 'bg-green-500' },
  { id: 'failed', label: 'Failed', color: 'bg-red-500' },
  { id: 'canceled', label: 'Canceled', color: 'bg-gray-400' },
] as const;

export const ROUTES = {
  HOME: '/',
  SIGN_IN: '/sign-in',
  SIGN_UP: '/sign-up',
  DASHBOARD: '/dashboard',
  ACCOUNTS: '/dashboard/accounts',
  POSTS: '/dashboard/posts',
  CALENDAR: '/dashboard/calendar',
  ANALYTICS: '/dashboard/analytics',
  SETTINGS: '/dashboard/settings',
  BILLING: '/dashboard/billing',
  PRICING: '/pricing',
} as const;

export const API_ROUTES = {
  AUTH: {
    WEBHOOK: '/api/webhooks/clerk',
  },
  STRIPE: {
    CHECKOUT: '/api/stripe/checkout',
    PORTAL: '/api/stripe/portal',
    WEBHOOK: '/api/webhooks/stripe',
  },
  SOCIAL: {
    CONNECT: '/api/social/connect',
    DISCONNECT: '/api/social/disconnect',
    ACCOUNTS: '/api/social/accounts',
  },
  POSTS: {
    CREATE: '/api/posts',
    UPDATE: '/api/posts/[id]',
    DELETE: '/api/posts/[id]',
    LIST: '/api/posts',
    STATS: '/api/posts/stats',
  },
  SUBSCRIPTION: {
    STATUS: '/api/subscription/status',
  },
} as const;

export const WEBHOOK_EVENTS = {
  STRIPE: {
    SUBSCRIPTION_CREATED: 'customer.subscription.created',
    SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
    SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
    INVOICE_PAYMENT_FAILED: 'invoice.payment_failed',
  },
  CLERK: {
    USER_CREATED: 'user.created',
    USER_UPDATED: 'user.updated',
    USER_DELETED: 'user.deleted',
  },
} as const;

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'You must be logged in to access this resource',
  FORBIDDEN: 'You do not have permission to access this resource',
  NOT_FOUND: 'The requested resource was not found',
  VALIDATION_ERROR: 'Please check your input and try again',
  SUBSCRIPTION_REQUIRED: 'A paid subscription is required for this feature',
  LIMIT_EXCEEDED: 'You have reached your plan limit',
  ACCOUNT_NOT_CONNECTED: 'Please connect your social media account first',
  POST_SCHEDULING_FAILED: 'Failed to schedule your post',
} as const;