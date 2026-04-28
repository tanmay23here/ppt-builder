# AI Powered Presentation Builder - ARCHITECTURE & DESIGN PATTERNS

## System Architecture

### 1. Overall Architecture Pattern

This project follows a modern **Next.js Full-Stack Architecture** with the following layers:

#### Layer 1: Presentation Layer (Frontend)
- **Framework:** React 18+ with Next.js 14+
- **Technology:** TypeScript, Tailwind CSS, Radix UI
- **Responsibility:** User interface, user interactions, state management
- **Components:** React functional components with hooks

#### Layer 2: API Layer (Next.js Routes)
- **Framework:** Next.js API Routes
- **Technology:** TypeScript, Middleware
- **Responsibility:** Request handling, validation, authentication checks
- **Features:** Request parsing, error handling, response formatting

#### Layer 3: Business Logic Layer
- **Framework:** Server Actions, Custom Services
- **Technology:** TypeScript, Prisma
- **Responsibility:** Core application logic, data processing, AI integration
- **Patterns:** Factory Pattern, Service Pattern, Strategy Pattern

#### Layer 4: Data Access Layer (Prisma ORM)
- **Framework:** Prisma ORM
- **Technology:** MongoDB Driver
- **Responsibility:** Database queries, data transformation
- **Features:** Query builder, migrations, type safety

#### Layer 5: Database Layer
- **Technology:** MongoDB (NoSQL)
- **Responsibility:** Data persistence, indexing
- **Structure:** Document-based collections

---

## Design Patterns Used

### 1. **MVC Pattern (Modified)**
```
Model ← Prisma Schema (User, Project)
View  ← React Components
Controller ← Server Actions & API Routes
```

### 2. **Service Layer Pattern**
```typescript
// Example: SlideGeneratorService
class SlideGeneratorService {
  async generateSlides(topic: string, numSlides: number) {
    // Implementation
  }
}
```

### 3. **Repository Pattern (via Prisma)**
```typescript
// Data access abstraction
const USER_REPO = prisma.user;
const PROJECT_REPO = prisma.project;
```

### 4. **Factory Pattern**
```typescript
// Creates templates dynamically
const templateFactory = {
  create(type: string) {
    // Returns appropriate template
  }
};
```

### 5. **Observer Pattern**
```typescript
// Zustand stores act as observers
useSlideStore.subscribe((state) => {
  // React to state changes
});
```

### 6. **Singleton Pattern**
```typescript
// Prisma client is a singleton
export const prisma = new PrismaClient();
```

---

## File Organization Strategy

### src/app/ - Routing & Pages
```
(auth)/                 → Authentication routes (public)
(protected)/            → Protected routes (authenticated users)
api/                    → API endpoints
```

### src/components/ - Reusable Components
```
global/                 → Shared across app
ui/                     → Base UI components (from shadcn)
```

### src/actions/ - Server-side Logic
```
Server Actions (Next.js 13+): Direct backend calls from components
- Never expose sensitive data
- Type-safe server communication
- Automatic error handling
```

### src/lib/ - Utilities & Helpers
```
utility functions        → Reusable code
type definitions        → TypeScript types
constants               → App constants
```

### src/store/ - State Management
```
Zustand stores          → Global state
- Lightweight alternative to Redux
- Persistent state options
- DevTools integration
```

---

## Data Flow Architecture

### Presentation Generation Flow

```
┌─────────────────────────────────────┐
│ 1. User Submits Form                │
│    (Topic, Style, Number of Slides) │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 2. Validation (Client & Server)     │
│    - Input validation               │
│    - User authentication check      │
│    - Rate limiting                  │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 3. AI Service Integration           │
│    - Call Google Generative AI      │
│    - Generate outline               │
│    - Generate slide content         │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 4. Content Processing               │
│    - Parse AI response              │
│    - Extract slide data             │
│    - Format content                 │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 5. Template Application             │
│    - Select template based on style │
│    - Apply styling                  │
│    - Generate HTML/CSS              │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 6. Database Storage                 │
│    - Save to MongoDB                │
│    - Store project metadata         │
│    - Create backup                  │
└────────────┬────────────────────────┘
             │
             ▼
┌─────────────────────────────────────┐
│ 7. Response to Client               │
│    - Send presentation data         │
│    - Update UI state                │
│    - Display preview                │
└─────────────────────────────────────┘
```

