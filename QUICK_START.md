# 🚀 Quick Start Guide

Get the Leads Management API up and running in 5 minutes!

## Prerequisites
- Docker & Docker Compose installed
- Git installed

## Step-by-Step Setup

### 1. Clone & Navigate
```bash
git clone <your-repo-url>
cd nestjs-leads-api
```

### 2. Configure Environment
```bash
cp env.example .env
```

**Important:** Edit `.env` and change `JWT_SECRET` to a secure random string (min 32 characters).

### 3. Start Everything
```bash
docker-compose up --build
```

This single command will:
- ✅ Build the Docker image
- ✅ Start PostgreSQL database
- ✅ Run Prisma migrations
- ✅ Seed test data
- ✅ Start the API server

Wait for: `🚀 Application is running on: http://localhost:3000`

### 4. Test the API

**Open Swagger UI:**
```
http://localhost:3000/api/docs
```

**Login (get JWT token):**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@1234"}'
```

Copy the `access_token` from the response.

**Get Leads (use your token):**
```bash
curl -X GET "http://localhost:3000/api/leads?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Test Credentials
```
Email: test@example.com
Password: Test@1234
```

## Available Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/login` | Login to get JWT token | ❌ |
| GET | `/api/leads` | Get paginated leads | ✅ |
| GET | `/api/leads/export` | Export leads as CSV | ✅ |

## Query Parameters Examples

**Pagination:**
```
/api/leads?page=2&limit=20
```

**Filtering:**
```
/api/leads?status=new&name=John&email=example.com
```

**Sorting:**
```
/api/leads?sortBy=value&order=desc
```

**Combined:**
```
/api/leads?page=1&limit=10&status=qualified&sortBy=createdAt&order=asc
```

**Export CSV:**
```
/api/leads/export?status=new
```

## Using Postman

1. Import `postman_collection.json`
2. Run "Login" request
3. Token is automatically saved
4. Try other requests

## Stopping the Application

```bash
docker-compose down
```

## Viewing Logs

```bash
docker-compose logs -f api
```

## Troubleshooting

**Port 3000 already in use:**
```bash
# Edit docker-compose.yml, change ports to "3001:3000"
# Then access at http://localhost:3001
```

**Database connection error:**
```bash
# Restart services
docker-compose down
docker-compose up --build
```

**Need to reset data:**
```bash
docker-compose down -v  # Remove volumes
docker-compose up --build
```

## Next Steps

- ✅ Read [README.md](README.md) for full documentation
- ✅ Check [AI_PROMPTS.md](AI_PROMPTS.md) for development insights
- ✅ Explore Swagger UI at http://localhost:3000/api/docs
- ✅ Import Postman collection for easy testing

## Architecture Highlights

- **Modular Monolith** - Clean separation between Auth and Leads modules
- **Clean Architecture** - Domain → Application → Infrastructure → Presentation
- **Type Safety** - Full TypeScript + Prisma type safety
- **Security** - JWT auth, rate limiting, input validation, SQL injection prevention
- **Production Ready** - Docker, error handling, logging, health checks

Enjoy building with this API! 🎉

