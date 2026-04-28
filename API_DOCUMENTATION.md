# AI Powered Presentation Builder - API DOCUMENTATION

## API Overview

**Base URL:** `https://api.preslider.com` (or `http://localhost:3000` for development)

**API Version:** v1.0

**Authentication:** Clerk JWT Token (Bearer token in Authorization header)

**Response Format:** JSON

**Content-Type:** `application/json`

---

## Authentication

### Authentication Header

All protected endpoints require the following header:

```
Authorization: Bearer {jwt_token}
```

The JWT token is automatically provided by Clerk authentication system.

### Getting Authentication Token

```typescript
// Client-side (React)
import { useAuth } from "@clerk/nextjs";

function MyComponent() {
  const { getToken } = useAuth();
  
  const token = await getToken();
  
  // Use token in API calls
  fetch('/api/endpoint', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
}
```

---

## Error Response Format

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Description of what went wrong",
    "details": {
      "field": "Additional information"
    }
  },
  "timestamp": "2024-04-28T10:30:00Z"
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Authentication token missing or invalid |
| `FORBIDDEN` | 403 | User doesn't have permission for this resource |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Presentation Endpoints

### 1. Generate Presentation

Generate a new presentation using AI.

**Endpoint:** `POST /api/presentations/generate`

**Authentication:** Required

**Request Body:**

```json
{
  "title": "Machine Learning Basics",
  "topic": "Introduction to Machine Learning algorithms and concepts",
  "numSlides": 10,
  "style": "professional",
  "tone": "formal",
  "language": "en",
  "templateId": "template-1"
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `title` | string | Yes | Presentation title |
| `topic` | string | Yes | Main topic or description |
| `numSlides` | number | Yes | Number of slides (1-50) |
| `style` | string | No | Style: "professional", "creative", "minimal", "academic" |
| `tone` | string | No | Tone: "formal", "casual", "technical", "conversational" |
| `language` | string | No | Language code (default: "en") |
| `templateId` | string | No | Template ID to use |

**Response:**

```json
{
  "success": true,
  "data": {
    "presentationId": "pres_65a1b2c3d4e5f6g7h8i9j0k",
    "title": "Machine Learning Basics",
    "slides": [
      {
        "id": "slide_1",
        "type": "title",
        "title": "Machine Learning Basics",
        "subtitle": "A Comprehensive Introduction",
        "content": "...",
        "layout": "title-slide"
      },
      {
        "id": "slide_2",
        "type": "content",
        "title": "What is Machine Learning?",
        "bulletPoints": [
          "Definition and overview",
          "Key concepts",
          "Real-world applications"
        ],
        "content": "..."
      }
    ],
    "metadata": {
      "createdAt": "2024-04-28T10:30:00Z",
      "generatedAt": "2024-04-28T10:30:05Z",
      "generationTime": "5.2s",
      "slideCount": 10,
      "templateUsed": "professional-light"
    }
  }
}
```

**cURL Example:**

```bash
curl -X POST http://localhost:3000/api/presentations/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "AI Introduction",
    "topic": "Understanding Artificial Intelligence",
    "numSlides": 8,
    "style": "professional"
  }'
```

**Error Response:**

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "numSlides must be between 1 and 50"
  }
}
```

---

### 2. Get Presentation

Retrieve a specific presentation.

