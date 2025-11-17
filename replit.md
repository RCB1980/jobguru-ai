# AI Skill Accelerator

## Overview
AI Skill Accelerator is a professional career development platform leveraging Google's Gemini 2.5 Pro AI model. It helps users identify skill gaps, practice interview scenarios, and receive real-time interview assistance. Key features include comprehensive CV gap analysis with OCR support, career outlook predictions, quarterly skill roadmaps, personalized course recommendations, interactive interview simulations, and a Real-time Interview Copilot for live online interview assistance. The platform is a full-stack TypeScript application with a React frontend (shadcn/ui) and an Express backend.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework:** React 18+ with TypeScript.
- **Build System:** Vite for fast HMR and optimized builds.
- **Routing:** Wouter for client-side routing with authentication awareness.
- **UI Components:** shadcn/ui (New York style), Tailwind CSS 3+ for styling, CSS variables for theming.
- **State Management:** TanStack Query (React Query) v5 for server state, custom `apiRequest` for API communication.
- **Form Management:** React Hook Form with Zod validation.
- **Typography:** Google Fonts (Inter, Space Grotesk).
- **Authentication:** `useAuth` hook manages state; unauthenticated users land on login page, protected routes require authentication.

### Backend
- **Framework:** Express.js with TypeScript for REST API.
- **AI-Powered Endpoints:**
    - `POST /api/extract-cv-text`: Extracts text from CV images (Gemini Vision OCR).
    - `POST /api/gap-analysis`: Comprehensive career analysis (skill gaps, career outlook, roadmap, learning plan) with parallel AI execution.
    - `POST /api/interview/start`: Initiates interview simulation.
    - `POST /api/interview/question`: Submits answer, generates next question.
    - `POST /api/realtime-feedback`: Provides immediate improvement suggestions.
    - `POST /api/copilot-suggestion`: Generates instant response suggestions for live interviews.
- **History Endpoints:** `GET /api/gap-analyses`, `GET /api/interviews` for user history.
- **Authentication Endpoints:** `/api/login`, `/api/auth/callback`, `/api/auth/user`, `/api/logout`.
- **AI Integration:** Google Generative AI SDK for Gemini 2.5 Pro, structured JSON responses, specialized prompts.
- **Request Validation:** Zod schemas for runtime type validation.

### Data Storage
- **Database:** PostgreSQL using Neon serverless adapter.
- **ORM:** Drizzle ORM for type-safe schema definition and queries.
- **Schema:** Includes `users`, `sessions`, `gapAnalyses`, `interviews`, `interviewQuestions` tables. All gap analyses and interviews are user-scoped.

### Authentication & Authorization
- **Methods:** Replit OIDC Auth (primary) and LinkedIn OAuth 2.0 (secondary) using Passport.js.
- **Session Management:** PostgreSQL-backed session store using `connect-pg-simple`.
- **Security:** `isAuthenticated` middleware for API routes, session cookies configured for production/development.
- **Error Handling:** 401 errors trigger automatic redirect to login with notifications.

### Real-time Interview Copilot
- **Functionality:** Live audio capture (Web Speech API), continuous speech recognition, silence detection to identify questions.
- **AI Integration:** Gemini 1.5 Flash for ultra-fast response suggestions (optimized for real-time performance).
- **Controls:** Start, Pause, Resume, End Session.
- **Technical:** `RealtimeCopilot.tsx` component, `generateCopilotSuggestion()` backend function with STAR methodology.

### Job Search Integration
- **Service:** Adzuna API integration for global job search (16 countries: BR, US, UK, CA, AU, DE, FR, IN, IT, AT, NL, NZ, PL, RU, SG, ZA).
- **Endpoint:** `POST /api/job-suggestions` searches jobs based on CV profile with location filtering (city/state/country/remote/global).
- **Match Scoring:** Keyword-based algorithm calculates relevance scores based on skills and experience from CV analysis.
- **Frontend:** `JobSuggestions.tsx` component with pagination, location filters, and bilingual support.
- **Integration:** Automatic job suggestions triggered after gap analysis completion via `onAnalysisComplete` callback.
- **API Keys:** Requires `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` from https://developer.adzuna.com (free tier, unlimited calls).

