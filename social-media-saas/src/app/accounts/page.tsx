import { currentUser } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Settings, Trash2, RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

// Mock data - replace with actual API calls
const connectedAccounts = [
  {
    id: '1',
    platform: 'twitter',
    username: '@johndoe',
    displayName: 'John Doe',
    avatarUrl: 'https://via.placeholder.com/40',
    isActive: true,
    lastSync: '2024-01-15T10:30:00Z',
    status: 'connected',
  },
  {
    id: '2',
    platform: 'instagram',
    username: '@johndoe_insta',
    displayName: 'John Doe',
    avatarUrl: 'https://via.placeholder.com/40',
    isActive: true,
    lastSync: '2024-01-15T09:15:00Z',
    status: 'connected',
  },
  {
    id: '3',
    platform: 'linkedin',
    username: 'john-doe',
    displayName: 'John Doe',
    avatarUrl: 'https://via.placeholder.com/40',
    isActive: false,
    lastSync: '2024-01-10T14:20:00Z',
    status: 'expired',
  },
];

const platformConfig = {
  twitter: {
    name: 'Twitter',
    icon: '🐦',
    color: 'bg-blue-500',
    description: 'Share tweets and engage with your audience',
  },
  instagram: {
    name: 'Instagram',
    icon: '📷',
    color: 'bg-pink-500',
    description: 'Post photos and stories to your feed',
  },
  linkedin: {
    name: 'LinkedIn',
    icon: '💼',
    color: 'bg-blue-600',
    description: 'Share professional content and network',
  },
  facebook: {
    name: 'Facebook',
    icon: '📘',
    color: 'bg-blue-700',
    description: 'Connect with friends and share updates',
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎵',
    color: 'bg-black',
    description: 'Create and share short-form videos',
  },
  youtube: {
    name: 'YouTube',
    icon: '📺',
    color: 'bg-red-600',
    description: 'Upload videos and build your channel',
  },
};

const availablePlatforms = Object.entries(platformConfig).filter(
  ([platform]) => !connectedAccounts.some(account => account.platform === platform)
);

export default async function AccountsPage() {
  const user = await currentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="text-2xl font-bold text-white">
                SocialManager
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost" className="text-slate-300 hover:text-white">
                  Dashboard
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <img
                  src={user.imageUrl}
                  alt={user.firstName || 'User'}
                  className="h-8 w-8 rounded-full"
                />
                <span className="text-slate-300">{user.firstName} {user.lastName}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Social Media Accounts
          </h1>
          <p className="text-slate-400">
            Connect and manage your social media accounts for seamless posting.
          </p>
        </div>

        {/* Connected Accounts */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-white">
              Connected Accounts ({connectedAccounts.length})
            </h2>
            <Link href="/accounts/connect">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Connect Account
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectedAccounts.map((account) => {
              const config = platformConfig[account.platform as keyof typeof platformConfig];
              return (
                <Card key={account.id} className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${config.color}`}>
                          <span className="text-white text-lg">{config.icon}</span>
                        </div>
                        <div>
                          <CardTitle className="text-white text-lg">
                            {config.name}
                          </CardTitle>
                          <CardDescription className="text-slate-400">
                            {account.username}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {account.status === 'connected' && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Connected
                          </Badge>
                        )}
                        {account.status === 'expired' && (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Expired
                          </Badge>
                        )}
                        {account.status === 'error' && (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">
                            <XCircle className="h-3 w-3 mr-1" />
                            Error
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={account.avatarUrl}
                          alt={account.displayName}
                          className="h-10 w-10 rounded-full"
                        />
                        <div>
                          <p className="text-white font-medium">{account.displayName}</p>
                          <p className="text-slate-400 text-sm">
                            Last sync: {new Date(account.lastSync).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                        >
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Refresh
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700"
                        >
                          <Settings className="h-3 w-3 mr-1" />
                          Settings
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-600 text-red-400 hover:bg-red-900/20"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Available Platforms */}
        {availablePlatforms.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-white mb-6">
              Available Platforms
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availablePlatforms.map(([platform, config]) => (
                <Card key={platform} className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${config.color}`}>
                        <span className="text-white text-lg">{config.icon}</span>
                      </div>
                      <div>
                        <CardTitle className="text-white text-lg">
                          {config.name}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          {config.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Link href={`/accounts/connect?platform=${platform}`}>
                      <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                        <Plus className="h-4 w-4 mr-2" />
                        Connect {config.name}
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Usage Stats */}
        <div className="mt-12">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Account Usage</CardTitle>
              <CardDescription className="text-slate-400">
                Your current account usage and limits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    {connectedAccounts.length}
                  </div>
                  <div className="text-slate-400 text-sm">
                    Connected Accounts
                  </div>
                  <div className="text-slate-500 text-xs mt-1">
                    Limit: 5 accounts
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    3
                  </div>
                  <div className="text-slate-400 text-sm">
                    Active Accounts
                  </div>
                  <div className="text-slate-500 text-xs mt-1">
                    {connectedAccounts.filter(a => a.isActive).length} of {connectedAccounts.length}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white mb-1">
                    2
                  </div>
                  <div className="text-slate-400 text-sm">
                    Available Slots
                  </div>
                  <div className="text-slate-500 text-xs mt-1">
                    Connect more accounts
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}