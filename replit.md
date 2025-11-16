# AI Skill Accelerator

## Overview

AI Skill Accelerator is a professional career development platform that leverages Google's Gemini 2.5 Pro AI model to help users identify skill gaps, practice interview scenarios, and receive real-time interview assistance. The application provides three core features: (1) **Comprehensive CV gap analysis** with OCR support, career outlook predictions (2-3 year market trends), quarterly skill roadmaps, and personalized course recommendations from Coursera/Udemy/Alura, (2) interactive interview simulation with contextual questions, and (3) **Real-time Interview Copilot** that uses speech recognition to listen to live online interviews and provides instant AI-powered response suggestions visible only to the candidate. Built as a modern full-stack TypeScript application, it combines a React frontend with shadcn/ui components and an Express backend, using AI to deliver personalized career advancement insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server, configured for fast HMR and optimized production builds
- Wouter for lightweight client-side routing with auth-aware routing:
  - `/` - Landing page (unauthenticated) or Home page (authenticated)
  - Protected routes automatically redirect to login if not authenticated

**UI Component Strategy**
- shadcn/ui component library (New York style variant) providing a comprehensive set of Radix UI primitives
- Tailwind CSS 3+ for utility-first styling with custom design tokens
- CSS variables system for themeable color schemes (light/dark mode support)
- Custom design system inspired by Linear, Notion, and modern AI products (see design_guidelines.md)

**State Management & Data Fetching**
- TanStack Query (React Query) v5 for server state management, caching, and API request handling
- Custom `apiRequest` helper function for type-safe API communication
- Form state managed through React Hook Form with Zod validation resolvers

**Typography & Design System**
- Google Fonts: Inter (primary UI font) and Space Grotesk (accent/feature headings)
- Consistent spacing scale using Tailwind units (2, 4, 8, 12, 16)
- Responsive grid patterns with mobile-first breakpoints
- Component elevation system using shadow utilities

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for REST API endpoints
- Custom middleware for request logging and JSON response capture
- Vite integration in development mode for seamless SSR and HMR

**API Structure**
All endpoints require authentication except `/api/login` and health checks:

**AI-Powered Features:**
1. `POST /api/extract-cv-text` - Extracts text from CV images using Gemini Vision OCR (JPG/PNG/WEBP, 10MB max)
2. `POST /api/gap-analysis` - **Comprehensive career analysis** with:
   - Core skill gap assessment (hard skills + soft skills with 1-5 gap levels)
   - Career outlook (market demand, automation risk, emerging technologies, industry trends)
   - Skill roadmap (quarterly milestones with prioritized learning path)
   - Learning plan (course recommendations from Coursera, Udemy, Alura with direct links)
   - Uses Promise.allSettled for parallel AI execution with graceful degradation
3. `POST /api/interview/start` - Starts new interview simulation for target role
4. `POST /api/interview/question` - Submits answer and generates next question
5. `POST /api/realtime-feedback` - Provides immediate improvement suggestions (20 word limit)
6. `POST /api/copilot-suggestion` - Generates instant response suggestions for live interview questions (authenticated)

**History Endpoints:**
6. `GET /api/gap-analyses` - Returns user's gap analysis history (ordered by createdAt DESC)
7. `GET /api/interviews` - Returns user's interview history (ordered by createdAt DESC)

**Authentication Endpoints:**
8. `GET /api/login` - Initiates OIDC login flow via Replit Auth
9. `GET /api/auth/callback` - OIDC callback handler
10. `GET /api/auth/user` - Returns current authenticated user or 401
11. `POST /api/logout` - Destroys session and logs out user

**AI Integration Layer**
- Google Generative AI SDK (`@google/genai`) configured for Gemini 2.5 Pro model
- Uses Replit's AI Integrations service (environment-based API key and base URL)
- Structured JSON responses with schema validation via response MIME type configuration
- Specialized prompts for headhunter-style gap analysis, technical recruiter simulation, and copilot feedback

**Request Validation**
- Zod schemas for runtime type validation of all API requests and responses
- Shared schema definitions between client and server (`shared/schema.ts`)
- Type-safe error handling with descriptive validation messages

### Data Storage Solutions

