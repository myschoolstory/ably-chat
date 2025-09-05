# Deployment Guide

This guide provides step-by-step instructions for deploying the Chat App to Vercel.

## Prerequisites

Before deploying, ensure you have:

1. A GitHub account with your code pushed to a repository
2. A Vercel account (free tier available)
3. Google OAuth credentials
4. Ably API key
5. A PostgreSQL database (for production)

## Step 1: Set up External Services

### Google OAuth Setup

1. **Go to Google Cloud Console**
   - Visit [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one

2. **Enable Google+ API**
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it

3. **Create OAuth 2.0 Credentials**
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback/google` (for local development)
     - `https://your-app-name.vercel.app/api/auth/callback/google` (replace with your actual domain)

4. **Save your credentials**
   - Copy the Client ID and Client Secret

### Ably Setup

1. **Create Ably Account**
   - Sign up at [Ably.com](https://ably.com/)
   - Create a new app

2. **Get API Key**
   - Go to your app dashboard
   - Copy the API key (you'll use this for both server and client)

### Database Setup

Choose one of these PostgreSQL providers:

#### Option A: Vercel Postgres (Recommended)
1. In your Vercel dashboard, go to Storage
2. Create a new Postgres database
3. Copy the connection string

#### Option B: Supabase
1. Sign up at [Supabase](https://supabase.com/)
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string

#### Option C: Railway
1. Sign up at [Railway](https://railway.app/)
2. Create a new PostgreSQL service
3. Copy the connection string

## Step 2: Deploy to Vercel

### 1. Connect Repository

1. **Go to Vercel**
   - Visit [Vercel.com](https://vercel.com/)
   - Sign in with your GitHub account

2. **Import Project**
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will automatically detect it's a Next.js project

### 2. Configure Environment Variables

In your Vercel project settings, add these environment variables:

```env
NEXTAUTH_URL=https://your-app-name.vercel.app
NEXTAUTH_SECRET=your-random-secret-string-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
DATABASE_URL=your-postgresql-connection-string
ABLY_API_KEY=your-ably-api-key
NEXT_PUBLIC_ABLY_API_KEY=your-ably-api-key
```

**Important Notes:**
- Replace `your-app-name` with your actual Vercel app name
- Generate a secure random string for `NEXTAUTH_SECRET` (you can use: `openssl rand -base64 32`)
- Use the same Ably API key for both `ABLY_API_KEY` and `NEXT_PUBLIC_ABLY_API_KEY`

### 3. Update Database Schema

1. **Switch to PostgreSQL schema**
   ```bash
   # In your local project
   cp prisma/schema.production.prisma prisma/schema.prisma
   ```

2. **Commit and push changes**
   ```bash
   git add .
   git commit -m "Update schema for production"
   git push origin main
   ```

### 4. Deploy

1. **Trigger Deployment**
   - Vercel will automatically deploy when you push to your main branch
   - Or click "Deploy" in the Vercel dashboard

2. **Run Database Migrations**
   
   After successful deployment, you need to set up your database:
   
   ```bash
   # Install Vercel CLI if you haven't
   npm i -g vercel
   
   # Login to Vercel
   vercel login
   
   # Link your project
   vercel link
   
   # Run database migration
   vercel env pull .env.local
   npx prisma migrate deploy
   
   # Optional: Seed the database
   npx tsx prisma/seed.ts
   ```

## Step 3: Verify Deployment

1. **Test Authentication**
   - Visit your deployed app
   - Try signing in with Google
   - Verify you're redirected properly

2. **Test Chat Functionality**
   - Create a chat room
   - Send messages
   - Open the app in multiple tabs to test real-time messaging

3. **Check Logs**
   - Monitor Vercel function logs for any errors
   - Check browser console for client-side issues

## Step 4: Custom Domain (Optional)

1. **Add Custom Domain**
   - In Vercel project settings, go to "Domains"
   - Add your custom domain
   - Follow DNS configuration instructions

2. **Update OAuth Redirect URIs**
   - Update Google OAuth settings with your new domain
   - Update `NEXTAUTH_URL` environment variable

## Troubleshooting

### Common Issues

1. **OAuth Redirect Mismatch**
   - Ensure redirect URIs in Google Console match your domain exactly
   - Check `NEXTAUTH_URL` environment variable

2. **Database Connection Issues**
   - Verify `DATABASE_URL` is correct
   - Ensure database is accessible from Vercel

3. **Ably Connection Problems**
   - Check API key is valid
   - Ensure `NEXT_PUBLIC_ABLY_API_KEY` is set correctly

4. **Build Failures**
   - Check Vercel build logs
   - Ensure all dependencies are in `package.json`
   - Verify TypeScript types are correct

### Getting Help

- Check Vercel deployment logs
- Review browser console for errors
- Ensure all environment variables are set correctly
- Test locally first before deploying

## Security Considerations

1. **Environment Variables**
   - Never commit `.env.local` to version control
   - Use strong, unique secrets for production

2. **Database Security**
   - Use connection pooling for better performance
   - Regularly update dependencies

3. **OAuth Security**
   - Restrict OAuth redirect URIs to your domains only
   - Regularly rotate secrets

## Performance Optimization

1. **Database**
   - Consider connection pooling (Prisma Accelerate)
   - Optimize queries with proper indexing

2. **Real-time**
   - Monitor Ably usage and optimize channel usage
   - Consider message history limits

3. **Caching**
   - Implement proper caching strategies
   - Use Vercel Edge Functions for better performance

## Monitoring

1. **Set up monitoring**
   - Use Vercel Analytics
   - Monitor Ably usage
   - Set up error tracking (Sentry, etc.)

2. **Performance monitoring**
   - Monitor database performance
   - Track real-time connection metrics
   - Monitor API response times

