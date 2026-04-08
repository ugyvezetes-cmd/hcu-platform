# HCU Platform Frontend

A Next.js 14+ based public platform and authenticated portal for the Hungarian Carbon Unit (HCU) carbon credit certification system.

## Overview

The HCU platform is a comprehensive web application for managing carbon credit certification, project registration, verification, and apport (equity contribution) processes in compliance with the EU Carbon Removal Certification Framework (EU CRCF).

## Technology Stack

- **Framework**: Next.js 14+ with React 18+
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Authentication**: NextAuth
- **HTTP Client**: Axios
- **Localization**: next-intl (Hungarian)
- **Date Utils**: date-fns

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing page
│   │   ├── public/                    # Public pages
│   │   │   ├── layout.tsx
│   │   │   ├── registry/              # Project registry
│   │   │   ├── projects/              # Project details
│   │   │   ├── statistics/            # Statistics dashboard
│   │   │   ├── search/                # HCU search
│   │   │   └── about/                 # About page
│   │   ├── auth/                      # Authentication pages
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── portal/                    # Authenticated portal
│   │       ├── layout.tsx
│   │       ├── dashboard/             # Role-based dashboards
│   │       ├── projects/              # Project management
│   │       ├── verification/          # Verification management
│   │       ├── apport/                # Apport management
│   │       └── admin/                 # Admin panel
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx             # Navigation header
│   │   │   ├── Footer.tsx             # Footer
│   │   │   └── Sidebar.tsx            # Portal sidebar
│   │   ├── ui/                        # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Alert.tsx
│   │   │   ├── Spinner.tsx
│   │   │   ├── Tabs.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── charts/                    # Chart components (Recharts)
│   │   ├── forms/                     # Form components
│   │   └── tables/                    # Table components
│   ├── hooks/                         # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useProjects.ts
│   │   ├── useHcu.ts
│   │   └── useStatistics.ts
│   ├── lib/
│   │   ├── api.ts                     # Axios API client
│   │   ├── constants.ts               # Constants & enums
│   │   ├── formatters.ts              # Data formatting utilities
│   │   ├── validators.ts              # Zod validation schemas
│   │   └── utils.ts                   # Helper functions
│   ├── types/
│   │   ├── index.ts                   # Domain types & interfaces
│   │   └── api.ts                     # API request/response types
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
├── public/                            # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── postcss.config.js
├── next.config.js
├── .env.example
└── README.md
```

## Features

### Public Pages

- **Landing Page**: Hero section with statistics and feature highlights
- **Project Registry**: Searchable/filterable registry of all HCU projects
- **Project Details**: Detailed view of individual projects with verification history
- **Statistics Dashboard**: Charts and metrics about platform activity
- **HCU Search**: Real-time search for HCU units by serial number
- **About Page**: Information about the HCU system and legal basis

### Authentication

- Email/password login and multi-step registration
- Role-based access control (Project Developer, EKR Auditor, Könyvvizsgáló, Apportőr, Admin)
- User profile management
- Session management with NextAuth

### Portal (Authenticated)

#### Project Developer
- Create and manage projects
- Upload monitoring data
- Request verification
- View HCU balance
- Apport management

#### EKR Auditor
- Review assigned projects
- Document findings
- Complete verification reports
- Issue certificates

#### Könyvvizsgáló (Financial Auditor)
- Review apport valuations
- Approve transactions
- Document appraisals

#### Apportőr
- Manage apport records
- Track apport status
- Submit to company registry

#### Admin
- User management
- Project approvals
- System configuration
- Audit logs

## Installation & Setup

### Prerequisites

- Node.js 18+ (LTS)
- npm or yarn

### Getting Started

```bash
# Clone the repository
git clone <repository-url>
cd hcu-platform/frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Update .env.local with your API configuration
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Run development server
npm run dev

# Open http://localhost:3000 in your browser
```

### Environment Variables

See `.env.example` for all available configuration options:

- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXTAUTH_URL` - NextAuth URL (default: http://localhost:3000)
- `NEXTAUTH_SECRET` - Secret key for NextAuth

## Building for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Styling & Design

- **Colors**: HCU brand colors (primary green #1B5E20, accent orange #FF6F00)
- **Typography**: Inter font family
- **Spacing**: Tailwind CSS spacing scale
- **Responsive**: Mobile-first design approach
- **Accessibility**: WCAG 2.1 AA compliance

## Key Components

### UI Components

All reusable components are in `src/components/ui/` with full TypeScript support and Tailwind styling.

### Forms

Forms use React Hook Form with Zod validation:
- Login form
- Multi-step registration
- Project creation
- Verification forms
- Apport management

### Charts

Interactive charts powered by Recharts:
- Pie charts (sector distribution)
- Line charts (trends)
- Bar charts (comparisons)

## API Integration

The `src/lib/api.ts` module provides:
- Axios instance with interceptors
- Token-based authentication
- Error handling
- File uploads

## Validation

All forms use Zod schemas defined in `src/lib/validators.ts`:
- Type-safe form validation
- Client-side error messages in Hungarian
- Server-side validation through API

## Localization

- Default language: Hungarian
- All UI text in Hungarian
- Date/number formatting in Hungarian locale
- Hungarian sector and status labels

## Performance

- Server-side rendering with Next.js
- Code splitting and lazy loading
- Image optimization
- Font optimization with Inter

## Accessibility

- WCAG 2.1 AA compliance
- Semantic HTML
- ARIA labels and roles
- Keyboard navigation
- Focus management
- Screen reader support

## Development Guidelines

### Code Style

- Use TypeScript strict mode
- Consistent naming conventions
- Component-based architecture
- Functional components with hooks
- Custom hooks for logic

### Component Creation

1. Create component file in appropriate directory
2. Export as named export
3. Add TypeScript interfaces for props
4. Document component purpose
5. Ensure WCAG compliance

### Form Handling

1. Define Zod schema in `validators.ts`
2. Use React Hook Form with Zod resolver
3. Display server/validation errors
4. Handle loading states

## Deployment

The application is ready for deployment to:
- Vercel (recommended for Next.js)
- AWS Amplify
- Docker containers
- Traditional Node.js hosting

## Support & Documentation

For issues or questions:
1. Check the codebase documentation
2. Review the type definitions
3. Refer to Next.js documentation
4. Check API endpoint documentation

## License

Proprietary - All rights reserved

## Contact

Email: ugyvezetes@tendlerbaut.hu
