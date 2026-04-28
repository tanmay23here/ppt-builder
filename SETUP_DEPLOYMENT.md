# AI Powered Presentation Builder - SETUP & DEPLOYMENT GUIDE

## Prerequisites

Before setting up the project, ensure you have:

- **Node.js:** v18.0.0 or higher
- **npm:** v9.0.0 or higher (or Bun 1.0+)
- **Git:** Latest version
- **MongoDB Atlas Account:** For database
- **Clerk Account:** For authentication
- **Google Cloud Account:** For Generative AI API
- **Stripe Account:** For payments (optional)

---

## Local Development Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/ppt-builder.git
cd ppt-builder
```

### Step 2: Install Dependencies

```bash
# Using npm
npm install

# Using Bun (faster)
bun install
```

### Step 3: Create Environment File

Copy the example environment file:

```bash
cp .env.example .env.local
```

### Step 4: Configure Environment Variables

Create `.env.local` with the following variables:

```env
# ==========================================
# DATABASE CONFIGURATION
# ==========================================
DATABASE_URL="mongodb+srv://username:password@cluster0.mongodb.net/preslider?retryWrites=true&w=majority"

# ==========================================
# CLERK AUTHENTICATION
# ==========================================
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_......
CLERK_SECRET_KEY=sk_test_......
CLERK_SIGN_IN_URL=/sign-in
CLERK_SIGN_UP_URL=/sign-up
CLERK_AFTER_SIGN_IN_URL=/
CLERK_AFTER_SIGN_UP_URL=/

# ==========================================
# GOOGLE GENERATIVE AI
# ==========================================
NEXT_PUBLIC_GOOGLE_API_KEY=AIzaSyD......

# ==========================================
# STRIPE PAYMENT
# ==========================================
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_......
STRIPE_SECRET_KEY=sk_test_......
STRIPE_WEBHOOK_SECRET=whsec_test_......

# ==========================================
# LEMONSQUEEZY PAYMENT
# ==========================================
LEMONSQUEEZY_API_KEY=......
LEMONSQUEEZY_WEBHOOK_SECRET=......

# ==========================================
# APP CONFIGURATION
# ==========================================
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### Step 5: Setup MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new account or login
3. Create a new cluster (free tier)
4. Create a database user
5. Get connection string and add to `DATABASE_URL`

### Step 6: Setup Clerk Authentication