**Current Implementation - PostgreSQL with Drizzle ORM**
- Active PostgreSQL database using Neon serverless adapter
- Drizzle ORM for type-safe schema definition and queries
- `DatabaseStorage` class implementing `IStorage` interface
- Database schema includes: users, sessions, gapAnalyses, interviews, interviewQuestions tables

**Database Schema**
```typescript
users: {
  id: serial (primary key)
  email: varchar (not null, unique)
  replitId: varchar (unique)
  name: varchar
}

sessions: {
  sid: varchar (primary key)
  sess: json (session data)
  expire: timestamp
}

gapAnalyses: {
  id: serial (primary key)
  userId: integer (references users, not null)
  cvContent: text (not null)
  targetRole: text (not null)
  linkedinUrl: text (optional)
  linkedinData: jsonb (optional - profile data from LinkedIn)
  hardSkills: json (array)
  softSkills: json (array)
  summary: text
  careerOutlook: jsonb (optional - market predictions and trends)
  skillRoadmap: jsonb (optional - quarterly development milestones)
  learningPlan: jsonb (optional - course recommendations with links)
  createdAt: timestamp (default now())
}

interviews: {
  id: serial (primary key)
  userId: integer (references users, not null)
  targetRole: text (not null)
  history: json (array of {role, content})
  createdAt: timestamp (default now())
}

interviewQuestions: {
  id: serial (primary key)
  interviewId: integer (references interviews, not null)
  question: text (not null)
  answer: text
  createdAt: timestamp (default now())
}
```

**Storage Operations**
- All gap analyses and interviews are user-scoped and persisted
- History endpoints return chronologically ordered results
- Cascade deletion rules ensure data integrity

### Authentication & Authorization

**Implementation - Dual Authentication Options**
- Primary: Replit OIDC Auth for seamless Replit user authentication
- Secondary: LinkedIn OAuth 2.0 for professional profile integration
- Passport.js with multiple strategies for session management
- PostgreSQL-backed session store using `connect-pg-simple`

**LinkedIn OAuth Configuration**
To enable LinkedIn authentication:
1. Create a LinkedIn Developer App at https://www.linkedin.com/developers/apps
2. Add authorized redirect URLs:
   - Development: `http://localhost:5000/api/auth/linkedin/callback`
   - Production: `https://[your-repl-url]/api/auth/linkedin/callback`
3. Set environment variables in Replit Secrets:
   - `LINKEDIN_CLIENT_ID`: Your LinkedIn app client ID
   - `LINKEDIN_CLIENT_SECRET`: Your LinkedIn app client secret
4. LinkedIn OAuth scopes used: `r_liteprofile`, `r_emailaddress`
5. Note: Free LinkedIn API only provides basic authentication data (name, email, profile photo)

**Authentication Architecture**
- `setupAuth()` initialized once in `server/index.ts` (not per-request)
- Session cookies configured conditionally:
  - Production: `secure: true, sameSite: 'lax'`
  - Development: `secure: false` for local testing
- `isAuthenticated` middleware protects all API routes
- Automatic token refresh on session validation

**Frontend Auth Flow**
- `useAuth` hook manages authentication state with React Query
- Landing page for unauthenticated users with login button
- Protected Home page requires authentication
- Automatic redirect to login on unauthorized access
- `handle401Error` helper provides consistent error handling across components

**Error Handling Pattern**
- 401 responses trigger automatic redirect to login with toast notification
- Non-401 errors display retry UI with specific error messages
- History component distinguishes between auth errors (redirect) and server errors (retry button)

### External Dependencies

**AI Services**
- **Google Gemini 2.5 Pro**: Primary LLM for all intelligent features via Replit's AI Integrations proxy
  - Gap analysis with headhunter-style expertise
  - **Career outlook prediction** with market trends and automation risk assessment
  - **Skill roadmap generation** with quarterly milestones and priority ranking
  - Interview question generation with conversational context
  - Real-time feedback with STAR methodology awareness
- **Web Search Integration**: Course recommendation service using web search
  - Searches Coursera, Udemy, and Alura for relevant courses
  - Generates structured learning plans with URLs, estimated hours, and cost information
  - Prioritizes courses based on skill gaps and career goals
