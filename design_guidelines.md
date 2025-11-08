# AI Skill Accelerator - Design Guidelines

## Design Approach

**Hybrid Strategy**: Modern AI Product Aesthetic + Material Design Foundation

Drawing inspiration from:
- **Linear**: Clean dashboard layouts, sophisticated typography hierarchy
- **Notion**: Intuitive productivity interface patterns
- **ChatGPT/Midjourney**: Modern AI product aesthetics with subtle futuristic elements

**Core Principle**: Professional career tool with cutting-edge AI capabilities - balance credibility with innovation.

---

## Typography

**Font System**: Google Fonts via CDN
- **Primary**: Inter (UI, body text, data)
  - Headings: 600-700 weight
  - Body: 400-500 weight
- **Accent**: Space Grotesk (hero sections, feature titles)
  - Feature headers: 500-600 weight

**Scale**:
- Hero: text-5xl to text-6xl
- Section Headings: text-3xl to text-4xl
- Card Titles: text-xl to text-2xl
- Body: text-base
- Small/Meta: text-sm

---

## Layout System

**Spacing Primitives**: Tailwind units of **2, 4, 8, 12, 16**
- Micro spacing (gaps, padding): p-2, gap-4
- Component spacing: p-8, space-y-8
- Section spacing: py-12 (mobile), py-16 to py-24 (desktop)

**Containers**:
- Max-width: max-w-7xl for main content
- Forms/focused content: max-w-2xl
- Full-width sections: w-full with inner containment

**Grid Patterns**:
- Features: grid-cols-1 md:grid-cols-3 gap-8
- Analysis Results: grid-cols-1 lg:grid-cols-2 gap-12
- Skill Cards: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3

---

## Futuristic Gradient Treatment

**Application Strategy**:
1. **Hero Background**: Full-viewport gradient (subtle, professional)
2. **Accent Elements**: Gradient borders on cards (1-2px)
3. **Interactive States**: Subtle gradient overlays on hover
4. **Data Visualization**: Gradient progress bars/skill meters
5. **Glass Morphism**: Frosted glass effects on primary cards with gradient borders

**Gradient Placement**:
- Hero section background
- Primary CTA buttons (with blur backdrop)
- Skill level indicators
- Feature card borders (subtle)
- Dashboard section dividers

---

## Core Components

### Navigation
- Sticky header: backdrop-blur glass effect
- Logo + 4-5 nav links + CTA button
- Mobile: hamburger menu

### Hero Section (Full Viewport)
**Structure**:
- Centered content with max-w-4xl
- Headline (text-5xl md:text-6xl) + subtitle
- Two CTAs: "Upload CV" (primary gradient) + "See Demo" (ghost)
- Background: Abstract geometric pattern with gradient overlay
- Include floating UI elements mockup (screenshot of dashboard/analysis)

**Image**: Hero illustration showing abstract AI analysis visualization (CV document transforming into skill nodes/connections) - positioned right side on desktop, full-width on mobile

### Dashboard Layout
Three main sections accessible via tabs/navigation:
1. **Gap Analysis** 
2. **Interview Simulator**
3. **Real-time Copilot**

### Gap Analysis Interface

**Upload Section**:
- Drag-drop zone with dashed border (border-2 border-dashed)
- Icon: document upload (Heroicons)
- Target role input field below

**Results Display** (post-analysis):
- Summary card: Glass morphism with gradient border
- Two-column grid (lg:grid-cols-2):
  - Left: Hard Skills (2 cards)
  - Right: Soft Skills (3 cards)
- Each skill card:
  - Skill name (text-xl font-semibold)
  - Gap level indicator (gradient progress bar)
  - Recommended action (text-base, subtle background)

### Interview Simulator

**Layout**: Full-height split on desktop
- Left panel (40%): Question history timeline
- Right panel (60%): Current question + answer interface

**Components**:
- Question card: Elevated with shadow, numbered badge
- Answer input: Large textarea (min-h-40)
- Action buttons: "Record Answer" + "Next Question"
- Progress indicator: Step counter at top

### Real-time Copilot (The NBT)

**Interface**: Floating overlay panel (bottom-right or sidebar)
- Compact mode: Collapsed with pulsing indicator
- Expanded: 
  - Last question display (text-sm, muted)
  - User's answer preview
  - AI feedback chip (gradient background, text-sm, max 20 words)
  - Feedback types: "OK" (green accent) or improvement tip (amber accent)

---

## Supporting Components

**Cards**:
- Primary: Rounded corners (rounded-xl), shadow-lg, glass effect where appropriate
- Feature cards: p-8, hover lift effect (transform scale)

**Buttons**:
- Primary: Gradient background with backdrop-blur
- Secondary: Border only, hover gradient fill
- Ghost: Transparent with hover background
- Sizes: px-8 py-3 (large CTA), px-6 py-2 (standard)

**Forms**:
- Input fields: Border-2, focus ring with gradient accent
- Labels: text-sm font-medium, mb-2
- Textarea: min-h-32 for answers

**Icons**: Heroicons via CDN
- Feature section icons: 24px
- UI action icons: 20px
- Timeline markers: 16px

---

## Feature Sections (Marketing)

**5-Section Layout**:
1. Hero (described above)
2. How It Works (3-step process, grid-cols-1 md:grid-cols-3)
3. Core Features (Gap Analysis, Simulator, Copilot - grid-cols-1 lg:grid-cols-3)
4. Social Proof (2 testimonials, grid-cols-1 md:grid-cols-2)
5. CTA Section (centered, gradient background, max-w-3xl)

Each section: py-16 md:py-24, natural height (no forced viewport)

---

## Images

**Required Images**:
1. **Hero**: AI-powered career visualization (abstract nodes, skill connections, CV transformation) - 1200x800px minimum
2. **Feature Icons**: Use Heroicons for Gap Analysis (chart-bar), Interview (chat-bubble), Copilot (light-bulb)
3. **How It Works**: Simple UI mockup screenshots showing each step
4. **Testimonials**: Professional headshots (placeholder: 128x128 rounded-full)

---

## Accessibility

- All interactive elements: min 44px touch target
- Form labels: Explicitly associated
- Gradient text: Maintain 4.5:1 contrast ratio
- Focus states: Visible gradient ring
- ARIA labels for icon-only buttons

---

## Animation (Minimal)

- Hero: Subtle gradient animation (slow infinite)
- Cards: Hover lift (transform translate-y-1)
- Copilot feedback: Slide-in from bottom
- No scroll-triggered animations