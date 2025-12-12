# Docker Setup Guide

## Quick Start

To start the entire application with Docker:

```bash
docker-compose up --build
```

This will:

- Build and start the Django backend on `http://localhost:8000`
- Build and start the React frontend on `http://localhost:3000`
- Create a shared network for communication between services
- Run database migrations automatically

## Individual Services

Start only backend:

```bash
docker-compose up backend
```

Start only frontend:

```bash
docker-compose up frontend
```

## Stopping Services

```bash
docker-compose down
```

To remove volumes as well:

```bash
docker-compose down -v
```

## Accessing Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Django Admin**: http://localhost:8000/admin

## Development

The volumes are mounted so changes to your code will be reflected:

- Frontend: Hot reload enabled
- Backend: Django development server auto-reloads

## Troubleshooting

If you encounter issues:

1. Rebuild containers:

   ```bash
   docker-compose up --build --force-recreate
   ```

2. Check logs:

   ```bash
   docker-compose logs backend
   docker-compose logs frontend
   ```

3. Access container shell:
   ```bash
   docker-compose exec backend sh
   docker-compose exec frontend sh
   ```
