# AI Prompt Library

A production-ready full-stack application for managing AI instructions and prompts, featuring real-time Redis view tracking.

## Architecture & Technology Stack

- **Frontend**: Angular 18 (Standalone components, Reactive Forms)
- **Backend**: Django (Pure Django Views without Django REST Framework)
- **Database**: PostgreSQL (Source of truth for prompt metadata)
- **Cache**: Redis (Source of truth for view persistence and counters)
- **DevOps**: Docker & Docker Compose

### Why Redis for `view_count`?

Redis was chosen to manage the `view_count` for prompts due to its **extreme performance with atomic counters (`INCR`)**. 
If a prompt goes viral and is viewed thousands of times per second, executing rapid `UPDATE` statements on a PostgreSQL row would result in high write contention, lock contention, and substantial DB load. By offloading this fast-moving counter to Redis, we maintain predictable performance, ensure atomic increments, and alleviate unneeded write queries to the persistent SQL store. When fetching a prompt via GET, the system reads directly from Redis for the current count.

## Setup Instructions

Ensure you have Docker and Docker Compose installed.

1. Clone or navigate to the repository directory.
2. Build and launch the containers:

```bash
docker-compose up --build
```

This single command will:
- Spin up PostgreSQL (`db`) and Redis (`redis`).
- Build and spin up the Django API (`backend`) running migrations perfectly on startup.
- Build and serve the Angular app (`frontend`).

3. Wait until you see `prompts_frontend` confirm successful compilation in the Docker output.
4. Open [http://localhost:4200](http://localhost:4200) to view the application UI.

## API Documentation

All backend endpoints are prefixed with `http://localhost:8000`.

### `GET /prompts/`
Retrieves a list of all prompts ordered from newest to oldest.
**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "Example Prompt",
    "complexity": 5,
    "created_at": "2023-11-20T10:00:00Z"
  }
]
```

### `POST /prompts/`
Creates a brand new prompt.
**Body**:
```json
{
  "title": "Creative Story",
  "content": "Write a sci-fi story about a rogue AI...",
  "complexity": 8
}
```
**Validation Constraints**:
- `title`: Min 3 characters
- `content`: Min 20 characters
- `complexity`: Integer between 1 and 10
**Response**: `201 Created` or `400 Bad Request` with error details.

### `GET /prompts/:id/`
Retrieves prompt details and increments the view counter in Redis.
**Response**: `200 OK`
```json
{
  "id": "uuid",
  "title": "Creative Story",
  "content": "Write a sci-fi story about a rogue AI...",
  "complexity": 8,
  "view_count": 1
}
```

## Trade-offs

- **No Django REST Framework (DRF)**: Requested strictly by the project requirements. While omitting DRF removes dependency bloat and proves pure Django competence, it results in custom boilerplates for JSON View handling, serialization, and manual error validation mapping that DRF otherwise streamlines cleanly out-of-the-box.
- **Data Persistence for Views**: The view_count currently lives strictly in Redis. Since Redis is an in-memory cache, catastrophic container recreation might drop view counts unless a volume is attached or we synchronize Redis state to PostgreSQL asynchronously via celery/cron tasks.
- **Frontend Containerization Setup**: Built on Alpine Node using standard ng serve setup for developmental hot-reloading purposes. For absolute tight production deployment, a multi-stage approach wrapping an NGINX layer over built `/dist/` files would be optimal.
