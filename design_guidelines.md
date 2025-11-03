# Design Guidelines: Costume Voting Application

## Design Approach

**Selected Approach:** Modern Clean Design System with Visual Emphasis

This application balances utility (forms, data, voting) with visual-rich content (costume photos). We'll use a clean, organized design system that elevates the photo content while maintaining excellent usability for forms and dashboards.

**Key Design Principles:**
- Photo-First: Costume images are the stars; generous sizing and elegant carousels
- Clear Hierarchy: Distinct visual separation between admin and voting interfaces
- Scannable Content: Easy-to-navigate campaign lists and voting options
- Data Clarity: Simple, readable result visualizations

## Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - UI, body text, forms
- Display: 'Plus Jakarta Sans' (Google Fonts) - Headings, campaign names

**Type Scale:**
- Page Titles: text-4xl font-bold (Campaign names, "Minhas Campanhas")
- Section Headers: text-2xl font-semibold
- Card Titles: text-xl font-semibold
- Body/Labels: text-base
- Helper Text: text-sm
- Button Text: text-base font-medium

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, and 16
- Component padding: p-6 or p-8
- Section spacing: space-y-8 or space-y-12
- Card gaps: gap-6
- Form field spacing: space-y-4

**Container Strategy:**
- Main content: max-w-7xl mx-auto px-4
- Forms: max-w-2xl mx-auto
- Dashboard: max-w-6xl mx-auto

## Component Library

### Navigation & Header
- Top navigation bar with app logo/name "Votação de Fantasias"
- Height: h-16
- Admin indicator badge when on admin routes
- Sticky positioning (sticky top-0)

### Campaign List (Home Page)
- Grid layout: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Campaign cards with elevation shadow-lg
- Each card displays: campaign name, operation, date, status badge
- Prominent "Nova Campanha" button (floating action button or top-right)
- Card hover effect: slight scale and deeper shadow
- Quick action icons: admin link (gear), voting link (share), results view (chart)

### Campaign Creation Form
- Single column layout max-w-2xl
- Grouped sections with visual separation
- Basic Info section: name, operation (textarea), date picker, voting mode (radio buttons with icons)
- Photo Upload section: Three distinct option cards (A, B, C)
- Each option card contains:
  - Option label (large, bold)
  - Multiple file input with preview thumbnails
  - Image count indicator (e.g., "3/5 fotos")
  - Drag-and-drop zone styling
- Action buttons: Cancel (secondary) and "Criar Campanha" (primary, prominent)

### Voting Page (Public Interface)
- Hero section with campaign name: text-5xl font-bold, centered, py-12
- Voter info card: Centered, max-w-md, elevated shadow
- Input field for name: Large, friendly styling
- Voting options grid: grid grid-cols-1 lg:grid-cols-3 gap-8
- Option cards: Full-width, prominent
- Each option includes:
  - Photo carousel (full-bleed within card)
  - Option label below carousel
  - Radio button (single vote) or checkbox (multiple votes)
  - Clear visual selected state (border highlight, checkmark)
- Submit button: Extra large, sticky bottom bar on mobile

### Photo Carousel Component
- Modern carousel with smooth transitions
- Navigation: Arrow buttons on hover (desktop), swipe gestures (mobile)
- Aspect ratio: 4:3 or 3:4 (optimized for costume photos)
- Indicators: Dot navigation below image
- Image sizing: object-cover to fill space elegantly
- Lightbox capability: Click to view full-size

### Dashboard (Admin Results)
- Split layout: Sidebar with campaign info, main area with results
- Result cards for each option showing:
  - Thumbnail carousel preview
  - Vote count (large, prominent number)
  - Horizontal bar chart showing percentage
  - Voter list (expandable)
- Overall stats at top: Total votes, unique voters, completion rate
- Export results button
- Bar chart colors: Gradient fills for visual interest

### Form Elements
- Input fields: Rounded corners (rounded-lg), border, focus ring
- Labels: Above inputs, font-medium
- Buttons: Rounded-lg, padding px-6 py-3
- Primary button: Solid fill, bold text
- Secondary button: Outline style
- File upload zones: Dashed border, rounded corners, hover state
- Radio/Checkbox: Large clickable areas (min 44x44px)

### Cards & Containers
- Standard card: rounded-xl, shadow-md, p-6
- Elevated card (featured): rounded-xl, shadow-xl, p-8
- Background: Subtle texture or solid

### Icons
- Use Heroicons (outline style for navigation, solid for selected states)
- Icon size: w-5 h-5 for inline, w-8 h-8 for prominent features
- Color: Match text hierarchy

## Images

**Photo Strategy:**
- No hero images needed (application is photo-content driven)
- All images are user-uploaded costume photos
- Display priority: Large, prominent carousels (minimum 400px height on desktop)
- Thumbnail previews: 120px square in upload interface
- Full-size viewing: Lightbox modal on click

**Image Placement:**
- Campaign cards: Small preview thumbnail (80px)
- Voting page: Full carousel per option (600px+ width)
- Dashboard: Medium carousel preview (300px width)
- Upload interface: Grid of thumbnails with add button

**Accessibility:**
- All costume photos must have alt text (generated or user-provided)
- Carousel controls keyboard navigable
- Focus states on all interactive elements

This design creates a visually engaging, easy-to-use voting platform that showcases costume photos beautifully while maintaining excellent usability for creating campaigns and reviewing results.