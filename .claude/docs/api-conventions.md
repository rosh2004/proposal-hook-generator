# API Conventions

## REST Endpoints

Follow RESTful naming:
- `GET /api/proposals` — List proposals
- `GET /api/proposals/:id` — Get single proposal
- `POST /api/proposals` — Create proposal
- `PATCH /api/proposals/:id` — Update proposal
- `DELETE /api/proposals/:id` — Delete proposal

## Request/Response Format

All requests and responses use JSON. All are validated with Zod schemas.

### Success Response
```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 100
  }
}
```

### Error Response
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error message",
    "details": [
      { "field": "title", "message": "Title is required" }
    ]
  }
}
```

## Error Codes

| HTTP Status | Code | When |
|-------------|------|------|
| 400 | VALIDATION_ERROR | Invalid input |
| 401 | UNAUTHORIZED | Not authenticated |
| 403 | FORBIDDEN | Not authorized |
| 404 | NOT_FOUND | Resource doesn't exist |
| 409 | CONFLICT | Duplicate or conflict |
| 500 | INTERNAL_ERROR | Server error |

## Validation

- Validate ALL inputs with Zod at the API boundary
- Validate ALL API responses on the client with Zod
- Share Zod schemas between client and server when possible

## API Client

Use the API client from `src/lib/api-client.ts` (create during first API feature):
- Automatic error handling
- Auth token injection
- Base URL configuration
- Response type inference with Zod

## TanStack Query Conventions

- Query keys: `[resource, ...params]` e.g. `['proposals', { status: 'draft' }]`
- One hook per operation: `useProposals()`, `useCreateProposal()`
- Mutations invalidate related queries
- Optimistic updates for better UX where appropriate
