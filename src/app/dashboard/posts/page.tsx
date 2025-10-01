import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ROUTES, SOCIAL_PLATFORMS, POST_STATUSES } from '@/lib/constants'
import { 
  Plus, 
  Calendar, 
  Edit, 
  Trash2, 
  Copy, 
  Clock,
  CheckCircle,
  AlertCircle,
  Eye
} from 'lucide-react'
import Link from 'next/link'

// Mock data - in real app, this would come from API
const mockPosts = [
  {
    id: '1',
    content: 'Excited to announce our new product launch! 🚀 This is going to revolutionize the way we work.',
    platforms: ['twitter', 'linkedin'],
    scheduledFor: '2024-01-20T10:00:00Z',
    status: 'scheduled',
    createdAt: '2024-01-15T09:30:00Z',
    mediaUrls: [],
  },
  {
    id: '2',
    content: 'Thank you to all our amazing customers for your continued support! 🙏',
    platforms: ['facebook', 'instagram'],
    publishedAt: '2024-01-14T14:30:00Z',
    status: 'published',
    createdAt: '2024-01-14T14:25:00Z',
    mediaUrls: ['https://example.com/image1.jpg'],
  },
  {
    id: '3',
    content: 'Tips for growing your social media presence: 1. Be consistent 2. Engage with your audience 3. Share valuable content',
    platforms: ['twitter'],
    scheduledFor: '2024-01-21T09:00:00Z',
    status: 'draft',
    createdAt: '2024-01-15T11:15:00Z',
    mediaUrls: [],
  },
  {
    id: '4',
    content: 'Join us for our upcoming webinar on digital marketing strategies!',
    platforms: ['linkedin', 'twitter'],
    scheduledFor: '2024-01-18T16:00:00Z',
    status: 'failed',
    createdAt: '2024-01-15T08:45:00Z',
    mediaUrls: [],
  },
]

export default function PostsPage() {
  const getStatusInfo = (status: string) => {
    return POST_STATUSES.find(s => s.id === status)
  }

  const getPlatformInfo = (platformId: string) => {
    return SOCIAL_PLATFORMS.find(p => p.id === platformId)
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'scheduled':
        return <Clock className="h-4 w-4 text-blue-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <Edit className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Posts</h1>
          <p className="text-gray-600 mt-2">
            Create, schedule, and manage your social media posts
          </p>
        </div>
        <Link href={`${ROUTES.POSTS}/new`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Create Post
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockPosts.length}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockPosts.filter(p => p.status === 'scheduled').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Upcoming posts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockPosts.filter(p => p.status === 'published').length}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            <Edit className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockPosts.filter(p => p.status === 'draft').length}
            </div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Posts List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Posts</CardTitle>
          <CardDescription>
            Manage your scheduled and published content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockPosts.map((post) => {
              const statusInfo = getStatusInfo(post.status)
              
              return (
                <div key={post.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {getStatusIcon(post.status)}
                        <Badge variant={statusInfo?.color === 'bg-green-500' ? 'default' : 'secondary'}>
                          {statusInfo?.label}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {post.status === 'published' && post.publishedAt
                            ? `Published ${formatDate(post.publishedAt)}`
                            : post.status === 'scheduled' && post.scheduledFor
                            ? `Scheduled for ${formatDateTime(post.scheduledFor)}`
                            : `Created ${formatDate(post.createdAt)}`
                          }
                        </span>
                      </div>

                      <p className="text-gray-900 mb-3 line-clamp-2">
                        {post.content}
                      </p>

                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          {post.platforms.map((platform) => {
                            const platformInfo = getPlatformInfo(platform)
                            return (
                              <div key={platform} className={`w-5 h-5 rounded-full flex items-center justify-center ${platformInfo?.color} text-white text-xs`}>
                                {platformInfo?.icon}
                              </div>
                            )
                          })}
                        </div>
                        
                        {post.mediaUrls.length > 0 && (
                          <span className="flex items-center">
                            📷 {post.mediaUrls.length} media
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      {post.status === 'published' && (
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {post.status !== 'published' && (
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button variant="outline" size="sm">
                        <Copy className="h-4 w-4" />
                      </Button>
                      
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {mockPosts.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No posts yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first post.
              </p>
              <div className="mt-6">
                <Link href={`${ROUTES.POSTS}/new`}>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Post
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}