# RAG Evaluation Project - Docker Setup

This project contains a FastAPI backend for RAG evaluation and a React+TypeScript frontend.

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- OpenAI API key (for evaluation)

### Environment Setup
1. Copy your backend `.env` file with necessary API keys:
   ```bash
   # Make sure backend/.env contains:
   OPENAI_API_KEY=your_openai_key_here
   LANGCHAIN_TRACING_V2=true
   LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
   LANGCHAIN_API_KEY=your_langchain_key_here
   LANGCHAIN_PROJECT=your_project_name
   ```

### Development Mode
```bash
# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Production Mode
```bash
# Run production build
docker-compose -f docker-compose.prod.yml up -d

# Scale services (if needed)
docker-compose -f docker-compose.prod.yml up --scale backend=2 -d
```

## Service URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Backend Health**: http://localhost:8000/health
- **API Docs**: http://localhost:8000/docs

## Useful Commands
```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild specific service
docker-compose build backend

# Execute command in running container
docker exec -it rag-eval-backend bash
docker exec -it rag-eval-frontend sh

# Check container status
docker ps

# View container resource usage
docker stats
```

## Troubleshooting

### Backend Issues
- Check if `.env` file exists in backend directory
- Verify OpenAI API key is valid
- Check logs: `docker-compose logs backend`

### Frontend Issues
- Verify backend is running and healthy
- Check nginx proxy configuration
- Check logs: `docker-compose logs frontend`

### File Upload Issues
- Ensure `client_max_body_size` in nginx.conf is sufficient
- Check backend file size limits

## Project Structure
```
RAG_EVAL_PROJECT/
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── main.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   └── package.json
├── datasets/
├── docker-compose.yml
├── docker-compose.prod.yml
└── .dockerignore
```