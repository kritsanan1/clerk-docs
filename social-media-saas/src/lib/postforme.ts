import { PostformeApiResponse, PostformeAccount, PostformePost, PostformeJob } from '@/types/api';

const POSTFORME_BASE_URL = process.env.POSTFORME_BASE_URL || 'https://api.postforme.dev';
const POSTFORME_API_KEY = process.env.POSTFORME_API_KEY!;

// Postforme.dev API client
class PostformeClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<PostformeApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  }

  // Account management
  async getAccounts(): Promise<PostformeAccount[]> {
    const response = await this.request<PostformeAccount[]>('/accounts');
    return response.data;
  }

  async connectAccount(platform: string, authCode: string): Promise<PostformeAccount> {
    const response = await this.request<PostformeAccount>('/accounts/connect', {
      method: 'POST',
      body: JSON.stringify({
        platform,
        auth_code: authCode,
      }),
    });
    return response.data;
  }

  async disconnectAccount(accountId: string): Promise<void> {
    await this.request(`/accounts/${accountId}/disconnect`, {
      method: 'DELETE',
    });
  }

  async refreshAccountToken(accountId: string): Promise<PostformeAccount> {
    const response = await this.request<PostformeAccount>(`/accounts/${accountId}/refresh`, {
      method: 'POST',
    });
    return response.data;
  }

  async verifyAccount(accountId: string): Promise<PostformeAccount> {
    const response = await this.request<PostformeAccount>(`/accounts/${accountId}/verify`, {
      method: 'POST',
    });
    return response.data;
  }

  // Post management
  async createPost(post: {
    content: string;
    media_urls?: string[];
    platforms: string[];
    scheduled_for: string;
    timezone: string;
  }): Promise<PostformePost> {
    const response = await this.request<PostformePost>('/posts', {
      method: 'POST',
      body: JSON.stringify(post),
    });
    return response.data;
  }

  async getPosts(limit = 50, offset = 0): Promise<PostformePost[]> {
    const response = await this.request<PostformePost[]>(`/posts?limit=${limit}&offset=${offset}`);
    return response.data;
  }

  async getPost(postId: string): Promise<PostformePost> {
    const response = await this.request<PostformePost>(`/posts/${postId}`);
    return response.data;
  }

  async updatePost(postId: string, updates: Partial<PostformePost>): Promise<PostformePost> {
    const response = await this.request<PostformePost>(`/posts/${postId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.data;
  }

  async deletePost(postId: string): Promise<void> {
    await this.request(`/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  async publishPost(postId: string): Promise<PostformeJob[]> {
    const response = await this.request<PostformeJob[]>(`/posts/${postId}/publish`, {
      method: 'POST',
    });
    return response.data;
  }

  async cancelPost(postId: string): Promise<void> {
    await this.request(`/posts/${postId}/cancel`, {
      method: 'POST',
    });
  }

  // Job management
  async getJobs(postId?: string): Promise<PostformeJob[]> {
    const endpoint = postId ? `/jobs?post_id=${postId}` : '/jobs';
    const response = await this.request<PostformeJob[]>(endpoint);
    return response.data;
  }

  async getJob(jobId: string): Promise<PostformeJob> {
    const response = await this.request<PostformeJob>(`/jobs/${jobId}`);
    return response.data;
  }

  async retryJob(jobId: string): Promise<PostformeJob> {
    const response = await this.request<PostformeJob>(`/jobs/${jobId}/retry`, {
      method: 'POST',
    });
    return response.data;
  }

  // Analytics
  async getAnalytics(accountId: string, startDate: string, endDate: string) {
    const response = await this.request(`/analytics/${accountId}?start_date=${startDate}&end_date=${endDate}`);
    return response.data;
  }

  // Platform-specific methods
  async getTwitterAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/twitter/url');
    return response.data;
  }

  async getFacebookAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/facebook/url');
    return response.data;
  }

  async getInstagramAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/instagram/url');
    return response.data;
  }

  async getLinkedInAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/linkedin/url');
    return response.data;
  }

  async getTikTokAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/tiktok/url');
    return response.data;
  }

  async getYouTubeAuthUrl(): Promise<{ auth_url: string }> {
    const response = await this.request<{ auth_url: string }>('/auth/youtube/url');
    return response.data;
  }
}