- Structured JSON output with type-safe schemas
- Environment variables: `AI_INTEGRATIONS_GEMINI_API_KEY`, `AI_INTEGRATIONS_GEMINI_BASE_URL`
- **Resilience Features**:
  - Exponential backoff retry logic (3 attempts: 1s, 2s, 4s delays)
  - Empty response detection (known Gemini 2.5 Pro intermittent bug)
  - Promise.allSettled for parallel AI execution with graceful degradation
  - Structured logging for diagnostics and monitoring
  - Fallback data generation ensures minimum 2 hard skills + 3 soft skills

**UI Component Libraries**
- **Radix UI**: Comprehensive set of unstyled, accessible primitives (accordion, dialog, dropdown, popover, tabs, toast, etc.)
- **Lucide React**: Icon library for consistent visual language
- **cmdk**: Command palette component for potential future search/navigation features

**Database (Configured, Not Active)**
- **Neon Serverless PostgreSQL**: Cloud-native Postgres with connection pooling
- **Drizzle ORM**: Type-safe schema definition and query builder
- **Drizzle Kit**: Migration management and database push utilities

**Development Tools**
- **Replit Vite Plugins**: Runtime error modal, cartographer (visual debugging), development banner
- **TypeScript**: Full-stack type safety with shared type definitions
- **ESBuild**: Fast server bundle compilation for production builds

**Build & Runtime**
- **PostCSS with Autoprefixer**: CSS processing for browser compatibility
- **Tailwind CSS**: Utility-first styling with custom configuration
- **date-fns**: Date manipulation library (imported but not actively used)

**Session Management**
- **Passport.js**: Authentication middleware with custom OIDC strategy
- **connect-pg-simple**: PostgreSQL session store for persistent sessions
- **express-session**: Session management with httpOnly cookies
- Sessions stored in PostgreSQL with automatic cleanup of expired sessions
- Token refresh handled automatically during session validation

**Real-time Interview Copilot Feature**
- Live audio capture using Web Speech API (pt-BR language)
- Continuous speech recognition with automatic restart on errors
- Silence detection (2 seconds) to identify complete questions
- Instant AI-powered response suggestions using Gemini 2.5 Pro
- Session management: Start, Pause, Resume, End Session controls
- Complete suggestion history with timestamps
- Browser compatibility: Chrome, Edge, Safari (with WebKit Speech API)
- Security: Authenticated endpoint with input validation
- **Technical Implementation:**
  - `RealtimeCopilot.tsx` component with Web Speech API integration
  - `isListeningRef` pattern to prevent stale closure bugs in auto-restart logic
  - `generateCopilotSuggestion()` backend function with STAR methodology
  - `/api/copilot-suggestion` endpoint (authenticated, validated)

**Recent Changes (November 2025)**
- ✅ Implemented full Replit OIDC authentication
- ✅ Added PostgreSQL database with user-scoped data storage
- ✅ Created history tracking for gap analyses and interviews
- ✅ Built HistoryView component with proper error handling
- ✅ Comprehensive 401 error handling across all components
- ✅ E2E tests passing for complete authentication flow
- ✅ Added CV image upload with Gemini Vision OCR extraction
- ✅ Implemented MIME type validation (JPG/PNG/WEBP) and 10MB size limit
- ✅ Created image preview and loading states in Gap Analysis UI
- ✅ Fixed form validation bug - analyze button now correctly disabled on reset
- ✅ Full E2E tests passing for image upload and OCR flow
- ✅ **Built Real-time Interview Copilot with live audio capture and AI suggestions**
- ✅ Fixed speech recognition auto-restart bug using ref pattern
- ✅ Removed all emojis from UI (design guidelines compliance)
- ✅ **Implemented LinkedIn OAuth 2.0 authentication as alternative login method**
- ✅ Added LinkedIn login button with disclaimers about API limitations
- ✅ Fixed OAuth scopes and CSRF protection issues in LinkedIn strategy
- ✅ **Expanded gap analysis to comprehensive career development platform:**
  - Added career outlook predictions (market demand, automation risk, 2-3 year trends)
  - Implemented quarterly skill roadmap with prioritized milestones
  - Integrated course recommendation service with Coursera/Udemy/Alura
  - Extended database schema with careerOutlook, skillRoadmap, learningPlan JSONB fields
  - Redesigned UI with 5 tabs: Overview, Skills, Career Outlook, Roadmap, Courses
  - Parallel AI execution using Promise.allSettled for optimal performance
  - Graceful degradation when individual AI services fail
  - E2E tests passing for complete enriched analysis flow