**Endpoint:** `GET /api/presentations/:presentationId`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "pres_65a1b2c3d4e5f6g7h8i9j0k",
    "title": "Machine Learning Basics",
    "topic": "...",
    "slides": [...],
    "metadata": {...},
    "owner": {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "createdAt": "2024-04-28T10:30:00Z",
    "updatedAt": "2024-04-28T10:30:00Z"
  }
}
```

---

### 3. Update Presentation

Update presentation content or metadata.

**Endpoint:** `PUT /api/presentations/:presentationId`

**Authentication:** Required

**Request Body:**

```json
{
  "title": "Updated Title",
  "slides": [...],
  "templateId": "template-2",
  "metadata": {
    "themeName": "dark",
    "modified": true
  }
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "pres_65a1b2c3d4e5f6g7h8i9j0k",
    "title": "Updated Title",
    "updatedAt": "2024-04-28T11:00:00Z"
  }
}
```

---

### 4. List Presentations

Get all presentations for the current user.

**Endpoint:** `GET /api/presentations`

**Authentication:** Required

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10, max: 100) |
| `sort` | string | Sort by: "created", "updated", "title" |
| `order` | string | Order: "asc" or "desc" |
| `search` | string | Search in title and topic |

**Response:**

```json
{
  "success": true,
  "data": {
    "presentations": [
      {
        "id": "pres_1",
        "title": "Machine Learning",
        "topic": "...",
        "createdAt": "2024-04-28T10:30:00Z",
        "slideCount": 10,
        "lastModified": "2024-04-28T11:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 42,
      "totalPages": 5
    }
  }
}
```

---

### 5. Delete Presentation

Delete (soft delete) a presentation.

**Endpoint:** `DELETE /api/presentations/:presentationId`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "message": "Presentation deleted successfully"
}
```

---

### 6. Restore Presentation

Restore a soft-deleted presentation.

**Endpoint:** `POST /api/presentations/:presentationId/restore`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "pres_...",
    "restored": true
  }
}
```

---

## Slide Endpoints

### 1. Generate Slide

Generate content for a single slide.

**Endpoint:** `POST /api/slides/generate`

**Authentication:** Required

**Request Body:**

```json
{
  "presentationId": "pres_...",
  "slideNumber": 3,
  "slideType": "content",
  "title": "Key Concepts",
  "context": "Previous slides content for context",
  "topic": "Machine Learning"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "slide_3",
    "content": "Generated HTML content",
    "bulletPoints": [
      "Point 1",
      "Point 2",
      "Point 3"
    ],
    "suggestedTitle": "Key Concepts",
    "generationTime": "2.3s"
  }
}
```

---

### 2. Update Slide

Update a specific slide.

**Endpoint:** `PUT /api/slides/:slideId`

**Authentication:** Required

**Request Body:**

```json
{
  "title": "Updated Title",
  "content": "Updated content",
  "bulletPoints": ["Point 1", "Point 2"],
  "layout": "title-content"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "slide_...",
    "updated": true,
    "updatedAt": "2024-04-28T11:05:00Z"
  }
}
```

---

### 3. Delete Slide

Delete a slide from presentation.

**Endpoint:** `DELETE /api/slides/:slideId`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "message": "Slide deleted successfully"
}
```

---

## Template Endpoints

### 1. List Templates

Get available templates.

**Endpoint:** `GET /api/templates`

**Authentication:** Not required (public endpoint)

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `theme` | string | Filter by theme |

**Response:**

```json
{
  "success": true,
  "data": {
    "templates": [
      {
        "id": "template-1",
        "name": "Professional Light",
        "category": "professional",
        "theme": "light",
        "preview": "image_url",
        "colors": ["#000", "#FFF", "#0066CC"],
        "fonts": ["Roboto", "Open Sans"]
      },
      {
        "id": "template-2",
        "name": "Dark Elegance",
        "category": "business",
        "theme": "dark",
        "preview": "image_url",
        "colors": ["#1a1a1a", "#FFF", "#FFD700"]
      }
    ],
    "total": 25
  }
}
```

---

### 2. Get Template Details

Get detailed template information.

**Endpoint:** `GET /api/templates/:templateId`

