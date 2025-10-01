# SocialFlow - Social Media Management SaaS Platform

A comprehensive full-stack social media management platform built with Next.js, TypeScript, Clerk authentication, Stripe payments, and Postforme.dev API integration.

## 🚀 Features

- **Multi-Platform Social Media Management**: Connect and manage accounts across Twitter, Facebook, Instagram, LinkedIn, YouTube, and TikTok
- **Smart Post Scheduling**: Schedule posts with optimal timing recommendations
- **Content Calendar**: Visual calendar view for content planning
- **Analytics & Insights**: Track performance with detailed engagement metrics
- **Team Collaboration**: Work together with team members on content approval
- **Subscription Management**: Flexible pricing tiers with Stripe integration
- **Real-time Notifications**: Stay updated with post status and engagement

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Authentication**: Clerk
- **Payments**: Stripe
- **Database**: Bolt Database
- **Social Media API**: Postforme.dev
- **UI Components**: Radix UI, Lucide Icons
- **State Management**: React Query
- **Form Handling**: React Hook Form with Zod validation

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Clerk account for authentication
- Stripe account for payments
- Bolt Database account
- Postforme.dev API access

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd social-media-saas
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env.local
```

Update `.env.local` with your actual credentials:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Stripe Payment Processing
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Database (Bolt)
DATABASE_URL=bolt://username:password@host:port/database

# Postforme.dev API
POSTFORME_API_KEY=your_postforme_api_key
POSTFORME_BASE_URL=https://api.postforme.dev

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Database Setup

Initialize the database schema:

```bash
npm run db:init
```

### 5. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   ├── sign-in/          # Authentication pages
│   └── sign-up/
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   └── dashboard/        # Dashboard-specific components
├── lib/                  # Utility libraries
│   ├── auth.ts          # Authentication helpers
│   ├── database.ts      # Database operations
│   ├── stripe.ts        # Stripe integration
│   ├── postforme.ts     # Postforme.dev API client
│   └── utils.ts         # General utilities
├── types/               # TypeScript type definitions
└── hooks/               # Custom React hooks
```

## 🔧 Configuration

### Clerk Authentication

1. Create a Clerk account at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy your publishable key and secret key
4. Set up OAuth providers (Google, GitHub, etc.)
5. Configure webhooks for user sync

### Stripe Payments

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the dashboard
3. Set up webhook endpoints:
   - `https://yourdomain.com/api/webhooks/stripe`
4. Create products and prices for subscription tiers

### Postforme.dev Integration

1. Sign up for Postforme.dev API access
2. Get your API key
3. Configure OAuth applications for each social platform
4. Set up webhook endpoints for post status updates

## 📊 Database Schema

The application uses the following main tables:

- `users` - User profiles linked to Clerk
- `subscription_tiers` - Available subscription plans
- `user_subscriptions` - Active user subscriptions
- `social_accounts` - Connected social media accounts
- `scheduled_posts` - Posts to be published
- `webhook_events` - Audit trail of webhook events
- `usage_stats` - User usage tracking
- `analytics` - Performance metrics

## 🔌 API Endpoints

### Authentication
- `POST /api/webhooks/clerk` - Clerk user sync webhook

### Stripe
- `POST /api/stripe/checkout` - Create checkout session
- `POST /api/stripe/portal` - Create customer portal session
- `POST /api/webhooks/stripe` - Stripe webhook handler

### Social Media
- `POST /api/social/connect` - Connect social account
- `GET /api/social/accounts` - Get connected accounts
- `DELETE /api/social/disconnect` - Disconnect account

### Posts
- `POST /api/posts` - Create new post
- `GET /api/posts` - Get user posts
- `GET /api/posts/stats` - Get post statistics

### Subscription
- `GET /api/subscription/status` - Get subscription status

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Docker

```bash
# Build the image
docker build -t social-media-saas .

# Run the container
docker run -p 3000:3000 social-media-saas
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run type checking
npm run type-check

# Run linting
npm run lint
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@socialflow.com or join our Slack channel.

## 🗺️ Roadmap

- [ ] Advanced analytics dashboard
- [ ] Team collaboration features
- [ ] Content templates
- [ ] AI-powered content suggestions
- [ ] Mobile app
- [ ] White-label solutions
- [ ] Advanced scheduling algorithms
- [ ] Social listening features

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Clerk](https://clerk.com/) for authentication
- [Stripe](https://stripe.com/) for payments
- [Postforme.dev](https://postforme.dev/) for social media API
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Radix UI](https://www.radix-ui.com/) for accessible components