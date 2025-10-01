'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SOCIAL_PLATFORMS } from '@/lib/constants'
import { 
  Calendar, 
  Clock, 
  Image, 
  Link as LinkIcon,
  Send,
  Eye
} from 'lucide-react'

export default function CreatePostPage() {
  const [content, setContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [scheduledFor, setScheduledFor] = useState('')
  const [mediaUrls, setMediaUrls] = useState<string[]>([])
  const [isSaving, setIsSaving] = useState(false)

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    )
  }

  const getCharacterCount = (platformId: string) => {
    const platform = SOCIAL_PLATFORMS.find(p => p.id === platformId)
    return platform?.characterLimit || 0
  }

  const getCharacterCountColor = (platformId: string) => {
    const limit = getCharacterCount(platformId)
    const count = content.length
    const percentage = (count / limit) * 100
    
    if (percentage >= 90) return 'text-red-500'
    if (percentage >= 75) return 'text-yellow-500'
    return 'text-gray-500'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setIsSaving(false)
    // Handle success/redirect
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Create New Post</h1>
        <p className="text-gray-600 mt-2">
          Write and schedule content for your social media accounts
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Content */}
            <Card>
              <CardHeader>
                <CardTitle>Content</CardTitle>
                <CardDescription>
                  Write your post content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full h-32 p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={Math.max(...SOCIAL_PLATFORMS.map(p => p.characterLimit))}
                />
                
                {selectedPlatforms.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-medium text-gray-700">Character count by platform:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedPlatforms.map(platformId => {
                        const platform = SOCIAL_PLATFORMS.find(p => p.id === platformId)
                        const limit = getCharacterCount(platformId)
                        const count = content.length
                        
                        return (
                          <div key={platformId} className="flex items-center space-x-2">
                            <div className={`w-4 h-4 rounded-full flex items-center justify-center ${platform?.color} text-white text-xs`}>
                              {platform?.icon}
                            </div>
                            <span className={`text-sm ${getCharacterCountColor(platformId)}`}>
                              {count}/{limit}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Media */}
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
                <CardDescription>
                  Add images, videos, or other media to your post
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Image className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Add media</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Drag and drop files here, or click to browse
                  </p>
                  <Button variant="outline" className="mt-4">
                    <Image className="mr-2 h-4 w-4" />
                    Choose Files
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Preview */}
            {content && (
              <Card>
                <CardHeader>
                  <CardTitle>Preview</CardTitle>
                  <CardDescription>
                    How your post will look on each platform
                </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedPlatforms.map(platformId => {
                      const platform = SOCIAL_PLATFORMS.find(p => p.id === platformId)
                      if (!platform) return null
                      
                      return (
                        <div key={platformId} className="border rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${platform.color} text-white text-sm`}>
                              {platform.icon}
                            </div>
                            <span className="font-medium">{platform.name}</span>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-sm text-gray-900 whitespace-pre-wrap">{content}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Platforms */}
            <Card>
              <CardHeader>
                <CardTitle>Platforms</CardTitle>
                <CardDescription>
                  Select platforms to post to
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <div
                      key={platform.id}
                      className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedPlatforms.includes(platform.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handlePlatformToggle(platform.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${platform.color} text-white text-sm`}>
                          {platform.icon}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{platform.name}</p>
                          <p className="text-xs text-gray-500">{platform.characterLimit} chars</p>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded border-2 ${
                        selectedPlatforms.includes(platform.id)
                          ? 'border-blue-500 bg-blue-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedPlatforms.includes(platform.id) && (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Scheduling */}
            <Card>
              <CardHeader>
                <CardTitle>Scheduling</CardTitle>
                <CardDescription>
                  When should this post be published?
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Schedule for
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min={new Date().toISOString().slice(0, 16)}
                    />
                  </div>
                  
                  <Button variant="outline" className="w-full">
                    <Clock className="mr-2 h-4 w-4" />
                    Schedule for Later
                  </Button>
                  
                  <Button variant="outline" className="w-full">
                    <Calendar className="mr-2 h-4 w-4" />
                    Add to Calendar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!content || selectedPlatforms.length === 0 || isSaving}
                  loading={isSaving}
                >
                  <Send className="mr-2 h-4 w-4" />
                  {scheduledFor ? 'Schedule Post' : 'Publish Now'}
                </Button>
                
                <Button variant="outline" className="w-full" type="button">
                  Save as Draft
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}