**Authentication:** Not required

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "template-1",
    "name": "Professional Light",
    "description": "Professional template with light theme",
    "category": "professional",
    "theme": "light",
    "layouts": [
      {
        "id": "layout-title",
        "name": "Title Slide",
        "components": [...]
      },
      {
        "id": "layout-content",
        "name": "Content Slide",
        "components": [...]
      }
    ],
    "colors": [...],
    "fonts": [...],
    "preview": "..."
  }
}
```

---

## Export Endpoints

### 1. Export to PowerPoint

Export presentation to PPTX format.

**Endpoint:** `POST /api/export/powerpoint`

**Authentication:** Required

**Request Body:**

```json
{
  "presentationId": "pres_...",
  "includeNotes": true,
  "format": "pptx"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://cdn.example.com/exports/pres_123.pptx",
    "expiresIn": 3600,
    "fileSize": "2.5MB"
  }
}
```

---

### 2. Export to PDF

Export presentation to PDF format.

**Endpoint:** `POST /api/export/pdf`

**Authentication:** Required

**Request Body:**

```json
{
  "presentationId": "pres_...",
  "quality": "high",
  "includeNotes": false
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://cdn.example.com/exports/pres_123.pdf",
    "fileSize": "1.8MB"
  }
}
```

---

### 3. Export to HTML

Export presentation for web viewing.

**Endpoint:** `POST /api/export/html`

**Authentication:** Required

**Request Body:**

```json
{
  "presentationId": "pres_..."
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "htmlUrl": "https://preslider.com/view/pres_123",
    "embedCode": "<iframe src=\"...\"></iframe>"
  }
}
```

---

## User Endpoints

### 1. Get Current User Profile

Get logged-in user's profile.

**Endpoint:** `GET /api/users/me`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "user_...",
    "name": "John Doe",
    "email": "john@example.com",
    "profileImage": "url",
    "subscription": {
      "plan": "premium",
      "expiresAt": "2024-12-31",
      "features": ["unlimited-presentations", "export-pdf"]
    },
    "stats": {
      "totalPresentations": 15,
      "totalSlides": 120
    }
  }
}
```

---

### 2. Update User Profile

Update user profile information.

**Endpoint:** `PUT /api/users/me`

**Authentication:** Required

**Request Body:**

```json
{
  "name": "Jane Doe",
  "profileImage": "url"
}
```

---

## Webhook Endpoints

### 1. Stripe Webhook

Handle Stripe payment events.

**Endpoint:** `POST /api/webhooks/stripe`

**Headers:**

```
stripe-signature: t=timestamp,v1=signature
```

**Events Handled:**

- `payment_intent.succeeded`
- `invoice.payment_succeeded`
- `subscription.updated`

---

### 2. LemonSqueezy Webhook

Handle LemonSqueezy payment events.

**Endpoint:** `POST /api/webhooks/lemon-squeezy`

**Events Handled:**

- `order_created`
- `order_refunded`
- `subscription_created`
- `subscription_updated`

---

## Rate Limiting

### Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| Generate Presentation | 10/hour | Per user |
| Export | 20/hour | Per user |
| List | 100/minute | Per user |
| API Overall | 1000/hour | Per user |

### Rate Limit Headers

```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 9
X-RateLimit-Reset: 1682688000
```

---

## Pagination

### Standard Pagination

All list endpoints support pagination:

```
?page=1&limit=10&sort=created&order=desc
```

**Response Includes:**

```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## Filtering & Searching

### Search

```
GET /api/presentations?search="machine learning"
```

### Filtering

```
GET /api/presentations?theme=dark&category=business
```

### Sorting

```
GET /api/presentations?sort=created&order=desc
```

---

## Examples

### Example 1: Generate and Export Presentation

```javascript
// Step 1: Generate presentation
const generateResponse = await fetch('/api/presentations/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    title: 'AI Introduction',
    topic: 'Understanding AI',
    numSlides: 10,
    style: 'professional'
  })
});

const { data } = await generateResponse.json();
const presentationId = data.presentationId;

// Step 2: Export to PPTX
const exportResponse = await fetch('/api/export/powerpoint', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    presentationId: presentationId
  })
});

const { data: exportData } = await exportResponse.json();
console.log('Download URL:', exportData.downloadUrl);
```

### Example 2: Update Slide Content

```javascript
const updateResponse = await fetch('/api/slides/slide_123', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    title: 'New Title',
    content: 'Updated content',
    bulletPoints: ['Point 1', 'Point 2']
  })
});
```

---

## Best Practices

1. **Always include error handling** for API calls
2. **Use pagination** for list endpoints with large datasets
3. **Cache responses** to reduce API calls
4. **Implement retry logic** for failed requests
5. **Use appropriate HTTP methods** (GET, POST, PUT, DELETE)
6. **Include request timeouts** (30 seconds recommended)
7. **Log important events** for debugging
8. **Test with multiple scenarios** before production

---

## Support

- **API Status:** [status.preslider.com](https://status.preslider.com)
- **Issues:** [GitHub](https://github.com/yourusername/ppt-builder/issues)
- **Email:** api-support@preslider.com

---

**Last Updated:** April 2026  
**API Version:** 1.0.0