---

## Technology Stack Deep Dive

### Frontend Stack

**React Ecosystem:**
- React Hooks: useState, useContext, useReducer, useEffect
- Custom Hooks in `src/hooks/`
- Performance optimization: React.memo, useCallback, useMemo

**State Management:**
```typescript
// Zustand Store Example
import create from 'zustand';

export const useSlideStore = create((set) => ({
  slides: [],
  addSlide: (slide) => set((state) => ({
    slides: [...state.slides, slide]
  })),
}));
```

**Styling:**
- Tailwind CSS: Utility-first CSS
- CSS Variables: Theme customization
- Responsive Design: Mobile-first approach
- Dark Mode: Supported via theme provider

**UI Components:**
- Radix UI: Accessible components
- Custom Components: Built on top of Radix UI
- Component Props: Fully typed with TypeScript

### Backend Stack

**Next.js Features:**
```
App Router (src/app/)
├── File-based routing
├── Server Components (default)
├── Streaming SSR
└── API Routes (src/app/api/)

Server Actions
├── Direct RPC from Client Components
├── Type-safe
└── Automatic serialization

Middleware (src/middleware.ts)
├── Request processing
├── Authentication checks
├── Redirects & rewrites
```

**Database (Prisma + MongoDB):**
```typescript
// Prisma Client Initialization
import { PrismaClient } from '@prisma/client';

const prismaClientSingleton = () => {
  return new PrismaClient();
};

export const prisma = globalThis.prisma ?? prismaClientSingleton();
```

**Authentication (Clerk):**
- JWT-based authentication
- OAuth providers (Google, GitHub, etc.)
- User management dashboard
- Session management

**AI Integration:**
```typescript
// Google Generative AI
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });
```

---

## API Architecture

### Request/Response Pattern

```typescript
// Request Structure
{
  "method": "POST",
  "endpoint": "/api/ai/generate",
  "headers": {
    "Content-Type": "application/json",
    "Authorization": "Bearer {{token}}"
  },
  "body": {
    "topic": "Machine Learning",
    "numSlides": 10,
    "style": "professional"
  }
}

// Response Structure
{
  "status": "success",
  "data": {
    "presentationId": "65a1b2c3d4e5f6g7h8i9j0k",
    "slides": [...],
    "metadata": {...}
  },
  "message": "Presentation generated successfully"
}

// Error Response
{
  "status": "error",
  "code": "INVALID_INPUT",
  "message": "Topic is required",
  "details": {...}
}
```

### Middleware Chain

```
Request
  ↓
[1] Parser Middleware (JSON parsing)
  ↓
[2] Authentication Middleware (Clerk)
  ↓
[3] Validation Middleware (Input validation)
  ↓
[4] Rate Limiter (API rate limiting)
  ↓
[5] Route Handler
  ↓
Response
```

---

## Security Architecture

### Authentication & Authorization

```typescript
// Protect API Routes
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const { userId } = auth();
  
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  // Process request
}
```

### Environment Security

```
✓ Sensitive keys in .env.local (not in version control)
✓ Public/private key separation
✓ API key rotation support
✓ Webhook signature verification
✓ CORS configuration
```

### Data Security

```
✓ Password hashing (handled by Clerk)
✓ HTTPS only
✓ MongoDB encryption at rest
✓ User data isolation
✓ Audit logging
```

---

## Performance Optimization

### Frontend Optimization

