# Vote JA - Costume Voting Application

## Overview

This is a web-based costume voting application ("Vote JA") that enables users to create voting campaigns, share them via links, and collect votes with real-time results visualization. The application features photo-centric voting experiences where each campaign option can have multiple images displayed in a carousel format.

**Deployment Ready:** The application is configured for deployment on both Vercel and Firebase platforms with comprehensive documentation.

**Core Features:**
- Create voting campaigns with customizable options (labeled A, B, C, etc.)
- Upload and display multiple costume photos per option using image carousels
- Expandable photo lightbox/modal with full-screen view and carousel navigation
- Two voting modes: single-choice and multiple-choice
- Campaign status control: open/closed voting with backend enforcement
- Shareable voting links for participants
- Real-time results dashboard with bar chart visualizations
- Admin interface for campaign management (status toggle, delete, results monitoring, inline editing)
- Campaign editing: admins can edit campaign names and option labels after creation
- Voting protection: closed campaigns display alert banner and block vote submissions
- Admin authentication system with protected routes and session management
- "JA" logo placeholder displayed across all pages

## User Preferences

- **Language**: Always communicate in Brazilian Portuguese (Português do Brasil)
- **Communication Style**: Simple, everyday language

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite as build tool and development server
- Wouter for client-side routing (lightweight alternative to React Router)
- TanStack Query (React Query) for server state management and data fetching
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design system

**Design System:**
- Custom Tailwind configuration with New York style variant from shadcn/ui
- Typography: Inter for UI/body text, Plus Jakarta Sans for headings
- Responsive layout with mobile-first approach
- Hover and active state elevation effects using CSS variables
- Component-based architecture with reusable UI primitives

**Key Frontend Patterns:**
- Form validation using react-hook-form with Zod schemas
- Optimistic updates and cache invalidation via React Query
- Toast notifications for user feedback
- Custom image carousel component with expandable lightbox modal
- Image modal with full-screen display, carousel navigation, and close functionality
- Conditional UI rendering based on campaign status (open/closed)
- AlertDialog confirmation for destructive actions (campaign deletion)
- Inline editing pattern with edit icons and keyboard shortcuts (Enter to save, Escape to cancel)
- Responsive design with mobile breakpoint at 768px
- React Context-based authentication with localStorage persistence
- Protected routes with synchronous rendering guards to prevent unauthorized data exposure
- Cross-tab authentication state synchronization via storage events

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js
- TypeScript for type safety
- Drizzle ORM for database operations
- Neon serverless PostgreSQL via WebSocket connections
- Google Cloud Storage integration for object/file storage

**API Design:**
- RESTful API endpoints under `/api` prefix
- JSON request/response format
- Route handlers separated in `server/routes.ts`
- Storage layer abstraction via `IStorage` interface in `server/storage.ts`
- PATCH endpoints for updating campaign names and option labels

**Key Backend Patterns:**
- Database connection pooling with Neon serverless driver
- Repository pattern with `DatabaseStorage` class implementing `IStorage`
- Type-safe database queries using Drizzle ORM with schema defined in shared directory
- Campaign status validation: closed campaigns reject votes with 403 Forbidden
- Cascade deletion for campaign options and votes when campaign is deleted
- Structured error handling with custom error types (ObjectNotFoundError)
- Request/response logging middleware for API monitoring
- PATCH operations with Zod validation for campaign and option updates

### Data Storage

**Database Schema (PostgreSQL via Drizzle ORM):**

1. **campaigns** table:
   - Stores campaign metadata (name, operation, date, voting mode, status)
   - UUID primary keys with automatic generation
   - Voting modes: 'single' or 'multiple'
   - Campaign status: 'open' or 'closed' (controls vote acceptance)
   - Default status: 'open'
   - Timestamps for creation tracking

2. **campaign_options** table:
   - Links to campaigns via foreign key with cascade delete
   - Label field (A, B, C, etc.)
   - Array of image paths stored as PostgreSQL text array
   - One-to-many relationship with campaigns

3. **votes** table:
   - Records individual votes with voter name
   - Links to both campaign and specific option
   - Cascade delete when campaign or option removed
   - Timestamp for vote tracking

**Relationships:**
- Campaigns → Options (one-to-many)
- Campaigns → Votes (one-to-many)
- Options → Votes (one-to-many)

**ORM Patterns:**
- Schema validation using drizzle-zod for insert operations
- Type inference for Campaign, CampaignOption, and Vote entities
- Custom composite types (CampaignWithOptions, CampaignWithResults)
- Drizzle relations API for automatic join queries

### External Dependencies

**File Storage (Hybrid System):**
- **Hybrid Storage Service** (`server/hybridStorage.ts`): Auto-detects deployment environment and uses appropriate storage backend
  - **Replit Mode**: Uses Replit Object Storage (Google Cloud Storage) when `BLOB_READ_WRITE_TOKEN` is not set
    - GCS signed URLs via Replit sidecar endpoint for direct client uploads
    - Single-use URLs: each file requires fresh signed URL
    - Public object storage via `PUBLIC_OBJECT_SEARCH_PATHS` environment variable
  - **Vercel Mode**: Uses Vercel Blob Storage when `BLOB_READ_WRITE_TOKEN` is present
    - `@vercel/blob` SDK for server-side operations
    - `@vercel/blob/client` for client-side uploads via `upload()` function
    - Reusable `handleUploadUrl` for multi-file uploads
    - Public access by default with automatic CDN distribution
- **Environment Detection**: Checks for `BLOB_READ_WRITE_TOKEN` to determine storage mode
- **URL Normalization**: HybridStorageService converts storage-specific URLs to app-agnostic paths for database storage
- Custom object ACL (Access Control List) system for file permissions
- Public and private file access controls
- Object metadata for ownership and visibility settings

