# Taskflow: Task & Category Manager

A full-stack task manager built with a **Laravel REST API** (MySQL, Sanctum token auth) and a **React + TypeScript** single-page app (Vite, Tailwind CSS, AG Grid).

![Dashboard](docs/screenshots/dashboard.png)

| Validation errors | Login | Mobile |
| --- | --- | --- |
| ![Form errors](docs/screenshots/form-errors.png) | ![Login](docs/screenshots/login.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Laravel 13, PHP 8.x, Laravel Sanctum (API tokens) |
| Database | MySQL |
| Frontend | React 19 + TypeScript, Vite, Tailwind CSS v4 |
| Data grid | AG Grid Community |
| HTTP | Axios (with request/response interceptors) |
| API testing | Postman (collection in `postman/`) |

## Features

**Backend**
- `categories` and `tasks` tables with a real foreign key (`tasks.category_id → categories.id`)
- Eloquent relationships: `Category hasMany Task`, `Task belongsTo Category`
- Seeder with 4 categories, sample tasks and a demo user: testable immediately after seeding
- RESTful endpoints with filtering by `status` and `category_id`
- Validation with Form Request classes (`StoreTaskRequest`, `UpdateTaskRequest`, `LoginRequest`, `RegisterRequest`)
- API Resources for a consistent JSON shape; proper status codes (200, 201, 401, 404, 422, 429)
- Sanctum token authentication: register, login, logout; all task routes protected

**Frontend**
- Single-page app: login/register and the task dashboard on one page, switched by auth state
- Task list in **AG Grid**: title, description preview, category label, due date, status, actions; sorting and pagination
- Filters for status and category (sent to the API) and a quick search (client-side)
- Create/edit modal; category dropdown loaded from the API; **Laravel's 422 messages shown under each field**
- Quick actions: mark complete, edit, delete with confirmation
- Loading states, empty state, error banner with retry, toast feedback
- Summary cards (total / pending / in progress / completed)
- Responsive: sidebar on desktop, top bar and menu on mobile; less important grid columns hide on small screens

---

## Getting started

### Requirements
PHP 8.3+, Composer, MySQL 8+, Node.js 20+

### 1. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database, then set your credentials in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=task_manager
DB_USERNAME=root
DB_PASSWORD=
```

```bash
php artisan migrate --seed
php artisan serve          # http://127.0.0.1:8000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_BASE_URL=http://127.0.0.1:8000/api
npm run dev                # http://localhost:5173
```

### Demo login

| Email | Password |
| --- | --- |
| `user@example.com` | `password` |

---

## API reference

Base URL: `http://127.0.0.1:8000/api`. Send `Accept: application/json` on every request. Protected routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description | Success |
| --- | --- | --- | --- | --- |
| POST | `/register` | – | Create an account, returns a token | 201 |
| POST | `/login` | – | Log in, returns a token (rate limited: 6/min) | 200 |
| POST | `/logout` | ✓ | Revoke the current token | 200 |
| GET | `/user` | ✓ | Current user | 200 |
| GET | `/categories` | ✓ | List categories | 200 |
| GET | `/tasks` | ✓ | List tasks with category; optional `?status=` and `?category_id=` | 200 |
| POST | `/tasks` | ✓ | Create a task | 201 |
| PUT | `/tasks/{id}` | ✓ | Update a task (full or partial, e.g. status only) | 200 |
| DELETE | `/tasks/{id}` | ✓ | Delete a task | 200 |

**Error codes:** 401 (missing/invalid token), 404 (task not found), 422 (validation failed), 429 (too many login attempts).

### Response format

Success:
```json
{
  "message": "Task created successfully.",
  "data": {
    "id": 17,
    "title": "Prepare client proposal",
    "description": "Draft scope and pricing",
    "status": "pending",
    "due_date": "2026-12-20",
    "category": { "id": 1, "name": "Work" },
    "created_at": "2026-12-15T09:30:00+00:00",
    "updated_at": "2026-12-15T09:30:00+00:00"
  }
}
```

`GET /tasks` also returns summary counts for all tasks (not affected by filters):
```json
{ "data": [ ... ], "message": "Tasks retrieved successfully.",
  "meta": { "counts": { "total": 16, "pending": 4, "in_progress": 5, "completed": 7 } } }
```

Validation error (422):
```json
{
  "message": "The title field is required. (and 1 more error)",
  "errors": {
    "title": ["The title field is required."],
    "category_id": ["Please choose a category."]
  }
}
```

### Postman

Import `postman/TaskManager.postman_collection.json`. Run **Auth → Login** first: a post-response script saves the token to the collection, and every other request inherits it. The collection also includes the error cases (422, 404, 401).

---

## Design decisions

- **Status:** stored as a MySQL `enum` and mapped to a PHP `TaskStatus` enum (model cast + `Rule::enum` validation), mirrored in TypeScript as `TaskStatus`. One source of truth on each side.
- **"Overdue" is derived, not stored:** a task is overdue when its due date is before today (local time) and it isn't completed. Storing it would go stale every midnight.
- **Deleting a category** cascades to its tasks (`cascadeOnDelete`). <!-- change if you chose restrictOnDelete -->
- **`PUT` accepts partial updates:** `UpdateTaskRequest` uses `sometimes`, so the quick "mark complete" action sends only `{ "status": "completed" }`, while any field that *is* sent is still validated.
- **Filtering is server-side** (`?status=`, `?category_id=`, validated; uses `when()` and eager loading to avoid N+1 queries). **Search is client-side** (AG Grid quick filter) because it only refines data already loaded.
- **Consistent JSON:** API Resources for every task/category response; all `/api/*` errors are rendered as JSON (including a clean 404).
- **Delete returns 200 with a message** rather than 204, so the UI can show the API's own message.
- **Auth token in `localStorage`:** simple and standard for a token-based SPA. Trade-off: it is readable by JavaScript if the app had an XSS bug. For a same-domain production SPA, Sanctum's cookie-based SPA authentication would be more secure.
- **TypeScript types mirror the API Resources** (`src/types`), so a backend shape change shows up as compile errors.

## Project structure

```
task-manager/
├── backend/                 Laravel API
│   ├── app/Enums/           TaskStatus
│   ├── app/Http/Controllers/Api/
│   ├── app/Http/Requests/   Form Requests (validation)
│   ├── app/Http/Resources/  API Resources (JSON shape)
│   ├── app/Models/          Category, Task, User
│   └── database/            migrations, factories, seeders
├── frontend/                React + TypeScript SPA
│   └── src/
│       ├── api/             axios client + typed API functions
│       ├── context/         auth state (context + provider)
│       ├── components/      grid, cell renderers, modal, filters, layout
│       ├── views/           AuthView, TaskView
│       ├── types/           shared TypeScript types
│       └── utils/           formatting helpers
├── postman/                 Postman collection
└── docs/screenshots/
```

## What I'd improve next

- Server-side pagination (`paginate()` + AG Grid server-side row model) for large task lists
- Feature tests for the API (auth, validation, filters, 404)
- Task ownership per user (`user_id` on tasks + a Policy)
- Category management (create/rename/delete)
- Docker Compose setup for one-command start