// Create and export the client instance
export const postforme = new PostformeClient(POSTFORME_BASE_URL, POSTFORME_API_KEY);

// Utility functions for Postforme integration
export const postformeUtils = {
  // Get OAuth URL for a platform
  async getOAuthUrl(platform: string): Promise<string> {
    const methodMap: Record<string, () => Promise<{ auth_url: string }>> = {
      twitter: () => postforme.getTwitterAuthUrl(),
      facebook: () => postforme.getFacebookAuthUrl(),
      instagram: () => postforme.getInstagramAuthUrl(),
      linkedin: () => postforme.getLinkedInAuthUrl(),
      tiktok: () => postforme.getTikTokAuthUrl(),
      youtube: () => postforme.getYouTubeAuthUrl(),
    };

    const method = methodMap[platform.toLowerCase()];
    if (!method) {
      throw new Error(`Unsupported platform: ${platform}`);
    }

    const response = await method();
    return response.auth_url;
  },

  // Connect account using OAuth code
  async connectAccount(platform: string, authCode: string) {
    return await postforme.connectAccount(platform, authCode);
  },

  // Create a scheduled post
  async createScheduledPost(post: {
    content: string;
    media_urls?: string[];
    platforms: string[];
    scheduled_for: string;
    timezone: string;
  }) {
    return await postforme.createPost(post);
  },

  // Update post status based on job results
  async updatePostStatus(postId: string, jobResults: PostformeJob[]) {
    const allCompleted = jobResults.every(job => job.status === 'completed');
    const anyFailed = jobResults.some(job => job.status === 'failed');
    
    let status: 'scheduled' | 'published' | 'failed';
    let errorMessage: string | null = null;

    if (allCompleted) {
      status = 'published';
    } else if (anyFailed) {
      status = 'failed';
      const failedJobs = jobResults.filter(job => job.status === 'failed');
      errorMessage = failedJobs.map(job => job.error_message).join('; ');
    } else {
      status = 'scheduled';
    }

    return {
      status,
      error_message: errorMessage,
      published_at: allCompleted ? new Date().toISOString() : null,
    };
  },

  // Validate post content for platform limits
  validatePostContent(content: string, platform: string): { valid: boolean; error?: string } {
    const limits: Record<string, number> = {
      twitter: 280,
      facebook: 63206,
      instagram: 2200,
      linkedin: 3000,
      tiktok: 2200,
      youtube: 5000,
    };

    const limit = limits[platform.toLowerCase()];
    if (!limit) {
      return { valid: false, error: `Unsupported platform: ${platform}` };
    }

    if (content.length > limit) {
      return { 
        valid: false, 
        error: `Content exceeds ${platform} limit of ${limit} characters` 
      };
    }

    return { valid: true };
  },

  // Get platform display name
  getPlatformDisplayName(platform: string): string {
    const displayNames: Record<string, string> = {
      twitter: 'Twitter',
      facebook: 'Facebook',
      instagram: 'Instagram',
      linkedin: 'LinkedIn',
      tiktok: 'TikTok',
      youtube: 'YouTube',
    };

    return displayNames[platform.toLowerCase()] || platform;
  },

  // Get platform icon
  getPlatformIcon(platform: string): string {
    const icons: Record<string, string> = {
      twitter: '🐦',
      facebook: '📘',
      instagram: '📷',
      linkedin: '💼',
      tiktok: '🎵',
      youtube: '📺',
    };

    return icons[platform.toLowerCase()] || '📱';
  },
};