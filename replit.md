# AI Skill Accelerator

## Overview
AI Skill Accelerator is a professional career development platform utilizing Google's Gemini 2.5 Pro AI model to assist users with career advancement. It offers tools for identifying skill gaps, practicing interview scenarios, and providing real-time interview assistance. Key features include comprehensive CV analysis with OCR, career outlook predictions, personalized skill roadmaps, course recommendations, interactive interview simulations, a Real-time Interview Copilot, an AI-powered CV creator, and job search integration. The platform is a full-stack TypeScript application with a React frontend and an Express backend.

## User Preferences
Preferred communication style: Simple, everyday language.
Theme customization: Light mode with light blue header, dark mode with green header.

## System Architecture

### UI/UX Decisions
The frontend uses React 18+ with TypeScript, built with Vite. Styling is managed with shadcn/ui (New York style) and Tailwind CSS 3+, utilizing CSS variables for theming. Typography uses Google Fonts (Inter, Space Grotesh). The UI includes a professional two-column layout for the CV Creator with real-time preview, action buttons for download and evaluation, and consistent bilingual support across all components. The interface uses a responsive grid system with form inputs on the left and CV preview with actions on the right.

**Theme & Header Styling:** Global header component with custom colors that adapt to theme mode:
- Light mode: Darker blue header (HSL: 200 85% 70%) with dark text
- Dark mode: Green header (HSL: 150 80% 30%) with light text
- Implementation uses CSS custom properties (--header, --header-foreground) defined in index.css and configured in tailwind.config.ts
- Global Header component (client/src/components/Header.tsx) mounted in App.tsx appears on all pages
- Header includes: logo/brand, user info (authenticated), language switcher (Globe icon), theme toggle, and logout button (authenticated)
- Uses bg-header and text-header-foreground classes for automatic theme adaptation across all pages
- **Action Buttons Gradient (Light Mode Only)**: Language switcher, theme toggle, and logout buttons feature a purple-to-pink gradient (#9333ea → #ec4899) with white icons/text in light mode. Gradient is automatically removed in dark mode, reverting to standard button styling.

### Technical Implementations
- **Frontend:** Employs Wouter for client-side routing, TanStack Query v5 for server state management, and React Hook Form with Zod for form validation. Authentication is managed via a `useAuth` hook.
- **Backend:** Built with Express.js and TypeScript, providing RESTful APIs. Core functionalities include AI-powered endpoints for CV text extraction (Gemini Vision OCR), comprehensive gap analysis (executing AI tasks in parallel), interview simulations, real-time feedback, and copilot suggestions. History endpoints are available for user data.
- **AI Integration:** Leverages the Google Generative AI SDK for Gemini 2.5 Pro, focusing on structured JSON responses and specialized prompts for various tasks like generating interview suggestions (STAR method) and creating professional CVs.
- **Data Storage:** PostgreSQL (Neon serverless adapter) with Drizzle ORM for type-safe schema and queries. The schema includes tables for users, sessions, gap analyses, interviews, and interview questions, all user-scoped.
- **Authentication & Authorization:** Supports Replit OIDC Auth and LinkedIn OAuth 2.0 (Passport.js). Session management is PostgreSQL-backed using `connect-pg-simple`, with `isAuthenticated` middleware for API route protection.
- **Real-time Interview Copilot:** Utilizes Web Speech API for live audio capture and continuous speech recognition. Gemini 2.5 Pro provides instant response suggestions, with optimized prompt design for concise, actionable feedback.
- **Job Search Integration:** Integrates with the Adzuna API for global job searches across 16 countries, matching jobs based on CV profiles and location filtering, and providing relevance scores.
- **AI-Powered CV Creator:** Two-column interface with form inputs (left) and resizable preview panel (right). Generates professional CVs in Word (.docx) format using Gemini 2.5 Pro with automatic photo embedding. Features include:
  - Dual-endpoint architecture: `/api/generate-cv` for text preview, `/api/create-cv` for .docx generation
  - Resizable panel layout using ResizablePanelGroup (vertical direction)
    - Top panel (default 52%, min 30%): CV preview in ScrollArea with formatted text
    - Draggable ResizableHandle: Visual separator allowing user to adjust panel sizes
    - Bottom panel (default 48%, min 40%): Fixed action buttons area (no scrollbar, no cut-off)
  - Instant visual feedback: Generate button shows loading spinner immediately when clicked (before async operations)
  - Intelligent text formatting: mixed-case name detection, section headers (ALL CAPS:), subsections with dates, field labels (Key: Value)
  - Download button: Shows "Generating..." state while .docx is being created, then enables download when ready
  - "Evaluate Resume" button: Seamless workflow integration
    - Stores CV in sessionStorage and redirects to home
    - Dashboard opens automatically
    - CV auto-populates in gap analysis textarea
    - User-friendly toast notification guides next step
  - Photo validation and embedding (120x120 dimensions) with graceful error handling
  - Advanced markdown removal and post-processing for clean professional formatting
  - Memory management: blob URL revocation after download to prevent memory leaks
  - Error handling: clear preview state and user notification on API failures
  - Space-efficient design: Card height based on viewport (calc(100vh-12rem)), user can resize preview area to reduce screen space usage

### System Design Choices
The system is designed for high performance through parallel AI execution and optimized prompts. It features comprehensive error handling, robust authentication mechanisms, and a multilingual interface with automatic language detection and manual switching. The modular architecture facilitates scalability and maintainability.

## External Dependencies

### AI Services
- **Google Gemini 2.5 Pro**: Primary LLM for all AI features.
- **Replit's AI Integrations service**: Proxy for Gemini API.

### Third-party APIs
- **Adzuna API**: For global job search integration.

### Databases & ORM
- **Neon Serverless PostgreSQL**: Cloud-native database.
- **Drizzle ORM**: Type-safe ORM for database interactions.

### Authentication Providers
- **Replit OIDC**: For seamless Replit user authentication.
- **LinkedIn OAuth 2.0**: For professional profile integration.

### UI Component Libraries
- **shadcn/ui**: Component library based on Radix UI and Tailwind CSS.
- **Radix UI**: Unstyled, accessible primitives.
- **Lucide React**: Icon library.
- **cmdk**: Command palette component.

### Frontend Libraries
- **React**: Frontend framework.
- **Vite**: Build tool.
- **Wouter**: Client-side router.
- **TanStack Query (React Query)**: Server state management.
- **React Hook Form**: Form management with Zod validation.
- **date-fns**: Date manipulation library.

### Backend Libraries
- **Express.js**: Backend web framework.
- **Passport.js**: Authentication middleware.
- **connect-pg-simple**: PostgreSQL session store.
- **express-session**: Session management.

### Development Tools
- **TypeScript**: For full-stack type safety.
- **Zod**: Schema validation.
- **PostCSS with Autoprefixer**: CSS processing.
- **Tailwind CSS**: Utility-first styling.