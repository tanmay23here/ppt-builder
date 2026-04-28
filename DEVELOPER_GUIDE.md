# AI Powered Presentation Builder - DEVELOPER GUIDE

## Table of Contents

1. [Code Structure](#code-structure)
2. [Development Workflow](#development-workflow)
3. [Setting Up Development Environment](#setting-up-development-environment)
4. [Key Concepts & Patterns](#key-concepts--patterns)
5. [Working with Database](#working-with-database)
6. [API Development](#api-development)
7. [Component Development](#component-development)
8. [State Management](#state-management)
9. [Testing Guide](#testing-guide)
10. [Debugging & Troubleshooting](#debugging--troubleshooting)
11. [Performance Tips](#performance-tips)
12. [Security Best Practices](#security-best-practices)
13. [Contributing Guidelines](#contributing-guidelines)

---

## Code Structure

### Directory Hierarchy

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes (public)
│   │   ├── callback/             # OAuth callback handler
│   │   ├── sign-in/              # Sign-in page
│   │   └── sign-up/              # Sign-up page
│   │
│   ├── (protected)/              # Protected routes (authenticated)
│   │   ├── (pages)/              # Main application pages
│   │   │   ├── dashboard/        # User dashboard
│   │   │   ├── projects/         # Projects list/management
│   │   │   └── settings/         # User settings
│   │   │
│   │   └── presentation/         # Presentation editor
│   │       ├── [id]/             # Individual presentation
│   │       └── layout.tsx        # Presentation layout
│   │
│   ├── api/                      # API Routes
│   │   ├── ai/                   # AI-related endpoints
│   │   │   ├── generate/         # Presentation generation
│   │   │   ├── generate-slide/   # Slide generation
│   │   │   └── route.ts          # AI route handler
│   │   │
│   │   ├── webhooks/             # Webhook handlers
│   │   │   ├── stripe/           # Stripe webhooks
│   │   │   └── lemon-squeezy/    # LemonSqueezy webhooks
│   │   │
│   │   ├── presentations/        # Presentation API
│   │   ├── projects/             # Project API
│   │   └── health/               # Health check
│   │
│   ├── fonts/                    # Custom fonts
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
│
├── actions/                      # Server Actions (Next.js)
│   ├── chatgpt.ts                # ChatGPT integration
│   ├── lemonSqueezy.ts           # LemonSqueezy integration
│   ├── project.ts                # Project management
│   ├── slideGenerator.ts         # Presentation generation logic
│   ├── stripe.ts                 # Stripe integration
│   └── user.ts                   # User management
│
├── components/                   # React Components
│   ├── global/                   # App-wide components
│   │   ├── Alert/                # Alert components
│   │   ├── Editor/               # Main editor component
│   │   ├── Navbar/               # Navigation
│   │   ├── Projects/             # Projects display
│   │   ├── Sidebar/              # Sidebar navigation
│   │   └── theme-preview/        # Theme selector
│   │
│   └── ui/                       # Base UI components
│       ├── button.tsx            # Button component
│       ├── card.tsx              # Card component
│       ├── dialog.tsx            # Dialog/Modal
│       ├── input.tsx             # Input field
│       ├── textarea.tsx          # Text area
│       └── ... (other base components from shadcn)
│
├── hooks/                        # Custom React Hooks
│   ├── use-mobile.tsx            # Mobile detection
│   └── use-toast.ts              # Toast notifications
│
├── lib/                          # Utilities & Helpers
│   ├── axios.ts                  # Axios instance
│   ├── constants.ts              # App constants
│   ├── iconsComponent.tsx        # Icon components
│   ├── prisma.ts                 # Prisma client
│   ├── slideComponents.ts        # Slide component definitions
│   ├── slideLayouts.ts           # Slide layout templates
│   ├── slideTypes.ts             # TypeScript types
│   ├── types.ts                  # Global types
│   └── utils.ts                  # Utility functions
│
├── provider/                     # React Providers
│   └── theme-provider.tsx        # Theme context provider
│
├── store/                        # State Management (Zustand)
│   ├── useCreativeAIStore.tsx    # Creative AI state
│   ├── usePromptStore.tsx        # Prompt input state
│   ├── useScratchStore.tsx       # Scratch work state
│   ├── useSlideStore.tsx         # Slide editing state
│   └── useStartScratchStore.tsx  # Initial state
│
└── middleware.ts                 # Next.js middleware

prisma/
└── schema.prisma                 # Database schema

public/                           # Static assets

```

---

## Development Workflow

### 1. Start Development Server

```bash
npm run dev
# or
bun run dev
```

Server runs at `http://localhost:3000`

### 2. Code Organization

**For a new feature:**

1. Create component in `src/components/`
2. Create server action in `src/actions/` if needed
3. Create API endpoint in `src/app/api/` if needed
4. Update store in `src/store/` if state needed
5. Add types in `src/lib/types.ts`
6. Create tests in `__tests__/` folder

### 3. Making Changes

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes
# ...

# Commit changes
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

---

## Setting Up Development Environment

### 1. Install Node Modules

```bash
npm install
# or
bun install
```

### 2. Setup Environment Variables

Create `.env.local`:

```env
# Copy from .env.example
```

### 3. Initialize Database

```bash
# Generate Prisma Client
npx prisma generate

# Create/Update database
npx prisma db push

# Seed data (optional)
npx prisma db seed
```

### 4. Configure IDE (VS Code)

**.vscode/settings.json:**

```json
{
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

### 5. TypeScript Configuration

Ensure `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "target": "es2020",
    "useDefineForClassFields": true,
    "lib": ["es2020", "dom", "dom.iterable"],
    "module": "esnext",
    "skipLibCheck": true,
    "strict": true,
    "esModuleInterop": true,
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## Key Concepts & Patterns

### 1. Server Actions

```typescript
// src/actions/example.ts
'use server'

import { prisma } from '@/lib/prisma';

export async function createPresentation(data: PresentationInput) {
  const session = await auth();
  if (!session) throw new Error('Unauthorized');
  
  const presentation = await prisma.project.create({
    data: {
      ...data,
      userId: session.user.id,
    },
  });
  
  return presentation;
}
```

**Usage in Component:**

```typescript
'use client'

import { createPresentation } from '@/actions/project';

export function CreateForm() {
  const [isLoading, setIsLoading] = useState(false);
  
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const result = await createPresentation(formData);
      // Success handling
    } catch (error) {
      // Error handling
    } finally {
      setIsLoading(false);
    }
  }
  
  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
}
```

### 2. API Routes

```typescript
// app/api/presentations/route.ts
import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const presentations = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json({ data: presentations });
  } catch (error) {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const body = await request.json();
    
    const presentation = await prisma.project.create({
      data: {
        ...body,
        userId,
      },
    });
    
    return NextResponse.json({ data: presentation }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create' }, { status: 400 });
  }
}
```

### 3. Zustand Store

```typescript
// src/store/useSlideStore.tsx
import { create } from 'zustand';
import { Slide } from '@/lib/types';

interface SlideState {
  slides: Slide[];
  currentSlideId: string | null;
  
  addSlide: (slide: Slide) => void;
  updateSlide: (id: string, updates: Partial<Slide>) => void;
  deleteSlide: (id: string) => void;
  setCurrentSlide: (id: string) => void;
}

export const useSlideStore = create<SlideState>((set) => ({
  slides: [],
  currentSlideId: null,
  
  addSlide: (slide) =>
    set((state) => ({
      slides: [...state.slides, slide],
    })),
  
  updateSlide: (id, updates) =>
    set((state) => ({
      slides: state.slides.map((slide) =>
        slide.id === id ? { ...slide, ...updates } : slide
      ),
    })),
  
  deleteSlide: (id) =>
    set((state) => ({
      slides: state.slides.filter((slide) => slide.id !== id),
    })),
  
  setCurrentSlide: (id) =>
    set({ currentSlideId: id }),
}));
```

**Usage:**

```typescript
function SlideComponent() {
  const slides = useSlideStore((state) => state.slides);
  const addSlide = useSlideStore((state) => state.addSlide);
  
  return (
    <div>
      {slides.map((slide) => (
        <div key={slide.id}>{slide.title}</div>
      ))}
      <button onClick={() => addSlide(newSlide)}>Add Slide</button>
    </div>
  );
}
```

### 4. React Components with TypeScript

```typescript
// src/components/SlideEditor.tsx
import React, { FC, ReactNode } from 'react';

interface SlideEditorProps {
  slideId: string;
  title: string;
  content: string;
  onUpdate: (updates: Partial<Slide>) => void;
  onDelete?: () => void;
  children?: ReactNode;
}

export const SlideEditor: FC<SlideEditorProps> = ({
  slideId,
  title,
  content,
  onUpdate,
  onDelete,
  children,
}) => {
  const [editTitle, setEditTitle] = React.useState(title);
  
  const handleSave = () => {
    onUpdate({ title: editTitle });
  };
  
  return (
    <div className="slide-editor">
      <input
        value={editTitle}
        onChange={(e) => setEditTitle(e.target.value)}
        onBlur={handleSave}
      />
      {children && <div className="slide-content">{children}</div>}
      {onDelete && <button onClick={onDelete}>Delete</button>}
    </div>
  );
};
```

---

## Working with Database

### 1. Prisma Schema

```prisma
// prisma/schema.prisma
model User {
  id                 String    @id @default(auto()) @map("_id") @db.ObjectId
  clerkId            String    @unique
  email              String    @unique
  name               String?
  profileImage       String?
  subscription       Boolean   @default(false)
  
  projects           Project[] @relation("OwnedProjects")
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt
}

model Project {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  title     String
  slides    Json?
  userId    String   @db.ObjectId
  user      User     @relation("OwnedProjects", fields: [userId], references: [id])
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@index([userId])
  @@index([createdAt])
}
```

### 2. Database Queries

```typescript
// Create
const project = await prisma.project.create({
  data: {
    title: 'My Project',
    userId: 'user_123',
    slides: [],
  },
});

// Read
const project = await prisma.project.findUnique({
  where: { id: 'project_123' },
});

// Update
const updated = await prisma.project.update({
  where: { id: 'project_123' },
  data: { title: 'Updated Title' },
});

// Delete
await prisma.project.delete({
  where: { id: 'project_123' },
});

// Find many
const projects = await prisma.project.findMany({
  where: { userId: 'user_123' },
  orderBy: { createdAt: 'desc' },
  take: 10,
});
```

### 3. Migrations

```bash
# Create migration
npx prisma migrate dev --name add_new_field

# Apply migration
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset
```

---

## API Development

### 1. RESTful Endpoint Pattern

```typescript
// app/api/projects/route.ts

// GET /api/projects
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  
  const projects = await prisma.project.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });
  
  return NextResponse.json({
    data: projects,
    pagination: { page, limit },
  });
}

// POST /api/projects
export async function POST(request: NextRequest) {
  const body = await request.json();
  const project = await prisma.project.create({ data: body });
  return NextResponse.json({ data: project }, { status: 201 });
}
```

### 2. Dynamic Routes

```typescript
// app/api/projects/[id]/route.ts

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
  });
  
  if (!project) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  
  return NextResponse.json({ data: project });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const project = await prisma.project.update({
    where: { id: params.id },
    data: body,
  });
  
  return NextResponse.json({ data: project });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.project.delete({
    where: { id: params.id },
  });
  
  return NextResponse.json({ success: true });
}
```

### 3. Error Handling

```typescript
// lib/errors.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

// app/api/projects/route.ts
export async function GET(request: NextRequest) {
  try {
    const projects = await prisma.project.findMany();
    return NextResponse.json({ data: projects });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
```

---

## Component Development

### 1. Creating a New Component

```typescript
// src/components/global/PresentationCard.tsx
'use client'

import React, { FC } from 'react';
import { Project } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface PresentationCardProps {
  presentation: Project;
  onEdit?: () => void;
  onDelete?: () => void;
}

export const PresentationCard: FC<PresentationCardProps> = ({
  presentation,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="card">
      <h3 className="text-lg font-semibold">{presentation.title}</h3>
      <p className="text-sm text-gray-600">{presentation.slides?.length || 0} slides</p>
      <div className="flex gap-2 mt-4">
        {onEdit && <Button onClick={onEdit}>Edit</Button>}
        {onDelete && <Button variant="secondary" onClick={onDelete}>Delete</Button>}
      </div>
    </div>
  );
};
```

### 2. Using Hooks

```typescript
// src/hooks/usePresentations.ts
import { useEffect, useState } from 'react';
import { Project } from '@/lib/types';

export function usePresentations(userId: string) {
  const [presentations, setPresentations] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    const fetchPresentations = async () => {
      try {
        const response = await fetch(`/api/presentations?userId=${userId}`);
        const data = await response.json();
        setPresentations(data.data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchPresentations();
  }, [userId]);
  
  return { presentations, isLoading, error };
}
```

---

## State Management

### Managing Global State with Zustand

```typescript
// src/store/useAppStore.tsx
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AppState {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  
  setTheme: (theme: 'light' | 'dark') => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set) => ({
        theme: 'light',
        sidebarOpen: true,
        
        setTheme: (theme) => set({ theme }),
        toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      }),
      {
        name: 'app-store',
      }
    )
  )
);
```

---

## Testing Guide

### Unit Tests

```typescript
// __tests__/lib/utils.test.ts
import { formatDate } from '@/lib/utils';

describe('formatDate', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-04-28');
    const formatted = formatDate(date);
    expect(formatted).toBe('April 28, 2024');
  });
});
```

### Component Tests

```typescript
// __tests__/components/SlideEditor.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { SlideEditor } from '@/components/SlideEditor';

describe('SlideEditor', () => {
  it('should render slide editor', () => {
    const mockUpdate = jest.fn();
    render(
      <SlideEditor
        slideId="1"
        title="Test Slide"
        content="Content"
        onUpdate={mockUpdate}
      />
    );
    
    expect(screen.getByDisplayValue('Test Slide')).toBeInTheDocument();
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

---

## Debugging & Troubleshooting

### 1. VS Code Debugging

**.vscode/launch.json:**

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev"],
      "console": "integratedTerminal"
    }
  ]
}
```

### 2. Network Debugging

```bash
# Monitor API calls
# Browser DevTools → Network tab

# or use curl
curl -H "Authorization: Bearer token" http://localhost:3000/api/presentations
```

### 3. Database Debugging

```bash
# Open Prisma Studio
npx prisma studio

# Check schema
npx prisma validate
```

### 4. Console Logging

```typescript
// Debug logs
console.log('Debug:', value);
console.error('Error:', error);
console.warn('Warning:', warning);

// Better approach: use logger
import { logger } from '@/lib/logger';
logger.info('User created', { userId, email });
```

---

## Performance Tips

### 1. Code Splitting

```typescript
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('@/components/HeavyComponent'), {
  loading: () => <div>Loading...</div>,
});
```

### 2. Image Optimization

```typescript
import Image from 'next/image';

<Image
  src={imageUrl}
  alt="Description"
  width={800}
  height={600}
  priority // Only for above-the-fold images
  placeholder="blur" // Shows blur while loading
/>
```

### 3. Memoization

```typescript
import { useMemo, useCallback } from 'react';

function Component({ items }) {
  const memoizedItems = useMemo(
    () => items.sort((a, b) => a.name.localeCompare(b.name)),
    [items]
  );
  
  const handleClick = useCallback((id) => {
    console.log(id);
  }, []);
}
```

---

## Security Best Practices

### 1. Protect Server Actions

```typescript
'use server'

import { auth } from '@clerk/nextjs/server';

export async function deletePresentation(id: string) {
  const { userId } = auth();
  if (!userId) throw new Error('Unauthorized');
  
  const presentation = await prisma.project.findUnique({ where: { id } });
  if (presentation?.userId !== userId) throw new Error('Forbidden');
  
  await prisma.project.delete({ where: { id } });
}
```

### 2. Validate Input

```typescript
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string(),
  slides: z.number().min(1).max(50),
});

export async function create(data: unknown) {
  const validated = createSchema.parse(data);
  // Use validated data
}
```

### 3. Environment Variables

```typescript
// Never log sensitive info
console.log(process.env.DATABASE_URL); // ❌ Bad

// Use .env.local for secrets
// Add .env.local to .gitignore
```

---

## Contributing Guidelines

### 1. Code Style

- Use TypeScript
- Follow existing project structure
- Use Prettier for formatting
- Use ESLint recommendations

### 2. Commit Messages

```
feat: add new feature
fix: fix bug
docs: update documentation
style: code style changes
refactor: refactor code
test: add tests
chore: update dependencies
```

### 3. Pull Requests

1. Create feature branch
2. Make changes with tests
3. Ensure all tests pass
4. Create PR with description
5. Address review comments
6. Merge after approval

---

**Last Updated:** April 2026  
**Developer Guide Version:** 1.0.0

