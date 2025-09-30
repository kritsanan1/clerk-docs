# Social Media Management SaaS Platform

A comprehensive full-stack social media management platform built with Next.js, TypeScript, Clerk authentication, Stripe payments, and Supabase database.

## Features

- 🔐 **Authentication**: Secure user authentication with Clerk
- 💳 **Payments**: Subscription management with Stripe
- 📱 **Multi-Platform**: Support for Twitter, Facebook, Instagram, LinkedIn, TikTok, and YouTube
- 📅 **Scheduling**: Advanced post scheduling with timezone support
- 📊 **Analytics**: Performance tracking and insights
- 👥 **Team Collaboration**: Multi-user support with role-based access
- 🔒 **Security**: Row-level security, webhook verification, and secure API endpoints
- 🎨 **Modern UI**: Beautiful, responsive interface with dark mode

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Authentication**: Clerk
- **Payments**: Stripe
- **Database**: Supabase (PostgreSQL)
- **Social Media API**: Postforme.dev
- **UI Components**: Radix UI, Lucide React
- **Validation**: Zod
- **Styling**: Tailwind CSS with custom design system

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Clerk account and API keys
- Stripe account and API keys
- Supabase project
- Postforme.dev API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-saas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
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

   # Supabase Database
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

   # Postforme.dev Social Media API
   POSTFORME_API_KEY=your_postforme_api_key_here
   POSTFORME_BASE_URL=https://api.postforme.dev

   # Application Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret_here
   NEXTAUTH_URL=http://localhost:3000

   # Webhook URLs
   CLERK_WEBHOOK_SECRET=whsec_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

4. **Set up the database**
   ```bash
   # Run the SQL schema in your Supabase project
   # Copy the contents of supabase/schema.sql and execute in Supabase SQL editor
   ```

5. **Configure webhooks**
   
   **Clerk Webhook** (https://dashboard.clerk.com):
   - Endpoint: `https://your-domain.com/api/webhooks/clerk`
   - Events: `user.created`, `user.updated`, `user.deleted`
   
   **Stripe Webhook** (https://dashboard.stripe.com):
   - Endpoint: `https://your-domain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.*`, `invoice.payment_*`

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── checkout/      # Stripe checkout
│   │   ├── customer-portal/ # Stripe customer portal
│   │   ├── subscription/  # Subscription management
│   │   └── webhooks/      # Webhook handlers
│   ├── dashboard/         # Dashboard pages
│   ├── sign-in/          # Authentication pages
│   ├── sign-up/
│   └── pricing/          # Pricing page
├── components/            # Reusable UI components
│   └── ui/               # Base UI components
├── contexts/             # React contexts
├── lib/                  # Utility libraries
│   ├── supabase.ts      # Database client
│   ├── stripe.ts        # Stripe client
│   ├── postforme.ts     # Social media API client
│   ├── validations.ts   # Zod schemas
│   └── utils.ts         # Utility functions
└── types/               # TypeScript type definitions
    ├── database.ts      # Database types
    └── api.ts          # API types
```

## Database Schema

The application uses the following main tables:

- **user_profiles**: User account information
- **subscription_tiers**: Available subscription plans
- **user_subscriptions**: User subscription status
- **social_accounts**: Connected social media accounts
- **scheduled_posts**: Posts to be published
- **webhook_events**: Audit trail for webhook events

## API Endpoints

### Authentication
- `POST /api/webhooks/clerk` - Clerk webhook handler

### Payments
- `POST /api/checkout` - Create Stripe checkout session
- `POST /api/customer-portal` - Create Stripe customer portal session
- `POST /api/webhooks/stripe` - Stripe webhook handler

### Subscription
- `GET /api/subscription/status` - Get user subscription status

## Features by Subscription Tier

### Free Tier
- 10 posts per month
- 1 social account
- Basic scheduling
- Email support

### Pro Tier ($29/month)
- 100 posts per month
- 5 social accounts
- Advanced scheduling
- Analytics & insights
- Priority support
- Team collaboration (3 members)

### Enterprise Tier ($99/month)
- Unlimited posts
- Unlimited social accounts
- Advanced analytics
- White-label options
- Dedicated support
- Unlimited team members
- Custom integrations
- API access

## Security Features

- **Row Level Security (RLS)**: Database-level access control
- **Webhook Verification**: Secure webhook signature verification
- **CSRF Protection**: Cross-site request forgery protection
- **Rate Limiting**: API endpoint rate limiting
- **Input Validation**: Comprehensive input validation with Zod
- **Secure Headers**: Security headers configuration

## Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Set environment variables** in Vercel dashboard
3. **Deploy** - Vercel will automatically build and deploy

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

### Code Style

- **TypeScript**: Strict type checking enabled
- **ESLint**: Configured with Next.js recommended rules
- **Prettier**: Code formatting
- **Conventional Commits**: Commit message format

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@socialmanager.com or join our Discord community.

## Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] AI-powered content suggestions
- [ ] Bulk post management
- [ ] Custom post templates
- [ ] Integration marketplace
- [ ] White-label solutions
- [ ] Advanced team permissions
- [ ] Content calendar view
- [ ] Hashtag research tools