# Deployment Guide - XAUUSD Macro Engine

## Local Development

### Quick Start
```bash
# 1. Install dependencies
pnpm install

# 2. Initialize database
npx ts-node scripts/init-db.ts

# 3. Seed historical data
npx ts-node scripts/seed-xauusd.ts

# 4. Set environment variables
# Create .env.local with:
GROQ_API_KEY=your-api-key

# 5. Start dev server
pnpm dev
```

Visit `http://localhost:3000`

## Production Deployment

### Option 1: Deploy to Vercel (Recommended)

**Why Vercel?**
- Zero-config Next.js deployment
- Serverless functions for APIs
- Edge Network for global performance
- Integrated GitHub CI/CD

**Steps:**

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "XAUUSD Macro Engine v1.0"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com/new
   - Select your GitHub repository
   - Select "Next.js" framework
   - Click "Deploy"

3. **Set Environment Variables**
   - In Vercel Dashboard → Settings → Environment Variables
   - Add: `GROQ_API_KEY=your-groq-api-key`
   - Redeploy

4. **Database Persistence**
   - **Problem**: SQLite stored locally doesn't persist across deployments
   - **Solution**: Migrate to PostgreSQL (Neon, Supabase)
   
   **Option A: Use Vercel Postgres (Recommended)**
   ```bash
   pnpm install @vercel/postgres
   ```
   Update `lib/db.ts` to use PostgreSQL instead of SQLite.

   **Option B: Use Neon**
   - Create account at https://console.neon.tech
   - Get connection string
   - Update `lib/db.ts` with Neon connection
   - Set `DATABASE_URL` environment variable

### Option 2: Self-Hosted (Docker)

**Dockerfile**
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

**Deploy to AWS EC2, DigitalOcean, etc:**
```bash
docker build -t xauusd-engine .
docker run -p 3000:3000 -e GROQ_API_KEY=xxx xauusd-engine
```

### Option 3: Railway, Render, or Fly.io

These platforms offer one-click Next.js deployments with managed databases.

## Database Migration Guide

### From SQLite to PostgreSQL (Neon)

1. **Install Neon CLI and create database**
   ```bash
   npm install -g neon
   neon init
   ```

2. **Get connection string** from Neon dashboard
   ```
   postgresql://[user]:[password]@[host]/[database]
   ```

3. **Update `lib/db.ts`**
   ```typescript
   import { Pool } from 'pg';
   
   const pool = new Pool({
     connectionString: process.env.DATABASE_URL
   });
   
   export function getDB() {
     return pool;
   }
   ```

4. **Update schema scripts** to use PostgreSQL syntax
   ```bash
   # Create tables in PostgreSQL
   npx psql -f scripts/init-db.sql
   ```

5. **Migrate data** from SQLite dump to PostgreSQL

6. **Set `DATABASE_URL`** environment variable in Vercel

## Continuous Integration/Deployment

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Install pnpm
        uses: pnpm/action-setup@v2
      
      - name: Use Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build
        run: pnpm build
      
      - name: Deploy to Vercel
        uses: vercel/action@main
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Database Migrations

For production schema changes:

1. Create migration file: `scripts/migrations/001-add-user-table.sql`
2. Test locally: `psql -f scripts/migrations/001-add-user-table.sql`
3. Deploy: Use Vercel's edge functions or GitHub Actions hooks

## Scaling Considerations

### Current Architecture
- Single Node.js process
- SQLite (local) or PostgreSQL (cloud)
- Synchronous API responses
- No caching layer

### For Production Scale (>1000 req/s)

1. **Add Redis Cache**
   ```bash
   pnpm install redis
   ```
   Cache macro data and forecast results with TTL.

2. **Implement API Rate Limiting**
   ```typescript
   import { Ratelimit } from '@upstash/ratelimit';
   ```

3. **Use PostgreSQL Connection Pooling**
   - Neon auto-scales
   - Or use PgBouncer for self-hosted

4. **Add Content Delivery Network (CDN)**
   - Vercel Edge Network (built-in)
   - Or add Cloudflare

5. **Async Job Queue for Heavy Tasks**
   ```bash
   pnpm install bullmq
   ```
   - Calculate features in background jobs
   - Generate LLM narratives asynchronously

## Monitoring & Observability

### Vercel Analytics
- Automatically enabled
- View performance metrics in dashboard

### Custom Logging

```typescript
// app/api/forecast/route.ts
import { Logger } from '@/lib/logger';

const logger = new Logger('forecast-api');

export async function GET(request: NextRequest) {
  logger.info('Forecast request received');
  try {
    const forecast = getLatestForecast();
    logger.info('Forecast retrieved successfully');
    return NextResponse.json(forecast);
  } catch (error) {
    logger.error('Forecast fetch failed', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
```

### Error Tracking (Sentry)

```bash
pnpm install @sentry/nextjs
```

```typescript
// sentry.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.VERCEL_ENV,
  tracesSampleRate: 0.1,
});
```

## Security Checklist

- [ ] Set `GROQ_API_KEY` as secret in Vercel
- [ ] Enable HTTPS (automatic with Vercel)
- [ ] Set secure headers in `next.config.js`
- [ ] Validate all API inputs
- [ ] Use parameterized queries (SQL injection prevention)
- [ ] Add CORS if needed
- [ ] Rotate API keys periodically
- [ ] Set up firewall rules for database

## Backup & Disaster Recovery

### Daily Database Backups
```bash
# Neon auto-backups (7 days retention)
# Or manual backup:
pg_dump $DATABASE_URL > backup_$(date +%s).sql
```

### Version Control
- All code in GitHub with main branch protection
- Tag releases: `git tag -a v1.0.0`
- Maintain CHANGELOG.md

## Performance Optimization

### Current Metrics (Local)
- Cold start: ~200ms
- API response: <100ms
- Dashboard load: <2s

### After Deployment
Monitor and optimize:

1. **Database Queries**
   - Add indices on frequently-queried columns ✓
   - Use explain plans to identify bottlenecks

2. **API Response Size**
   - Compression: gzip enabled
   - Only fetch needed fields

3. **Client-Side**
   - Bundle analysis: `npm run analyze`
   - Code splitting: automatic with Next.js
   - Image optimization: use next/image

### Benchmark Commands
```bash
# Load test locally
# ab -n 1000 -c 10 http://localhost:3000/api/macro-data

# Bundle analysis
# ANALYZE=true pnpm build
```

## Rollback Procedure

If deployment issues occur:

1. **Vercel Dashboard**
   - Select previous deployment
   - Click "Promote to Production"
   - Takes ~1 minute

2. **Manual Rollback**
   ```bash
   git revert HEAD
   git push origin main
   ```

## Support & Troubleshooting

### Common Issues

**502 Bad Gateway**
- Check Vercel logs: `vercel logs --tail`
- Verify environment variables set
- Check database connection

**Database Connection Timeout**
- Increase connection pool size
- Check network policies
- Verify DATABASE_URL format

**Out of Memory**
- Profile with: `NODE_OPTIONS=--inspect`
- Reduce cache size
- Implement pagination

## Next Steps

1. Test deployment locally with `vercel dev`
2. Set up GitHub repository
3. Connect Vercel account
4. Deploy to production
5. Monitor performance for first 48 hours
6. Set up automated backups
7. Plan for scale-out (Redis, queue system)

---

For additional help:
- Vercel Docs: https://vercel.com/docs
- Next.js Deployment: https://nextjs.org/docs/app/building-your-application/deploying
- Neon Docs: https://neon.tech/docs
