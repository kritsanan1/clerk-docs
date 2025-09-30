'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Calendar, Clock, Save, Send, Eye } from 'lucide-react';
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
  },
  {
    id: '2',
    platform: 'instagram',
    username: '@johndoe_insta',
    displayName: 'John Doe',
    avatarUrl: 'https://via.placeholder.com/40',
    isActive: true,
  },
  {
    id: '3',
    platform: 'linkedin',
    username: 'john-doe',
    displayName: 'John Doe',
    avatarUrl: 'https://via.placeholder.com/40',
    isActive: true,
  },
];

const platformConfig = {
  twitter: { name: 'Twitter', icon: '🐦', color: 'bg-blue-500', limit: 280 },
  instagram: { name: 'Instagram', icon: '📷', color: 'bg-pink-500', limit: 2200 },
  linkedin: { name: 'LinkedIn', icon: '💼', color: 'bg-blue-600', limit: 3000 },
  facebook: { name: 'Facebook', icon: '📘', color: 'bg-blue-700', limit: 63206 },
  tiktok: { name: 'TikTok', icon: '🎵', color: 'bg-black', limit: 2200 },
  youtube: { name: 'YouTube', icon: '📺', color: 'bg-red-600', limit: 5000 },
};

export default function CreatePostPage() {
  const [content, setContent] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [scheduledFor, setScheduledFor] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [isDraft, setIsDraft] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const handlePlatformToggle = (platform: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platform) 
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const getMaxLength = () => {
    if (selectedPlatforms.length === 0) return 5000;
    return Math.min(...selectedPlatforms.map(p => platformConfig[p as keyof typeof platformConfig]?.limit || 5000));
  };

  const getCharacterCount = () => {
    const maxLength = getMaxLength();
    const currentLength = content.length;
    const percentage = (currentLength / maxLength) * 100;
    
    return {
      current: currentLength,
      max: maxLength,
      percentage,
      isOverLimit: currentLength > maxLength,
    };
  };

  const handleSave = async () => {
    // Implement save logic
    console.log('Saving post:', {
      content,
      selectedPlatforms,
      scheduledFor,
      timezone,
      isDraft: true,
    });
  };

  const handleSchedule = async () => {
    // Implement schedule logic
    console.log('Scheduling post:', {
      content,
      selectedPlatforms,
      scheduledFor,
      timezone,
      isDraft: false,
    });
  };

  const characterCount = getCharacterCount();

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/posts" className="text-2xl font-bold text-white">
                SocialManager
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/posts">
                <Button variant="ghost" className="text-slate-300 hover:text-white">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Posts
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Post Composer */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-white">Create New Post</CardTitle>
                    <CardDescription className="text-slate-400">
                      Write your content and select platforms
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPreviewMode(!isPreviewMode)}
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      {isPreviewMode ? 'Edit' : 'Preview'}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Content Editor */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">
                    Content
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's on your mind?"
                    className="w-full h-32 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    maxLength={getMaxLength()}
                  />
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-slate-400">
                      {characterCount.current} / {characterCount.max} characters
                    </div>
                    <div className={`text-sm ${
                      characterCount.isOverLimit ? 'text-red-400' : 
                      characterCount.percentage > 80 ? 'text-yellow-400' : 'text-slate-400'
                    }`}>
                      {characterCount.percentage.toFixed(0)}% used
                    </div>
                  </div>
                  {characterCount.isOverLimit && (
                    <div className="text-sm text-red-400">
                      Content exceeds character limit for selected platforms
                    </div>
                  )}
                </div>

                {/* Platform Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-300">
                    Select Platforms
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {connectedAccounts.map((account) => {
                      const config = platformConfig[account.platform as keyof typeof platformConfig];
                      const isSelected = selectedPlatforms.includes(account.platform);
                      const isOverLimit = content.length > (config?.limit || 5000);
                      
                      return (
                        <div
                          key={account.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            isSelected 
                              ? 'border-blue-500 bg-blue-500/10' 
                              : 'border-slate-600 bg-slate-700/50 hover:bg-slate-700'
                          } ${isOverLimit ? 'opacity-50' : ''}`}
                          onClick={() => !isOverLimit && handlePlatformToggle(account.platform)}
                        >
                          <div className="flex items-center space-x-3">
                            <Checkbox
                              checked={isSelected}
                              onChange={() => !isOverLimit && handlePlatformToggle(account.platform)}
                              disabled={isOverLimit}
                            />
                            <div className={`p-1 rounded ${config?.color}`}>
                              <span className="text-white text-sm">{config?.icon}</span>
                            </div>
                            <div className="flex-1">
                              <div className="text-white text-sm font-medium">
                                {config?.name}
                              </div>
                              <div className="text-slate-400 text-xs">
                                {account.username}
                              </div>
                            </div>
                          </div>
                          {isOverLimit && (
                            <div className="text-xs text-red-400 mt-1">
                              Content too long ({content.length}/{config?.limit})
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Scheduling */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-slate-300">
                    Schedule
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-slate-400">Date & Time</label>
                      <input
                        type="datetime-local"
                        value={scheduledFor}
                        onChange={(e) => setScheduledFor(e.target.value)}
                        className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-slate-400">Timezone</label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                        <option value="Europe/London">London</option>
                        <option value="Europe/Paris">Paris</option>
                        <option value="Asia/Tokyo">Tokyo</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center pt-4 border-t border-slate-700">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="draft"
                      checked={isDraft}
                      onCheckedChange={(checked) => setIsDraft(checked as boolean)}
                    />
                    <label htmlFor="draft" className="text-sm text-slate-300">
                      Save as draft
                    </label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      onClick={handleSave}
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Draft
                    </Button>
                    <Button
                      onClick={handleSchedule}
                      disabled={!content || selectedPlatforms.length === 0 || characterCount.isOverLimit}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Schedule Post
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preview Sidebar */}
          <div className="space-y-6">
            {/* Post Preview */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Preview</CardTitle>
                <CardDescription className="text-slate-400">
                  How your post will appear
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedPlatforms.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-slate-400 mb-2">No platforms selected</div>
                    <div className="text-slate-500 text-sm">Select platforms to see preview</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedPlatforms.map((platform) => {
                      const config = platformConfig[platform as keyof typeof platformConfig];
                      return (
                        <div key={platform} className="border border-slate-600 rounded-lg p-4">
                          <div className="flex items-center space-x-2 mb-3">
                            <div className={`p-1 rounded ${config?.color}`}>
                              <span className="text-white text-sm">{config?.icon}</span>
                            </div>
                            <span className="text-white text-sm font-medium">{config?.name}</span>
                          </div>
                          <div className="text-slate-300 text-sm">
                            {content || 'Your content will appear here...'}
                          </div>
                          <div className="text-slate-500 text-xs mt-2">
                            {content.length} / {config?.limit} characters
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Scheduling Info */}
            {scheduledFor && (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Schedule Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-300 text-sm">
                        {new Date(scheduledFor).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-300 text-sm">
                        {new Date(scheduledFor).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-slate-400 text-xs">
                      Timezone: {timezone}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tips */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-slate-300">
                  <div>• Use hashtags to increase reach</div>
                  <div>• Post at optimal times for your audience</div>
                  <div>• Keep content engaging and relevant</div>
                  <div>• Use emojis to add personality</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}