**Image Upload:**
- Custom ObjectUploader component for client-side file selection
- Server-side signed URL generation for direct GCS uploads
- Maximum file size validation (10MB default)
- Image type validation on client side

**Third-Party UI Libraries:**
- Radix UI primitives for accessible component foundations
- Recharts for data visualization (bar charts in results dashboard)
- date-fns for date formatting with Portuguese locale (pt-BR)
- lucide-react for icon system
- class-variance-authority (CVA) for component variant management

**Development Tools:**
- Replit-specific plugins for development environment
- Vite plugins for error overlay and dev banner
- ESBuild for server-side TypeScript compilation
- Drizzle Kit for database migrations

**Type Safety:**
- Shared schema definitions between client and server
- Zod schemas for runtime validation
- TypeScript path aliases for clean imports (@/, @shared/, @assets/)

**State Management Strategy:**
- React Query handles all server state with automatic caching
- Query invalidation on mutations (votes, campaign creation, campaign/option edits)
- Stale-time set to Infinity for campaigns (manual invalidation)
- Local component state for UI-only concerns (carousel indices, form inputs, inline editing state)

### Authentication System

**Implementation:**
- Client-side authentication using React Context (AuthContext)
- Credentials stored in localStorage with reactive state management
- Hardcoded credentials: username "adm", password "Ja@vote2025!"
- Protected routes: `/campaigns/new` (create campaign), `/admin/:id` (admin dashboard)

**Security Features:**
- ProtectedRoute component with synchronous authentication checks
- Prevents unauthorized content rendering before redirects
- Automatic redirection to login page for unauthenticated users
- Already-authenticated users redirected away from login page
- Query cache cleared on logout to prevent data leakage
- Cross-tab synchronization via localStorage events

**User Experience:**
- Login page with username/password form and validation
- Logout buttons available on Home and AdminDashboard pages
- Toast notifications for login/logout actions
- Loading states during authentication checks
- Seamless redirect flows for protected resources

**Note:** Current implementation uses client-side authentication with hardcoded credentials for simplicity. For production use, server-side session validation and httpOnly cookies are recommended.

### Branding

**Application Name:** Vote JA (formerly "Votação de Fantasias")

**Logo:**
- "JA" text displayed in a colored square box
- Appears in the header of all pages: Home, Login, CreateCampaign, VotingPage, AdminDashboard
- Currently a placeholder that can be replaced with an actual PNG logo file

**Page Title:** "Vote JA" set in browser tab (client/index.html)

## Deployment Configuration

**Updated:** November 5, 2025

### Architecture Refactoring for Serverless Deployment

The application has been restructured to support both traditional HTTP server deployment (Replit) and serverless platforms (Vercel, Firebase):

1. **server/app.ts**: Exports `createApp()` function that returns a configured Express application instance
   - Centralizes middleware setup, route registration, and error handling
   - Returns only the Express app (no HTTP server creation)
   - Suitable for serverless function handlers

2. **server/index.ts**: Development/production HTTP server bootstrap
   - Imports `createApp()` and creates HTTP server with `createServer()`
   - Handles Vite dev server setup and static file serving
   - Used for local development and Replit deployment

3. **server/routes.ts**: Route registration
   - `registerRoutes(app)` now returns `Promise<void>` instead of creating a server
   - No longer creates HTTP server (responsibility moved to index.ts)

### Vercel Deployment

**Files:**
- `vercel.json`: Serverless function configuration with API routes under `/api/*`
- `api/index.js`: Serverless function wrapper that imports bundled Express app
- `api/package.json`: Runtime dependencies for serverless functions (includes `@vercel/blob`)
- `build.sh`: Production build script (builds server to `dist/app.js`)
- `VERCEL_SETUP.md`: Detailed setup instructions
- `server/hybridStorage.ts`: Hybrid storage service that auto-detects Vercel Blob

**Key Features:**
- Serverless functions with 60s max duration
- 1024MB memory allocation
- Single-page app rewrites for client-side routing
- Environment variables managed through Vercel dashboard
- Vercel Blob Storage: Requires `BLOB_READ_WRITE_TOKEN` environment variable
- Client-side uploads via `@vercel/blob/client` with reusable `handleUploadUrl`

### Firebase Deployment

**Files:**
- `firebase.json`: Hosting configuration with SPA rewrites
- `.firebaserc`: Firebase project configuration
- `client/src/lib/firebase.ts`: Firebase SDK initialization

**Key Features:**
- Static hosting for client build
- Client-side routing support
- Firebase config via environment variables (prefixed with `VITE_`)

### Build Process

1. **Development**: `npm run dev` (runs server/index.ts with tsx)
2. **Production Build**: `./build.sh`
   - Builds client with Vite
   - Bundles server with esbuild → `dist/app.js`
   - Installs api/ dependencies for Vercel

### Environment Variables

See `.env.example` for complete list. Key variables:
- Database: `DATABASE_URL`, `PGHOST`, `PGPORT`, etc.
- Object Storage: `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PUBLIC_OBJECT_SEARCH_PATHS`
- Session: `SESSION_SECRET`
- Firebase (client): `VITE_FIREBASE_*` (for client-side Firebase SDK)

### Documentation

- `DEPLOY.md`: Comprehensive deployment guide for both platforms
- `VERCEL_SETUP.md`: Vercel-specific setup instructions
- `README.md`: Updated with deployment information

### Form Validation Changes

**Updated:** November 5, 2025
- Removed mandatory image requirement from campaign creation
- Campaigns can now be created without uploading images
- Images remain optional for all campaign options