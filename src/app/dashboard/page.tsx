import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ROUTES, SOCIAL_PLATFORMS } from '@/lib/constants'
import Link from 'next/link'
import { 
  Plus, 
  Calendar, 
  BarChart3, 
  Users, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

// Mock data - in real app, this would come from API
const mockStats = {
  totalPosts: 156,
  scheduledPosts: 23,
  publishedThisMonth: 45,
  connectedAccounts: 4,
  engagement: 12.5,
  reach: 45600
}

const mockRecentPosts = [
  {
    id: '1',
    content: 'Excited to announce our new product launch! 🚀',
    platforms: ['twitter', 'linkedin'],
    scheduledFor: '2024-01-15T10:00:00Z',
    status: 'scheduled'
  },
  {
    id: '2',
    content: 'Thank you to all our amazing customers for your support!',
    platforms: ['facebook', 'instagram'],
    publishedAt: '2024-01-14T14:30:00Z',
    status: 'published'
  },
  {
    id: '3',
    content: 'Tips for growing your social media presence...',
    platforms: ['twitter'],
    scheduledFor: '2024-01-16T09:00:00Z',
    status: 'draft'
  }
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back!</h1>
        <p className="text-blue-100">
          Here's what's happening with your social media today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.totalPosts}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Posts</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.scheduledPosts}</div>
            <p className="text-xs text-muted-foreground">
              Next post in 2 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.engagement}%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Accounts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.connectedAccounts}</div>
            <p className="text-xs text-muted-foreground">
              <Link href={ROUTES.ACCOUNTS} className="text-blue-600 hover:underline">
                Manage accounts
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to get you started
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href={`${ROUTES.POSTS}/new`} className="block">
              <Button className="w-full justify-start">
                <Plus className="mr-2 h-4 w-4" />
                Create New Post
              </Button>
            </Link>
            <Link href={ROUTES.ACCOUNTS} className="block">
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Connect Social Account
              </Button>
            </Link>
            <Link href={ROUTES.CALENDAR} className="block">
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="mr-2 h-4 w-4" />
                View Content Calendar
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Connected Accounts</CardTitle>
            <CardDescription>
              Your active social media connections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {SOCIAL_PLATFORMS.slice(0, 4).map((platform) => (
                <div key={platform.id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${platform.color} text-white text-sm`}>
                      {platform.icon}
                    </div>
                    <span className="font-medium">{platform.name}</span>
                  </div>
                  <Badge variant="secondary">Connected</Badge>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <Link href={ROUTES.ACCOUNTS}>
                <Button variant="outline" className="w-full">
                  Manage All Accounts
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Posts</CardTitle>
              <CardDescription>
                Your latest scheduled and published content
              </CardDescription>
            </div>
            <Link href={ROUTES.POSTS}>
              <Button variant="outline">View All</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockRecentPosts.map((post) => (
              <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-sm mb-2 line-clamp-2">
                    {post.content}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      {post.platforms.map((platform) => {
                        const platformInfo = SOCIAL_PLATFORMS.find(p => p.id === platform)
                        return (
                          <div key={platform} className={`w-5 h-5 rounded-full flex items-center justify-center ${platformInfo?.color} text-white text-xs`}>
                            {platformInfo?.icon}
                          </div>
                        )
                      })}
                    </div>
                    <span>
                      {post.status === 'published' 
                        ? `Published ${new Date(post.publishedAt!).toLocaleDateString()}`
                        : `Scheduled for ${new Date(post.scheduledFor).toLocaleDateString()}`
                      }
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {post.status === 'published' && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                  {post.status === 'scheduled' && (
                    <Clock className="h-5 w-5 text-blue-500" />
                  )}
                  {post.status === 'draft' && (
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}