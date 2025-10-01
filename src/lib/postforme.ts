import type { 
  PostformePostRequest, 
  PostformePostResponse, 
  PostformeSocialAccount 
} from '@/types/api';

const POSTFORME_BASE_URL = process.env.POSTFORME_BASE_URL || 'https://api.postforme.dev';
const POSTFORME_API_KEY = process.env.POSTFORME_API_KEY!;

class PostformeApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'PostformeApiError';
  }
}

async function makeRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${POSTFORME_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${POSTFORME_API_KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new PostformeApiError(
      errorData.message || `HTTP ${response.status}`,
      response.status,
      errorData
    );
  }

  return response.json();
}

export class PostformeClient {
  // Post management
  static async createPost(postData: PostformePostRequest): Promise<PostformePostResponse> {
    return makeRequest<PostformePostResponse>('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  }

  static async getPost(postId: string): Promise<PostformePostResponse> {
    return makeRequest<PostformePostResponse>(`/posts/${postId}`);
  }

  static async updatePost(postId: string, updates: Partial<PostformePostRequest>): Promise<PostformePostResponse> {
    return makeRequest<PostformePostResponse>(`/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  static async deletePost(postId: string): Promise<void> {
    return makeRequest<void>(`/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  static async listPosts(userId: string, params?: {
    limit?: number;
    offset?: number;
    status?: string;
    platform?: string;
  }): Promise<{ posts: PostformePostResponse[]; total: number }> {
    const searchParams = new URLSearchParams();
    searchParams.set('user_id', userId);
    
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.offset) searchParams.set('offset', params.offset.toString());
    if (params?.status) searchParams.set('status', params.status);
    if (params?.platform) searchParams.set('platform', params.platform);

    return makeRequest<{ posts: PostformePostResponse[]; total: number }>(`/posts?${searchParams}`);
  }

  // Social account management
  static async getSocialAccounts(userId: string): Promise<PostformeSocialAccount[]> {
    return makeRequest<PostformeSocialAccount[]>(`/social-accounts?user_id=${userId}`);
  }

  static async connectSocialAccount(
    userId: string,
    platform: string,
    authData: {
      access_token: string;
      refresh_token?: string;
      expires_at?: string;
    }
  ): Promise<PostformeSocialAccount> {
    return makeRequest<PostformeSocialAccount>('/social-accounts', {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        platform,
        ...authData,
      }),
    });
  }

  static async disconnectSocialAccount(accountId: string): Promise<void> {
    return makeRequest<void>(`/social-accounts/${accountId}`, {
      method: 'DELETE',
    });
  }

  static async refreshSocialAccountToken(accountId: string): Promise<{
    access_token: string;
    refresh_token?: string;
    expires_at?: string;
  }> {
    return makeRequest<{
      access_token: string;
      refresh_token?: string;
      expires_at?: string;
    }>(`/social-accounts/${accountId}/refresh`, {
      method: 'POST',
    });
  }

  // OAuth flow helpers
  static getOAuthUrl(platform: string, redirectUri: string, state?: string): string {
    const params = new URLSearchParams({
      platform,
      redirect_uri: redirectUri,
      client_id: process.env[`${platform.toUpperCase()}_CLIENT_ID`] || '',
    });

    if (state) {
      params.set('state', state);
    }

    return `${POSTFORME_BASE_URL}/oauth/authorize?${params}`;
  }

  static async exchangeOAuthCode(
    platform: string,
    code: string,
    redirectUri: string
  ): Promise<{
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    user_info: {
      id: string;
      username: string;
      display_name: string;
      profile_image_url?: string;
    };
  }> {
    return makeRequest<{
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
      user_info: {
        id: string;
        username: string;
        display_name: string;
        profile_image_url?: string;
      };
    }>('/oauth/exchange', {
      method: 'POST',
      body: JSON.stringify({
        platform,
        code,
        redirect_uri: redirectUri,
      }),
    });
  }

  // Analytics
  static async getPostAnalytics(postId: string): Promise<{
    post_id: string;
    platforms: Record<string, {
      impressions?: number;
      reach?: number;
      engagement?: number;
      likes?: number;
      comments?: number;
      shares?: number;
      clicks?: number;
    }>;
  }> {
    return makeRequest<{
      post_id: string;
      platforms: Record<string, any>;
    }>(`/posts/${postId}/analytics`);
  }

  static async getAccountAnalytics(
    accountId: string,
    dateRange?: { start: string; end: string }
  ): Promise<{
    account_id: string;
    platform: string;
    metrics: Record<string, number>;
    date_range: { start: string; end: string };
  }> {
    const params = new URLSearchParams();
    if (dateRange) {
      params.set('start_date', dateRange.start);
      params.set('end_date', dateRange.end);
    }

    return makeRequest<{
      account_id: string;
      platform: string;
      metrics: Record<string, number>;
      date_range: { start: string; end: string };
    }>(`/social-accounts/${accountId}/analytics?${params}`);
  }

  // Utility methods
  static async validateCredentials(): Promise<boolean> {
    try {
      await makeRequest('/health');
      return true;
    } catch (error) {
      console.error('Postforme API validation failed:', error);
      return false;
    }
  }

  static async getPlatformLimits(platform: string): Promise<{
    platform: string;
    character_limit: number;
    supports_media: boolean;
    supports_links: boolean;
    media_formats: string[];
    max_media_count: number;
  }> {
    return makeRequest<{
      platform: string;
      character_limit: number;
      supports_media: boolean;
      supports_links: boolean;
      media_formats: string[];
      max_media_count: number;
    }>(`/platforms/${platform}/limits`);
  }
}

export { PostformeApiError };