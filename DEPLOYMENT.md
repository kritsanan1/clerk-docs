# Deployment Guide

This guide covers deploying the SocialFlow social media management platform to various hosting providers.

## 🚀 Quick Deploy to Vercel (Recommended)

### Prerequisites
- GitHub repository with the SocialFlow code
- Vercel account
- All required service accounts (Clerk, Stripe, Bolt Database, Postforme.dev)

### Steps

1. **Connect Repository to Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Login to Vercel
   vercel login
   
   # Deploy
   vercel --prod
   ```

2. **Set Environment Variables**
   In your Vercel dashboard, add the following environment variables:
   
   ```env
   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
   CLERK_SECRET_KEY=sk_live_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

   # Stripe Payment Processing
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...

   # Database (Bolt)
   DATABASE_URL=bolt://username:password@host:port/database

   # Postforme.dev API
   POSTFORME_API_KEY=your_postforme_api_key
   POSTFORME_BASE_URL=https://api.postforme.dev

   # Application
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```

3. **Configure Webhooks**
   - **Clerk**: Set webhook URL to `https://your-domain.com/api/webhooks/clerk`
   - **Stripe**: Set webhook URL to `https://your-domain.com/api/webhooks/stripe`

## 🐳 Docker Deployment

### Build Docker Image

```dockerfile
# Dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS builder
WORKDIR /app
COPY . .
COPY --from=deps /app/node_modules ./node_modules
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### Deploy with Docker

```bash
# Build image
docker build -t socialflow .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e CLERK_SECRET_KEY="your-clerk-key" \
  -e STRIPE_SECRET_KEY="your-stripe-key" \
  socialflow
```

## ☁️ AWS Deployment

### Using AWS Amplify

1. **Connect Repository**
   - Go to AWS Amplify Console
   - Connect your GitHub repository
   - Select the main branch

2. **Build Settings**
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
         - .next/cache/**/*
   ```

3. **Environment Variables**
   Set all required environment variables in Amplify console

### Using AWS ECS

1. **Create Task Definition**
   ```json
   {
     "family": "socialflow",
     "networkMode": "awsvpc",
     "requiresCompatibilities": ["FARGATE"],
     "cpu": "256",
     "memory": "512",
     "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
     "containerDefinitions": [
       {
         "name": "socialflow",
         "image": "your-account.dkr.ecr.region.amazonaws.com/socialflow:latest",
         "portMappings": [
           {
             "containerPort": 3000,
             "protocol": "tcp"
           }
         ],
         "environment": [
           {
             "name": "NODE_ENV",
             "value": "production"
           }
         ],
         "secrets": [
           {
             "name": "DATABASE_URL",
             "valueFrom": "arn:aws:secretsmanager:region:account:secret:socialflow/database"
           }
         ]
       }
     ]
   }
   ```

## 🚀 Google Cloud Platform

### Using Cloud Run

1. **Build and Push Image**
   ```bash
   # Build image
   docker build -t gcr.io/PROJECT_ID/socialflow .
   
   # Push to registry
   docker push gcr.io/PROJECT_ID/socialflow
   ```

2. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy socialflow \
     --image gcr.io/PROJECT_ID/socialflow \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars="NODE_ENV=production"
   ```

## 🔧 Pre-Deployment Checklist

### Environment Setup
- [ ] All environment variables configured
- [ ] Database connection tested
- [ ] Clerk authentication configured
- [ ] Stripe payments set up
- [ ] Postforme.dev API access configured
- [ ] Webhook URLs updated for production

### Security
- [ ] Production API keys in use
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured

### Performance
- [ ] Image optimization enabled
- [ ] CDN configured
- [ ] Database indexes created
- [ ] Caching strategy implemented

### Monitoring
- [ ] Error tracking (Sentry, etc.)
- [ ] Analytics configured
- [ ] Health check endpoints
- [ ] Log aggregation set up

## 📊 Post-Deployment

### Database Setup
```bash
# Run database migrations
npm run db:migrate

# Seed initial data
npm run db:seed
```

### Health Checks
```bash
# Check application health
curl https://your-domain.com/api/health

# Check database connection
curl https://your-domain.com/api/health/db

# Check external services
curl https://your-domain.com/api/health/services
```

### Monitoring Setup
1. Set up application monitoring (New Relic, DataDog, etc.)
2. Configure uptime monitoring (UptimeRobot, Pingdom)
3. Set up log aggregation (ELK stack, Splunk)
4. Configure alerting for critical issues

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Build application
        run: npm run build
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

## 🆘 Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Check for TypeScript errors

2. **Runtime Errors**
   - Verify environment variables are set
   - Check database connectivity
   - Review application logs

3. **Webhook Issues**
   - Verify webhook URLs are correct
   - Check webhook signature validation
   - Review webhook payload logs

### Support
For deployment issues, please check:
1. Application logs
2. Database connection status
3. External service status
4. Environment variable configuration

Contact support at support@socialflow.com for additional help.