```typescript
// Code Splitting
const Editor = dynamic(() => import('./Editor'), {
  loading: () => <div>Loading...</div>,
  ssr: false
});

// Image Optimization
<Image
  src={imageUrl}
  alt="Slide"
  width={800}
  height={600}
  priority
/>

// Memoization
const SlideComponent = React.memo(({ slide }) => {
  return <div>{slide.content}</div>;
});
```

### Backend Optimization

```typescript
// Database Query Optimization
const projects = await prisma.project.findMany({
  where: { userId },
  select: { id: true, title: true, createdAt: true },
  take: 10,
  orderBy: { createdAt: 'desc' }
});

// Caching
const cachedData = await redis.get('presentation:' + id);

// Pagination
const page = parseInt(query.page) || 1;
const skip = (page - 1) * pageSize;
```

### Infrastructure Optimization

```
✓ CDN for static assets
✓ Database indexing on frequently queried fields
✓ Server-side caching
✓ API response compression (gzip/brotli)
✓ Image optimization (WebP, AVIF formats)
```

---

## Error Handling Strategy

### Global Error Handler

```typescript
// Centralized error handling
class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string
  ) {
    super(message);
  }
}

// Usage
throw new AppError(400, "Invalid input", "INVALID_INPUT");
```

### Error Recovery

```typescript
// Graceful Degradation
try {
  const result = await expensiveOperation();
} catch (error) {
  // Fallback to default/cached value
  return fallbackValue;
}
```

---

## Scalability Considerations

### Horizontal Scaling

```
Database: MongoDB Atlas (auto-scaling)
Storage: Object Storage (Uploadcare)
CDN: CloudFlare/AWS CloudFront
Load Balancer: Vercel (automatic)
```

### Database Scaling

```
✓ Indexing strategy for large collections
✓ Query optimization
✓ Connection pooling
✓ Read replicas setup
✓ Archive old data
```

### Application Scaling

```
✓ Serverless deployment (Vercel)
✓ Auto-scaling edge functions
✓ Rate limiting per user
✓ Queue system for long-running tasks
✓ Caching layers
```

---

## Testing Architecture

### Unit Tests
```typescript
// Test individual functions
describe('slideGenerator', () => {
  it('should generate valid slides', () => {
    const result = generateSlides('Topic', 5);
    expect(result.length).toBe(5);
  });
});
```

### Integration Tests
```typescript
// Test API endpoints
describe('POST /api/ai/generate', () => {
  it('should create presentation', async () => {
    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ topic: 'AI' })
    });
    expect(response.status).toBe(200);
  });
});
```

### E2E Tests
```typescript
// Test user flows
describe('User creates presentation', () => {
  it('should complete full flow', async () => {
    // Sign in → Create → Generate → Export
  });
});
```

---

## Deployment Architecture

### Development Environment
```
Local: npm run dev
Port: 3000
Database: MongoDB Atlas (dev cluster)
```

### Production Environment
```
Platform: Vercel
Database: MongoDB Atlas (prod cluster)
CDN: Vercel Edge
Monitoring: Vercel Analytics
```

### CI/CD Pipeline

```
Push to main branch
  ↓
GitHub Actions
  ↓
[1] Lint (ESLint)
  ↓
[2] Type Check (TypeScript)
  ↓
[3] Test (Jest)
  ↓
[4] Build (Next.js)
  ↓
[5] Deploy to Vercel
```

---

## Monitoring & Logging

### Application Monitoring
```
✓ Error tracking (Sentry)
✓ Performance monitoring (Vercel Analytics)
✓ User analytics (Mixpanel/PostHog)
✓ API monitoring (API Analytics)
```

### Logging Strategy
```typescript
import { logger } from './lib/logger';

logger.info('Event occurred', { userId, action });
logger.error('Error occurred', { error, context });
```

---

This architecture ensures scalability, maintainability, type safety, and optimal performance.