## External Dependencies

### AI Services
- **Google Gemini 2.5 Pro**: Primary LLM for gap analysis, career outlook, skill roadmap, interview simulation, and answer suggestions.
- **Google Gemini 1.5 Flash**: Ultra-fast model for real-time copilot suggestions (optimized for speed).
- **Course Recommendation System**: Aggregates courses from 12 educational platforms (Coursera, Udemy, Alura, etc.) with intelligent platform selection and rich metadata.
- **Replit's AI Integrations service**: Proxy for Gemini API.

### UI Component Libraries
- **Radix UI**: Unstyled, accessible primitives.
- **Lucide React**: Icon library.
- **cmdk**: Command palette component.

### Database
- **Neon Serverless PostgreSQL**: Cloud-native Postgres.
- **Drizzle ORM**: Type-safe ORM.
- **Drizzle Kit**: Migration management.

### Development Tools
- **Replit Vite Plugins**: Runtime error modal, cartographer, development banner.
- **TypeScript**: Full-stack type safety.
- **ESBuild**: Fast server bundle compilation.

### Build & Runtime
- **PostCSS with Autoprefixer**: CSS processing.
- **Tailwind CSS**: Utility-first styling.
- **date-fns**: Date manipulation library (imported).

### Session Management
- **Passport.js**: Authentication middleware.
- **connect-pg-simple**: PostgreSQL session store.
- **express-session**: Session management.

### Authentication
- **Replit OIDC**: For seamless Replit user authentication.
- **LinkedIn OAuth 2.0**: For professional profile integration (`r_liteprofile`, `r_emailaddress` scopes).

## Recent Changes (November 2025)
- ✅ Implemented full Replit OIDC authentication with PostgreSQL session storage
- ✅ Added CV image upload with Gemini Vision OCR extraction
- ✅ Built Real-time Interview Copilot with live audio capture and AI suggestions
- ✅ Implemented LinkedIn OAuth 2.0 authentication as alternative login method
- ✅ **Expanded gap analysis to comprehensive career development platform:**
  - Added career outlook predictions (market demand, automation risk, 2-3 year trends)
  - Implemented quarterly skill roadmap with prioritized milestones
  - **Expanded course recommendation system to 12 educational platforms:**
    - Added edX, Udacity, Pluralsight, LinkedIn Learning, DataCamp, Khan Academy, FreeCodeCamp, MIT OpenCourseWare, YouTube
    - Intelligent platform selection algorithm (Python/Data→Coursera+DataCamp, Web→Udemy+FreeCodeCamp, Cloud→Udacity+Pluralsight)
    - Rich metadata: format types (video/interactive/text/mixed), direct search URLs, estimated hours
    - Improved UI with platform count, format badges, and info alert
  - Extended database schema with careerOutlook, skillRoadmap, learningPlan JSONB fields
  - Redesigned UI with 5 tabs: Overview, Skills, Career Outlook, Roadmap, Courses
  - Parallel AI execution using Promise.allSettled for optimal performance
  - Graceful degradation when individual AI services fail
  - E2E tests passing for complete enriched analysis flow
- ✅ **Fully functional automatic translation system (i18n):**
  - Browser language auto-detection (supports pt-BR and en-US)
  - react-i18next integration with i18next-browser-languagedetector
  - Complete translation files for Portuguese and English (260+ keys each)
  - Manual language switcher component with flag icons
  - Gemini AI generates responses in user's selected language
  - Language preference persisted in localStorage
  - **All pages and components fully translated:**
    - Landing page with all hero elements, features, stats
    - Home page with Hero component (subtitle, CTAs, features, stats)
    - Gap Analysis component with all forms and results
    - Interview Simulator and Realtime Copilot
    - Navigation and authentication flows
  - **Technical implementation:**
    - Singleton i18n instance shared via "@/i18n/config" import
    - All components use useTranslation() hook for reactive updates
    - Bi-directional language switching (PT ↔ EN) tested and working
    - E2E tests passing for complete translation flow
