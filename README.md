# DevFlow Board

A full-stack **Task & Sprint Kanban Board** built with **.NET 10 Web API** and **React 19 + TypeScript + Vite**.

🌐 **Live Demo (GitHub Pages):** https://sametky192.github.io/devflow-board/  
*(Runs automatically in browser `localStorage` demo mode on static hosting; connects to the .NET 10 API when run locally or via Docker.)*

> **In progress:** DevFlow is being grown into a Teams-style collaboration workspace (teams, channels, chat, calendar) over a 7-day plan — see [docs/ROADMAP.md](docs/ROADMAP.md). Days 1–2 (design system, workspace shell, data layer with teams, channels, members and presence) are done.

## Features

- **Teams & Channels**: create teams and public/private channels, member lists with presence, editable profile and status, persisted in `localStorage` behind a `WorkspaceRepository` interface
- **Workspace Shell**: app rail, team/channel sidebar, global search (`/`), new-task shortcut (`N`), light/dark theme, mobile bottom navigation
- **5-Stage Kanban Workflow**: `Backlog` → `To Do` → `In Progress` → `In Review` → `Done`
- **Drag-and-Drop + Quick Actions**: Smooth HTML5 drag-and-drop transitions with optimistic UI updates and directional quick-move controls
- **Sprint Management**: Switch between active and upcoming sprints with real-time completion progress & story point metrics
- **Live Filtering**: Filter tasks by keyword (title, description, assignee, tag) and priority (`Low`, `Medium`, `High`, `Critical`)
- **Thread-Safe Backend**: `InMemoryBoardStore` protected by .NET `Lock` with DataAnnotations validation and string-serialized enums
- **Container Ready**: Multi-stage Dockerfiles for ASP.NET Core and Nginx-backed Vite SPA

## Architecture

```
devflow-board/
├── backend/
│   ├── DevFlow.slnx
│   ├── Dockerfile
│   ├── DevFlow.Api/
│   │   ├── Controllers/      # TasksController, SprintsController
│   │   ├── Models/           # BoardTask, Sprint, DTOs, BoardSummary
│   │   ├── Services/         # IBoardStore, InMemoryBoardStore
│   │   └── Program.cs        # DI, CORS, JSON enum serialization, /api/health
│   └── DevFlow.Tests/        # xUnit + FluentAssertions test suite
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── src/
│   │   ├── api/              # Typed fetch client (boardApi.ts)
│   │   ├── components/       # HeaderStats, FilterBar, KanbanColumn, TaskCard, CreateTaskModal
│   │   ├── styles/           # Dark-mode CSS design system
│   │   ├── types/            # TypeScript contracts
│   │   └── App.tsx
└── docker-compose.yml
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/sprints` | List all sprints |
| `POST` | `/api/sprints` | Create a new sprint |
| `PATCH` | `/api/sprints/{id}/activate` | Set active sprint |
| `GET` | `/api/sprints/summary?sprintId=...` | Sprint task & story point metrics |
| `GET` | `/api/tasks?sprintId=...&status=...&priority=...&search=...` | List & filter tasks |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/{id}` | Update an existing task |
| `PATCH` | `/api/tasks/{id}/move` | Move task to another Kanban column |
| `DELETE` | `/api/tasks/{id}` | Delete a task |

## Running Locally

### 1. Backend (.NET 10)

```bash
cd backend
dotnet test
dotnet run --project DevFlow.Api --urls http://localhost:5000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://localhost:5000`.

### 3. Docker Compose

```bash
docker compose up --build
```
