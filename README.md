# Chat App

A real-time chat application built with Next.js, Prisma ORM, Ably for real-time messaging, NextAuth for serverless authentication, and deployed on Vercel.

## Features

- 🔐 **Authentication**: Secure authentication with NextAuth.js and Google OAuth
- 💬 **Real-time Messaging**: Instant messaging powered by Ably
- 🏠 **Chat Rooms**: Create and join multiple chat rooms
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🗄️ **Database**: Persistent message storage with Prisma ORM
- ☁️ **Serverless**: Deployed on Vercel for scalability

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: SQLite (development), PostgreSQL (production)
- **Authentication**: NextAuth.js with Google OAuth
- **Real-time**: Ably for WebSocket connections
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Google OAuth credentials
- Ably API key
- PostgreSQL database (for production)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```

   Required environment variables:
   ```env
   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"

   # Google OAuth
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Ably
   ABLY_API_KEY="your-ably-api-key"
   NEXT_PUBLIC_ABLY_API_KEY="your-ably-api-key"
   ```

4. **Set up the database**
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Setting up OAuth and Services

#### Google OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" and create an OAuth 2.0 Client ID
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://your-domain.vercel.app/api/auth/callback/google` (production)

#### Ably Setup

1. Sign up at [Ably](https://ably.com/)
2. Create a new app
3. Copy your API key from the dashboard
4. Use the same key for both `ABLY_API_KEY` and `NEXT_PUBLIC_ABLY_API_KEY`

## Deployment

### Deploy to Vercel

1. **Push your code to GitHub**

2. **Connect to Vercel**
   - Go to [Vercel](https://vercel.com/)
   - Import your GitHub repository
   - Vercel will automatically detect it's a Next.js project

3. **Set up environment variables in Vercel**
   
   In your Vercel project settings, add these environment variables:
   ```
   NEXTAUTH_URL=https://your-app.vercel.app
   NEXTAUTH_SECRET=your-production-secret
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   DATABASE_URL=your-postgresql-connection-string
   ABLY_API_KEY=your-ably-api-key
   NEXT_PUBLIC_ABLY_API_KEY=your-ably-api-key
   ```

4. **Set up PostgreSQL database**
   
   For production, you'll need a PostgreSQL database. Options include:
   - [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
   - [Supabase](https://supabase.com/)
   - [PlanetScale](https://planetscale.com/)
   - [Railway](https://railway.app/)

5. **Update Prisma schema for production**
   
   Replace `prisma/schema.prisma` with `prisma/schema.production.prisma` for PostgreSQL support.

6. **Deploy**
   
   Vercel will automatically deploy your app. After deployment:
   ```bash
   # Run database migrations
   npx prisma migrate deploy
   
   # Seed the database (optional)
   npm run db:seed
   ```

## Project Structure

```
chat-app/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   └── page.tsx           # Main chat page
│   ├── components/            # React components
│   │   ├── chat/              # Chat-related components
│   │   ├── layout/            # Layout components
│   │   └── providers/         # Context providers
│   ├── hooks/                 # Custom React hooks
│   └── lib/                   # Utility libraries
├── prisma/                    # Database schema and migrations
├── public/                    # Static assets
└── ...config files
```

## API Routes

- `GET /api/chatrooms` - Get user's chat rooms
- `POST /api/chatrooms` - Create a new chat room
- `GET /api/messages` - Get messages for a chat room
- `POST /api/messages` - Send a new message
- `/api/auth/*` - NextAuth.js authentication endpoints

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you have any questions or need help with setup, please open an issue in the GitHub repository.