- ✅ **Interview Simulator AI Answer Suggestions:**
  - Added educational "SUGESTÃO" button to help users learn better interview techniques
  - Endpoint: `POST /api/interview/suggest-answer` generates STAR-method examples
  - Bilingual support with clean, plain-text formatting (no asterisks or markdown)
  - Two-layer protection: explicit Gemini prompt instructions + automatic text cleaning
  - 4-paragraph structure: STAR explanation, Situation/Task example, Action/Result, tips
  - Consistent paragraph spacing with blank lines between sections
  - Educational approach: teaches HOW to answer rather than providing ready-made answers
- ✅ **Real-time Copilot SpeechRecognition Bug Fix:**
  - **Root Cause:** "no-speech" errors were incorrectly triggering recognition restarts, causing "recognition has already started" errors
  - **Solution Implemented:**
    - Removed restart logic from "no-speech" error handler (normal silence behavior, handled by continuous:true)
    - Added isRestartingRef flag to prevent concurrent restart attempts
    - Centralized restart logic in scheduleRestart() with race condition protection
    - Only onend event triggers restarts (when recognition genuinely stops)
    - Uses stop() instead of abort() for cleaner state transitions
    - 300ms delay between stop and start for proper cleanup
  - **Result:** Eliminated all "recognition has already started" errors, stable continuous speech recognition
- ✅ **Real-time Copilot Performance Optimization:**
  - **Objective:** Faster AI responses while maintaining quality
  - **Changes to generateCopilotSuggestion prompt:**
    - Reduced word limit from 150 to 80 words (47% reduction)
    - Maintained quality with specific directives:
      - Behavioral questions: compact STAR methodology (1-2 sentences per element)
      - Technical questions: mention 2-3 role-specific key concepts
      - Always highlight 1-2 competencies relevant to target role
      - Specificity mandatory (not generic responses)
      - Professional tone maintained
  - **Benefits:**
    - Faster Gemini response time (fewer tokens to generate)
    - More concise, actionable suggestions for users
    - Quality preserved through targeted directives per question type
  - **Result:** Optimized speed-quality balance for real-time interview assistance
- ✅ **Job Search Integration (Adzuna API):**
  - **Implementation:** Full integration with Adzuna API for global job search
  - **Coverage:** 16 countries supported (BR, US, UK, CA, AU, DE, FR, IN, IT, AT, NL, NZ, PL, RU, SG, ZA)
  - **Backend Components:**
    - `server/adzuna.ts` service with `searchJobs()`, `calculateMatchScore()`, country validation
    - `POST /api/job-suggestions` endpoint with request validation and error handling
    - Match scoring algorithm based on keywords from CV skills and experience
    - Location filtering: city/state/country-specific, remote-only, or worldwide search
  - **Frontend Components:**
    - `JobSuggestions.tsx` with pagination, location filters, job cards
    - New "Jobs" tab in Home.tsx (appears after gap analysis completion)
    - `onAnalysisComplete` callback in `GapAnalysis.tsx` triggers job suggestions
  - **Bilingual Support:**
    - Complete translations in PT-BR and EN-US for all job search UI
    - Translation keys: `jobs.searchTitle`, `jobs.resultsFound`, `jobs.applyButton`, etc.
  - **User Experience:**
    - Automatic job suggestions after CV analysis
    - Manual search with role and location filters
    - Match scores displayed for relevance ranking
    - Direct application links to Adzuna job pages
  - **API Configuration:** Requires `ADZUNA_APP_ID` and `ADZUNA_APP_KEY` environment variables (free tier from https://developer.adzuna.com)