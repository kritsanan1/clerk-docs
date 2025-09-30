import { z } from 'zod';

// User profile validation
export const userProfileSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(50),
  last_name: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email address'),
});

// Social account validation
export const connectAccountSchema = z.object({
  platform: z.enum(['twitter', 'facebook', 'instagram', 'linkedin', 'tiktok', 'youtube']),
  auth_code: z.string().min(1, 'Authorization code is required'),
});

// Post creation validation
export const createPostSchema = z.object({
  content: z.string()
    .min(1, 'Content is required')
    .max(5000, 'Content must be less than 5000 characters'),
  media_urls: z.array(z.string().url('Invalid media URL')).optional(),
  platforms: z.array(z.string()).min(1, 'At least one platform must be selected'),
  scheduled_for: z.string().datetime('Invalid date format'),
  timezone: z.string().min(1, 'Timezone is required'),
}).refine((data) => {
  // Validate content length for each platform
  const platformLimits: Record<string, number> = {
    twitter: 280,
    facebook: 63206,
    instagram: 2200,
    linkedin: 3000,
    tiktok: 2200,
    youtube: 5000,
  };

  for (const platform of data.platforms) {
    const limit = platformLimits[platform.toLowerCase()];
    if (limit && data.content.length > limit) {
      return false;
    }
  }
  return true;
}, {
  message: 'Content exceeds character limit for one or more platforms',
  path: ['content'],
});

// Post update validation
export const updatePostSchema = z.object({
  content: z.string()
    .min(1, 'Content is required')
    .max(5000, 'Content must be less than 5000 characters')
    .optional(),
  media_urls: z.array(z.string().url('Invalid media URL')).optional(),
  platforms: z.array(z.string()).min(1, 'At least one platform must be selected').optional(),
  scheduled_for: z.string().datetime('Invalid date format').optional(),
  timezone: z.string().min(1, 'Timezone is required').optional(),
});

// Subscription validation
export const createSubscriptionSchema = z.object({
  price_id: z.string().min(1, 'Price ID is required'),
  success_url: z.string().url('Invalid success URL'),
  cancel_url: z.string().url('Invalid cancel URL'),
});

// Webhook validation
export const webhookEventSchema = z.object({
  type: z.string().min(1, 'Event type is required'),
  data: z.object({
    object: z.any(),
  }),
  id: z.string().min(1, 'Event ID is required'),
  created: z.number().positive('Invalid timestamp'),
});

// Stripe webhook validation
export const stripeWebhookSchema = z.object({
  id: z.string(),
  object: z.literal('event'),
  type: z.string(),
  data: z.object({
    object: z.any(),
  }),
  created: z.number(),
});

// Clerk webhook validation
export const clerkWebhookSchema = z.object({
  type: z.string(),
  data: z.object({
    id: z.string(),
    email_addresses: z.array(z.object({
      email_address: z.string().email(),
      id: z.string(),
    })),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    image_url: z.string().url().nullable(),
    created_at: z.number(),
    updated_at: z.number(),
  }),
  object: z.literal('event'),
});

// Postforme webhook validation
export const postformeWebhookSchema = z.object({
  type: z.string(),
  data: z.object({
    post_id: z.string(),
    job_id: z.string(),
    status: z.enum(['completed', 'failed', 'processing']),
    error_message: z.string().nullable(),
    published_at: z.string().datetime().nullable(),
  }),
});

// API response validation
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  message: z.string().optional(),
});

// Pagination validation
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});

// Search validation
export const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(100),
  filters: z.record(z.any()).optional(),
});

// Date range validation
export const dateRangeSchema = z.object({
  start_date: z.string().datetime('Invalid start date'),
  end_date: z.string().datetime('Invalid end date'),
}).refine((data) => {
  const start = new Date(data.start_date);
  const end = new Date(data.end_date);
  return start < end;
}, {
  message: 'Start date must be before end date',
  path: ['end_date'],
});

// File upload validation
export const fileUploadSchema = z.object({
  file: z.instanceof(File, 'File is required'),
  type: z.enum(['image', 'video']),
  size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'), // 10MB limit
});

// Media validation
export const mediaSchema = z.object({
  url: z.string().url('Invalid media URL'),
  type: z.enum(['image', 'video']),
  alt_text: z.string().max(200, 'Alt text must be less than 200 characters').optional(),
});

// Platform-specific validation
export const platformValidation = {
  twitter: z.object({
    content: z.string().max(280, 'Twitter posts must be 280 characters or less'),
    media_urls: z.array(z.string().url()).max(4, 'Twitter supports up to 4 media items'),
  }),
  
  facebook: z.object({
    content: z.string().max(63206, 'Facebook posts must be 63,206 characters or less'),
    media_urls: z.array(z.string().url()).max(10, 'Facebook supports up to 10 media items'),
  }),
  
  instagram: z.object({
    content: z.string().max(2200, 'Instagram posts must be 2,200 characters or less'),
    media_urls: z.array(z.string().url()).max(10, 'Instagram supports up to 10 media items'),
  }),
  
  linkedin: z.object({
    content: z.string().max(3000, 'LinkedIn posts must be 3,000 characters or less'),
    media_urls: z.array(z.string().url()).max(9, 'LinkedIn supports up to 9 media items'),
  }),
  
  tiktok: z.object({
    content: z.string().max(2200, 'TikTok posts must be 2,200 characters or less'),
    media_urls: z.array(z.string().url()).max(1, 'TikTok supports 1 video per post'),
  }),
  
  youtube: z.object({
    content: z.string().max(5000, 'YouTube posts must be 5,000 characters or less'),
    media_urls: z.array(z.string().url()).max(1, 'YouTube supports 1 video per post'),
  }),
};

// Form validation helpers
export const validateForm = <T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: Record<string, string[]>;
} => {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string[]> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });
      return { success: false, errors };
    }
    return { success: false, errors: { general: ['Validation failed'] } };
  }
};

// Sanitize input
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

// Validate email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate URL
export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Validate date
export const isValidDate = (date: string): boolean => {
  const parsed = new Date(date);
  return !isNaN(parsed.getTime());
};

// Validate timezone
export const isValidTimezone = (timezone: string): boolean => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};