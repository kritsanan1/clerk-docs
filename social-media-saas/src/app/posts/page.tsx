import { currentUser } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Calendar, List, BarChart3, Edit, Trash2, Play, Pause } from 'lucide-react';
import Link from 'next/link';

// Mock data - replace with actual API calls
const posts = [
  {
    id: '1',
    content: 'Excited to announce our new product launch! 🚀 This is going to revolutionize the industry.',
    platforms: ['twitter', 'linkedin'],
    scheduledFor: '2024-01-20T09:00:00Z',
    status: 'scheduled',
    createdAt: '2024-01-15T10:30:00Z',
    publishedAt: null,
  },
  {
    id: '2',
    content: 'Behind the scenes: Our team working hard to bring you the best experience possible 💪',
    platforms: ['instagram', 'facebook'],
    scheduledFor: '2024-01-18T14:00:00Z',
    status: 'published',
    createdAt: '2024-01-15T09:15:00Z',
    publishedAt: '2024-01-18T14:00:00Z',
  },
  {
    id: '3',
    content: 'Weekly tips: How to optimize your social media strategy for better engagement 📈',
    platforms: ['twitter'],
    scheduledFor: '2024-01-22T11:00:00Z',
    status: 'draft',
    createdAt: '2024-01-15T08:45:00Z',
    publishedAt: null,
  },
  {
    id: '4',
    content: 'Thank you to all our amazing customers for your continued support! 🙏',
    platforms: ['twitter', 'instagram', 'linkedin'],
    scheduledFor: '2024-01-16T16:00:00Z',
    status: 'failed',
    createdAt: '2024-01-15T07:20:00Z',
    publishedAt: null,
  },
];

const platformConfig = {
  twitter: { name: 'Twitter', icon: '🐦', color: 'bg-blue-500' },
  instagram: { name: 'Instagram', icon: '📷', color: 'bg-pink-500' },
  linkedin: { name: 'LinkedIn', icon: '💼', color: 'bg-blue-600' },
  facebook: { name: 'Facebook', icon: '📘', color: 'bg-blue-700' },
  tiktok: { name: 'TikTok', icon: '🎵', color: 'bg-black' },
  youtube: { name: 'YouTube', icon: '📺', color: 'bg-red-600' },
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  published: { label: 'Published', color: 'bg-green-100 text-green-800' },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-800' },
};

export default async function PostsPage() {
  const user = await currentUser();
  
  if (!user) {
    redirect('/sign-in');
  }

  const scheduledPosts = posts.filter(post => post.status === 'scheduled');
  const publishedPosts = posts.filter(post => post.status === 'published');
  const draftPosts = posts.filter(post => post.status === 'draft');
  const failedPosts = posts.filter(post => post.status === 'failed');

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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Posts Management
              </h1>
              <p className="text-slate-400">
                Create, schedule, and manage your social media posts.
              </p>
            </div>
            <Link href="/posts/create">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">
                Scheduled
              </CardTitle>
              <Calendar className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{scheduledPosts.length}</div>
              <p className="text-xs text-slate-400">
                Posts waiting to be published
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">
                Published
              </CardTitle>
              <BarChart3 className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{publishedPosts.length}</div>
              <p className="text-xs text-slate-400">
                Posts published this month
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">
                Drafts
              </CardTitle>
              <Edit className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{draftPosts.length}</div>
              <p className="text-xs text-slate-400">
                Posts in draft status
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-300">
                Failed
              </CardTitle>
              <Pause className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{failedPosts.length}</div>
              <p className="text-xs text-slate-400">
                Posts that failed to publish
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Posts Tabs */}
        <Tabs defaultValue="scheduled" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800 border-slate-700">
            <TabsTrigger value="scheduled" className="data-[state=active]:bg-slate-700">
              Scheduled ({scheduledPosts.length})
            </TabsTrigger>
            <TabsTrigger value="published" className="data-[state=active]:bg-slate-700">
              Published ({publishedPosts.length})
            </TabsTrigger>
            <TabsTrigger value="drafts" className="data-[state=active]:bg-slate-700">
              Drafts ({draftPosts.length})
            </TabsTrigger>
            <TabsTrigger value="failed" className="data-[state=active]:bg-slate-700">
              Failed ({failedPosts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scheduled" className="space-y-4">
            {scheduledPosts.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Scheduled Posts</h3>
                  <p className="text-slate-400 text-center mb-4">
                    You don't have any posts scheduled for the future.
                  </p>
                  <Link href="/posts/create">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Post
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {scheduledPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="published" className="space-y-4">
            {publishedPosts.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BarChart3 className="h-12 w-12 text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Published Posts</h3>
                  <p className="text-slate-400 text-center">
                    Your published posts will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {publishedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="drafts" className="space-y-4">
            {draftPosts.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Edit className="h-12 w-12 text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Draft Posts</h3>
                  <p className="text-slate-400 text-center mb-4">
                    Save posts as drafts to work on them later.
                  </p>
                  <Link href="/posts/create">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Draft
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {draftPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="failed" className="space-y-4">
            {failedPosts.length === 0 ? (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Pause className="h-12 w-12 text-slate-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">No Failed Posts</h3>
                  <p className="text-slate-400 text-center">
                    Great! All your posts are publishing successfully.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {failedPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function PostCard({ post }: { post: any }) {
  const status = statusConfig[post.status as keyof typeof statusConfig];
  
  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <p className="text-white mb-2 line-clamp-2">{post.content}</p>
            <div className="flex items-center space-x-2 mb-3">
              <Badge className={status.color}>
                {status.label}
              </Badge>
              <span className="text-slate-400 text-sm">
                {new Date(post.scheduledFor).toLocaleDateString()} at{' '}
                {new Date(post.scheduledFor).toLocaleTimeString()}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {post.platforms.map((platform: string) => {
                const config = platformConfig[platform as keyof typeof platformConfig];
                return (
                  <div key={platform} className={`flex items-center space-x-1 px-2 py-1 rounded ${config.color}`}>
                    <span className="text-white text-sm">{config.icon}</span>
                    <span className="text-white text-xs">{config.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center space-x-2 ml-4">
            <Button size="sm" variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Button>
            <Button size="sm" variant="outline" className="border-red-600 text-red-400 hover:bg-red-900/20">
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}