1. Go to [Clerk](https://clerk.com/)
2. Create application
3. Configure OAuth providers (Google, GitHub)
4. Copy API keys to `.env.local`

### Step 7: Setup Google Generative AI

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create API key
3. Add to `NEXT_PUBLIC_GOOGLE_API_KEY`

### Step 8: Initialize Prisma

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Open Prisma Studio to view data
npx prisma studio
```

### Step 9: Start Development Server

```bash
npm run dev
# or
bun run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

---

## Environment Variables Explanation

### Database
- `DATABASE_URL`: MongoDB connection string with authentication

### Authentication (Clerk)
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Public key for client-side authentication
- `CLERK_SECRET_KEY`: Secret key for server-side operations
- `CLERK_SIGN_IN_URL`: URL to sign-in page
- `CLERK_SIGN_UP_URL`: URL to sign-up page
- `CLERK_AFTER_SIGN_*_URL`: Redirect after authentication

### AI
- `NEXT_PUBLIC_GOOGLE_API_KEY`: Google AI API key for content generation

### Payments
- Stripe keys for Stripe payment processing
- LemonSqueezy keys for product sales

### Application
- `NEXT_PUBLIC_APP_URL`: Base URL of application
- `NODE_ENV`: Environment (development, production)

---

## Build & Production Setup

### Step 1: Build the Application

```bash
npm run build
# or
bun run build
```

### Step 2: Start Production Server

```bash
npm start
# or
bun start
```

### Step 3: Environment Setup for Production

Update `.env.local` with production values:

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
DATABASE_URL=mongodb+srv://prod_user:prod_password@prod-cluster.mongodb.net/preslider
# ... other production credentials
```

---

## Docker Setup (Optional)

### Dockerfile

```dockerfile
FROM node:18-alpine AS base

WORKDIR /app

# Install dependencies
FROM base AS deps
COPY package.json bun.lockb ./
RUN npm ci

# Build application
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production server
FROM base AS runner
ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
      CLERK_SECRET_KEY: ${CLERK_SECRET_KEY}
      NEXT_PUBLIC_GOOGLE_API_KEY: ${NEXT_PUBLIC_GOOGLE_API_KEY}
    depends_on:
      - mongodb

  mongodb:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: root
      MONGO_INITDB_ROOT_PASSWORD: password

volumes:
  mongodb_data:
```

### Build and Run with Docker

```bash
# Build image
docker build -t ppt-builder .

# Run container
docker run -p 3000:3000 --env-file .env.local ppt-builder

# Or use Docker Compose
docker-compose up
```

---

## Deployment to Vercel

### Step 1: Connect Repository

1. Visit [Vercel](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the project root directory

### Step 2: Configure Environment Variables

In Vercel dashboard:
1. Go to Project Settings → Environment Variables
2. Add all variables from `.env.local`
3. Select which environments (Production, Preview, Development)

### Step 3: Configure Build Settings

```
Framework: Next.js
Build Command: npm run build
Output Directory: .next
Install Command: npm ci
```

### Step 4: Deploy

```bash
# Deploy via CLI
npm install -g vercel
vercel

# Or push to GitHub and auto-deploy
git push origin main
```

---

## Deployment to AWS

### Option 1: AWS Amplify

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize project
amplify init

# Configure hosting
amplify add hosting

# Deploy
amplify publish
```

### Option 2: AWS EC2 + RDS

1. Create EC2 instance (Ubuntu 22.04)
2. Install Node.js and npm
3. Create RDS MongoDB instance
4. Deploy application using PM2 process manager
5. Configure Nginx as reverse proxy

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start "npm start" --name "ppt-builder"

# Setup auto-restart
pm2 startup
pm2 save
```

---

## Database Migrations

### Create New Migration

```bash
# Create migration
npx prisma migrate dev --name add_new_field

# Or for production
npx prisma migrate deploy
```

### Rollback Migration

```bash
# Resolve migration issues
npx prisma migrate resolve --rolled-back "migration_name"
```

### View Migrations

```bash
# List all migrations
npx prisma migrate history

# Check migration status
npx prisma migrate status
```

---

## Monitoring & Logging

### Setup Error Tracking (Sentry)

```typescript
// lib/sentry.ts
import * as Sentry from "@sentry/nextjs";

export function init() {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 1.0,
  });
}
```

### Application Logging

```typescript
// lib/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
  },
  error: (message: string, error?: Error) => {
    console.error(`[ERROR] ${message}`, error);
    Sentry.captureException(error);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data);
  },
};
```

---

## Performance Optimization

### Enable Compression

Updated in `next.config.ts`:
```typescript
{
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 604800,
  }
}
```

### Database Indexing

```prisma
model Project {
  id     String @id @default(auto()) @map("_id") @db.ObjectId
  userId String @db.ObjectId
  
  @@index([userId])
  @@index([createdAt])
}
```

### CDN Configuration

```bash
# CloudFlare
# 1. Add domain
# 2. Update nameservers
# 3. Configure caching rules
# 4. Enable compression
```

---

## Security Checklist

### Before Production

- [ ] All environment variables using production values
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] API keys rotated
- [ ] Database backup enabled
- [ ] Error logging enabled (Sentry)
- [ ] Security headers configured
- [ ] CSRF protection enabled

### Security Headers

```typescript
// next.config.ts
{
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
}
```

---

## Backup & Disaster Recovery

### Database Backup

```bash
# Manual MongoDB backup
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/preslider" --out ./backup

# Automatic backups (MongoDB Atlas)
# 1. Go to Atlas Dashboard
# 2. Configure Backup Cloud Provider
# 3. Set backup frequency
```

### Disaster Recovery Plan

```
1. Regular backups: Daily
2. Backup retention: 30 days
3. Recovery point objective (RPO): 1 hour
4. Recovery time objective (RTO): 1 hour
5. Test recovery monthly
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Error

```bash
# Check connection string
# Verify IP is whitelisted in MongoDB Atlas
# Test connection
mongosh "mongodb+srv://user:pass@cluster.mongodb.net/database"
```

#### 2. Build Fails

```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

#### 3. Prisma Client Issues

```bash
# Regenerate Prisma Client
npx prisma generate
```

#### 4. Authentication Not Working

```bash
# Verify Clerk keys in .env.local
# Check Clerk dashboard for OAuth configuration
# Verify redirect URLs are correct
```

#### 5. AI API Errors

```bash
# Check API key is valid
# Verify API is enabled in Google Cloud Console
# Check request quota limits
```

---

## Health Check

### API Health Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    // Check database
    await prisma.user.findFirst();
    
    return Response.json({ 
      status: 'ok',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json(
      { status: 'error', message: error.message },
      { status: 500 }
    );
  }
}
```

### Monitoring

```bash
# Check endpoint regularly
curl https://yourdomain.com/api/health
```

---

## Scaling Considerations

### Horizontal Scaling

```
1. Load Balancer (Vercel auto-handles)
2. Database Replication (MongoDB Atlas)
3. Read Replicas for reporting
4. Caching Layer (Redis/Memcached)
```

### Vertical Scaling

```
1. Increase server resources
2. Upgrade MongoDB tier
3. Increase connection pool
4. Optimize queries
```

---

## Support & Resources

- **Documentation:** [docs/](./docs/)
- **Issues:** [GitHub Issues](https://github.com/yourusername/ppt-builder/issues)
- **API Docs:** [API Documentation](./API_DOCUMENTATION.md)
- **Architecture:** [Architecture Guide](./ARCHITECTURE.md)

---

**Last Updated:** April 2026  
**Version:** 1.0.0

