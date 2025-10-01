import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SUBSCRIPTION_TIERS } from '@/lib/constants'
import { 
  CreditCard, 
  Calendar, 
  Download,
  ExternalLink,
  Check,
  AlertCircle
} from 'lucide-react'

// Mock data - in real app, this would come from API
const mockSubscription = {
  id: 'sub_123',
  status: 'active',
  currentPeriodEnd: '2024-02-15T00:00:00Z',
  cancelAtPeriodEnd: false,
  plan: {
    name: 'Pro',
    priceMonthly: 2900, // $29.00
    limits: SUBSCRIPTION_TIERS.PRO.limits,
  },
}

const mockInvoices = [
  {
    id: 'inv_123',
    date: '2024-01-15T00:00:00Z',
    amount: 2900,
    status: 'paid',
    downloadUrl: '#',
  },
  {
    id: 'inv_122',
    date: '2023-12-15T00:00:00Z',
    amount: 2900,
    status: 'paid',
    downloadUrl: '#',
  },
  {
    id: 'inv_121',
    date: '2023-11-15T00:00:00Z',
    amount: 2900,
    status: 'paid',
    downloadUrl: '#',
  },
]

export default function BillingPage() {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'past_due':
        return 'bg-red-100 text-red-800'
      case 'canceled':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="text-gray-600 mt-2">
          Manage your subscription and billing information
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>
            Your active subscription details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {mockSubscription.plan.name} Plan
                </h3>
                <p className="text-gray-600">
                  {formatCurrency(mockSubscription.plan.priceMonthly)}/month
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <Badge className={getStatusColor(mockSubscription.status)}>
                    {mockSubscription.status.charAt(0).toUpperCase() + mockSubscription.status.slice(1)}
                  </Badge>
                  {mockSubscription.cancelAtPeriodEnd && (
                    <Badge variant="secondary">
                      Cancels at period end
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-gray-500">Next billing date</p>
              <p className="font-medium">{formatDate(mockSubscription.currentPeriodEnd)}</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-900">Plan Features</h4>
              <Button variant="outline" size="sm">
                <ExternalLink className="mr-2 h-4 w-4" />
                Manage Subscription
              </Button>
            </div>
            
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Unlimited social accounts
                  </span>
                </div>
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Unlimited posts
                  </span>
                </div>
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Advanced analytics
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Content calendar
                  </span>
                </div>
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Auto-posting
                  </span>
                </div>
                <div className="flex items-center">
                  <Check className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    Priority support
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Usage This Month</CardTitle>
          <CardDescription>
            Track your usage against plan limits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Posts Published</span>
                <span className="text-sm text-gray-500">45 / Unlimited</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '15%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Social Accounts</span>
                <span className="text-sm text-gray-500">4 / Unlimited</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full" style={{ width: '10%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Scheduled Posts</span>
                <span className="text-sm text-gray-500">23 / Unlimited</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '8%' }}></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
          <CardDescription>
            Your recent invoices and payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockInvoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      Invoice #{invoice.id}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatDate(invoice.date)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      {formatCurrency(invoice.amount)}
                    </p>
                    <Badge variant="secondary">
                      {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                    </Badge>
                  </div>
                  
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>
            Manage your payment information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  Visa ending in 4242
                </p>
                <p className="text-sm text-gray-500">
                  Expires 12/25
                </p>
              </div>
            </div>
            
            <Button variant="outline" size="sm">
              Update
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Important Notice */}
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Important Billing Information
              </h3>
              <p className="mt-1 text-sm text-yellow-700">
                Your subscription will automatically renew on {formatDate(mockSubscription.currentPeriodEnd)}. 
                You can cancel or change your plan at any time in the customer portal.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}