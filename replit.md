# AI Skill Accelerator

## Overview

AI Skill Accelerator is a professional career development platform that leverages Google's Gemini 2.5 Pro AI model to help users identify skill gaps, practice interview scenarios, and receive real-time feedback. The application provides three core features: CV gap analysis comparing resumes against target roles, interactive interview simulation with contextual questions, and real-time copilot feedback to improve interview responses. Built as a modern full-stack TypeScript application, it combines a React frontend with shadcn/ui components and an Express backend, using AI to deliver personalized career advancement insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server, configured for fast HMR and optimized production builds
- Wouter for lightweight client-side routing (single-page application with Home and 404 routes)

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
Three primary endpoints implementing distinct AI-powered features:
1. `POST /api/gap-analysis` - Analyzes CV text against target role to identify skill gaps
2. `POST /api/simulate-interview` - Generates contextual interview questions based on conversation history
3. `POST /api/realtime-feedback` - Provides immediate improvement suggestions for user answers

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

**Current Implementation**
- In-memory storage using Map-based data structures (`MemStorage` class)
- User management interface defined but not actively used in current features
- Session-less architecture - all AI operations are stateless

**Database Configuration (Prepared but Not Active)**
- Drizzle ORM configured for PostgreSQL dialect
- Neon serverless PostgreSQL adapter ready for integration
- Migration system set up with schema definitions in `shared/schema.ts`
- Environment-based database URL configuration

**Rationale**: The application currently operates without persistent storage as all three features (gap analysis, interview simulation, feedback) are designed as ephemeral, session-based interactions. The database infrastructure is prepared for future features requiring user profiles, saved analyses, or interview history.

### Authentication & Authorization

**Current State**: No authentication system implemented. The application is designed as an open-access tool where users interact directly with AI features without account creation.

**Prepared Infrastructure**: Storage interface includes user CRUD methods (getUser, getUserByUsername, createUser) suggesting future authentication capabilities.

### External Dependencies

**AI Services**
- **Google Gemini 2.5 Pro**: Primary LLM for all intelligent features via Replit's AI Integrations proxy
  - Gap analysis with headhunter-style expertise
  - Interview question generation with conversational context
  - Real-time feedback with STAR methodology awareness
- Structured JSON output with type-safe schemas
- Environment variables: `AI_INTEGRATIONS_GEMINI_API_KEY`, `AI_INTEGRATIONS_GEMINI_BASE_URL`
- **Resilience Features**:
  - Exponential backoff retry logic (3 attempts: 1s, 2s, 4s delays)
  - Empty response detection (known Gemini 2.5 Pro intermittent bug)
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

**Session Management (Infrastructure Only)**
- **connect-pg-simple**: PostgreSQL session store for Express (configured but not utilized without active database)