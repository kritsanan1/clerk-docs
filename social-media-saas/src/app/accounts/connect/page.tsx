'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ExternalLink, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

const platformConfig = {
  twitter: {
    name: 'Twitter',
    icon: '🐦',
    color: 'bg-blue-500',
    description: 'Share tweets and engage with your audience',
    features: [
      'Post tweets up to 280 characters',
      'Schedule tweets for optimal timing',
      'Track engagement metrics',
      'Manage multiple Twitter accounts',
    ],
  },
  instagram: {
    name: 'Instagram',
    icon: '📷',
    color: 'bg-pink-500',
    description: 'Post photos and stories to your feed',
    features: [
      'Post photos and videos',
      'Schedule Instagram posts',
      'Add captions and hashtags',
      'Track likes and comments',
    ],
  },
  linkedin: {
    name: 'LinkedIn',
    icon: '💼',
    color: 'bg-blue-600',
    description: 'Share professional content and network',
    features: [
      'Post professional updates',
      'Share articles and insights',
      'Connect with your network',
      'Track professional engagement',
    ],
  },
  facebook: {
    name: 'Facebook',
    icon: '📘',
    color: 'bg-blue-700',
    description: 'Connect with friends and share updates',
    features: [
      'Post to your timeline',
      'Share photos and videos',
      'Create events and pages',
      'Engage with your community',
    ],
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎵',
    color: 'bg-black',
    description: 'Create and share short-form videos',
    features: [
      'Upload short videos',
      'Add music and effects',
      'Reach younger audiences',
      'Track video performance',
    ],
  },
  youtube: {
    name: 'YouTube',
    icon: '📺',
    color: 'bg-red-600',
    description: 'Upload videos and build your channel',
    features: [
      'Upload and schedule videos',
      'Manage your channel',
      'Track video analytics',
      'Engage with subscribers',
    ],
  },
};

export default function ConnectAccountPage() {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform') as keyof typeof platformConfig;
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const config = platform ? platformConfig[platform] : null;

  const handleConnect = async () => {
    if (!platform) return;

    setIsConnecting(true);
    setConnectionStatus('connecting');
    setErrorMessage('');

    try {
      // Get OAuth URL from Postforme API
      const response = await fetch(`/api/accounts/oauth-url?platform=${platform}`);
      const data = await response.json();

      if (data.success) {
        // Redirect to OAuth URL
        window.location.href = data.data.auth_url;
      } else {
        throw new Error(data.error || 'Failed to get OAuth URL');
      }
    } catch (error) {
      console.error('Connection error:', error);
      setConnectionStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  if (!platform || !config) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Card className="bg-slate-800/50 border-slate-700 max-w-md w-full mx-4">
          <CardHeader className="text-center">
            <CardTitle className="text-white">Invalid Platform</CardTitle>
            <CardDescription className="text-slate-400">
              The platform you're trying to connect is not supported.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link href="/accounts">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Accounts
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/accounts" className="text-2xl font-bold text-white">
                SocialManager
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/accounts">
                <Button variant="ghost" className="text-slate-300 hover:text-white">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Accounts
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Platform Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Connect {config.name}
              </h1>
              <p className="text-slate-400">
                {config.description}
              </p>
            </div>

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-lg ${config.color}`}>
                    <span className="text-white text-2xl">{config.icon}</span>
                  </div>
                  <div>
                    <CardTitle className="text-white text-xl">
                      {config.name} Integration
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      Secure OAuth connection
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <h3 className="text-white font-semibold">What you can do:</h3>
                  <ul className="space-y-2">
                    {config.features.map((feature, index) => (
                      <li key={index} className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                        <span className="text-slate-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Connection Form */}
          <div className="space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Connection Details</CardTitle>
                <CardDescription className="text-slate-400">
                  We'll securely connect your {config.name} account using OAuth 2.0
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Connection Status */}
                {connectionStatus === 'connecting' && (
                  <div className="flex items-center space-x-3 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                    <span className="text-blue-300">Connecting to {config.name}...</span>
                  </div>
                )}

                {connectionStatus === 'error' && (
                  <div className="flex items-center space-x-3 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div>
                      <p className="text-red-300 font-medium">Connection Failed</p>
                      <p className="text-red-400 text-sm">{errorMessage}</p>
                    </div>
                  </div>
                )}

                {connectionStatus === 'success' && (
                  <div className="flex items-center space-x-3 p-4 bg-green-900/20 border border-green-500/30 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-400" />
                    <span className="text-green-300">Successfully connected to {config.name}!</span>
                  </div>
                )}

                {/* Permissions */}
                <div className="space-y-3">
                  <h3 className="text-white font-semibold">Permissions</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-slate-300 text-sm">Read your profile information</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-slate-300 text-sm">Post content on your behalf</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-slate-300 text-sm">Schedule posts for you</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-400" />
                      <span className="text-slate-300 text-sm">Access analytics data</span>
                    </div>
                  </div>
                </div>

                {/* Security Notice */}
                <div className="p-4 bg-slate-700/50 rounded-lg">
                  <h4 className="text-white font-medium mb-2">Security & Privacy</h4>
                  <ul className="text-slate-300 text-sm space-y-1">
                    <li>• Your credentials are never stored on our servers</li>
                    <li>• We use OAuth 2.0 for secure authentication</li>
                    <li>• You can revoke access at any time</li>
                    <li>• All data is encrypted in transit and at rest</li>
                  </ul>
                </div>

                {/* Connect Button */}
                <Button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isConnecting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Connecting...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Connect {config.name} Account
                    </>
                  )}
                </Button>

                <p className="text-slate-400 text-xs text-center">
                  By connecting, you agree to our Terms of Service and Privacy Policy
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}