#!/bin/bash
# Docker build and management script for RAG Evaluation Project

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if .env file exists
check_env_file() {
    if [[ ! -f "backend/.env" ]]; then
        print_warning ".env file not found in backend directory"
        echo "Please create backend/.env with your API keys:"
        echo "OPENAI_API_KEY=your_key_here"
        echo "LANGCHAIN_TRACING_V2=true"
        echo "LANGCHAIN_ENDPOINT=https://api.smith.langchain.com"
        echo "LANGCHAIN_API_KEY=your_key_here"
        echo "LANGCHAIN_PROJECT=your_project_name"
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    else
        print_success ".env file found"
    fi
}

# Function to build services
build_services() {
    print_status "Building Docker images..."
    docker-compose build
    print_success "Build completed"
}

# Function to start development environment
start_dev() {
    print_status "Starting development environment..."
    check_env_file
    docker-compose up -d
    print_success "Services started!"
    echo
    echo "🌐 Frontend: http://localhost:3000"
    echo "🔧 Backend API: http://localhost:8000"
    echo "📚 API Docs: http://localhost:8000/docs"
    echo "💚 Health Check: http://localhost:8000/health"
    echo
    echo "View logs with: docker-compose logs -f"
}

# Function to start production environment
start_prod() {
    print_status "Starting production environment..."
    check_env_file
    docker-compose -f docker-compose.prod.yml up -d
    print_success "Production services started!"
    echo
    echo "🌐 Frontend: http://localhost"
    echo "🔧 Backend API: http://localhost:8000"
}

# Function to stop services
stop_services() {
    print_status "Stopping services..."
    docker-compose down
    docker-compose -f docker-compose.prod.yml down 2>/dev/null || true
    print_success "Services stopped"
}

# Function to view logs
view_logs() {
    echo "Available services: backend, frontend"
    read -p "Enter service name (or press Enter for all): " service
    if [[ -z "$service" ]]; then
        docker-compose logs -f
    else
        docker-compose logs -f "$service"
    fi
}

# Function to cleanup
cleanup() {
    print_status "Cleaning up Docker resources..."
    docker-compose down -v --remove-orphans
    docker-compose -f docker-compose.prod.yml down -v --remove-orphans 2>/dev/null || true
    docker system prune -f
    print_success "Cleanup completed"
}

# Main menu
show_menu() {
    echo
    echo "🐳 RAG Evaluation Project - Docker Manager"
    echo "=========================================="
    echo "1. Build services"
    echo "2. Start development environment"
    echo "3. Start production environment"
    echo "4. Stop services"
    echo "5. View logs"
    echo "6. Cleanup Docker resources"
    echo "7. Exit"
    echo
}

# Main script
main() {
    while true; do
        show_menu
        read -p "Choose an option (1-7): " choice
        case $choice in
            1)
                build_services
                ;;
            2)
                start_dev
                ;;
            3)
                start_prod
                ;;
            4)
                stop_services
                ;;
            5)
                view_logs
                ;;
            6)
                cleanup
                ;;
            7)
                print_success "Goodbye!"
                exit 0
                ;;
            *)
                print_error "Invalid option. Please choose 1-7."
                ;;
        esac
        echo
        read -p "Press Enter to continue..."
    done
}

# Run main function
main