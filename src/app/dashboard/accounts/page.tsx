import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SOCIAL_PLATFORMS } from '@/lib/constants'
import { Plus, ExternalLink, AlertCircle } from 'lucide-react'

// Mock data - in real app, this would come from API
const mockAccounts = [
  {
    id: '1',
    platform: 'twitter',
    username: 'johndoe',
    displayName: 'John Doe',
    profileImageUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    isActive: true,
    lastSyncAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    platform: 'facebook',
    username: 'johndoe.business',
    displayName: 'John Doe Business',
    profileImageUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    isActive: true,
    lastSyncAt: '2024-01-14T15:20:00Z',
  },
  {
    id: '3',
    platform: 'instagram',
    username: 'johndoe_insta',
    displayName: 'John Doe',
    profileImageUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    isActive: false,
    lastSyncAt: '2024-01-10T09:15:00Z',
  },
  {
    id: '4',
    platform: 'linkedin',
    username: 'john-doe',
    displayName: 'John Doe',
    profileImageUrl: 'https://avatars.githubusercontent.com/u/1?v=4',
    isActive: true,
    lastSyncAt: '2024-01-15T08:45:00Z',
  },
]

export default function AccountsPage() {
  const getPlatformInfo = (platformId: string) => {
    return SOCIAL_PLATFORMS.find(p => p.id === platformId)
  }

  const formatLastSync = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays}d ago`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Social Accounts</h1>
          <p className="text-gray-600 mt-2">
            Connect and manage your social media accounts
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Connect Account
        </Button>
      </div>

      {/* Connected Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Accounts</CardTitle>
          <CardDescription>
            {mockAccounts.filter(acc => acc.isActive).length} of {SOCIAL_PLATFORMS.length} platforms connected
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockAccounts.map((account) => {
              const platformInfo = getPlatformInfo(account.platform)
              if (!platformInfo) return null

              return (
                <Card key={account.id} className={`relative ${!account.isActive ? 'opacity-60' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${platformInfo.color} text-white text-xl`}>
                          {platformInfo.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{platformInfo.name}</h3>
                          <p className="text-sm text-gray-600">@{account.username}</p>
                          <p className="text-sm text-gray-500">{account.displayName}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge variant={account.isActive ? 'default' : 'secondary'}>
                          {account.isActive ? 'Connected' : 'Disconnected'}
                        </Badge>
                        {!account.isActive && (
                          <AlertCircle className="h-4 w-4 text-yellow-500" />
                        )}
                      </div>
                    </div>

                    {account.isActive && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Last sync:</span>
                          <span>{formatLastSync(account.lastSyncAt)}</span>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        {account.isActive ? 'Manage' : 'Reconnect'}
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Disconnect
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Available Platforms */}
      <Card>
        <CardHeader>
          <CardTitle>Available Platforms</CardTitle>
          <CardDescription>
            Connect accounts for platforms you haven't added yet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SOCIAL_PLATFORMS.map((platform) => {
              const isConnected = mockAccounts.some(acc => 
                acc.platform === platform.id && acc.isActive
              )

              return (
                <Card key={platform.id} className={`text-center hover:shadow-md transition-shadow ${isConnected ? 'opacity-60' : 'cursor-pointer hover:bg-gray-50'}`}>
                  <CardContent className="p-6">
                    <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${platform.color} text-white text-2xl`}>
                      {platform.icon}
                    </div>
                    <h3 className="font-medium text-gray-900 mb-2">{platform.name}</h3>
                    {isConnected ? (
                      <Badge variant="secondary">Connected</Badge>
                    ) : (
                      <Button variant="outline" size="sm" className="w-full">
                        Connect
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Platform Limits */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Limits & Features</CardTitle>
          <CardDescription>
            Character limits and features for each platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Platform</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Character Limit</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Media Support</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Link Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {SOCIAL_PLATFORMS.map((platform) => (
                  <tr key={platform.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 ${platform.color} text-white text-xs`}>
                          {platform.icon}
                        </div>
                        <span className="font-medium">{platform.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{platform.characterLimit.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <Badge variant={platform.supportsMedia ? 'default' : 'secondary'}>
                        {platform.supportsMedia ? 'Yes' : 'No'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={platform.supportsLinks ? 'default' : 'secondary'}>
                        {platform.supportsLinks ? 'Yes' : 'No'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}