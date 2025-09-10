@echo off
REM Docker build and management script for RAG Evaluation Project (Windows)
setlocal enabledelayedexpansion

:check_env
if not exist "backend\.env" (
    echo [WARNING] .env file not found in backend directory
    echo Please create backend\.env with your API keys:
    echo OPENAI_API_KEY=your_key_here
    echo LANGCHAIN_TRACING_V2=true
    echo LANGCHAIN_ENDPOINT=https://api.smith.langchain.com
    echo LANGCHAIN_API_KEY=your_key_here
    echo LANGCHAIN_PROJECT=your_project_name
    echo.
    set /p continue="Continue anyway? (y/N): "
    if /i not "!continue!"=="y" exit /b 1
) else (
    echo [SUCCESS] .env file found
)
goto :eof

:build_services
echo [INFO] Building Docker images...
docker-compose build
if errorlevel 1 (
    echo [ERROR] Build failed
    pause
    goto menu
)
echo [SUCCESS] Build completed
goto :eof

:start_dev
echo [INFO] Starting development environment...
call :check_env
docker-compose up -d
if errorlevel 1 (
    echo [ERROR] Failed to start services
    pause
    goto menu
)
echo [SUCCESS] Services started!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:8000
echo 📚 API Docs: http://localhost:8000/docs
echo 💚 Health Check: http://localhost:8000/health
echo.
echo View logs with: docker-compose logs -f
goto :eof

:start_prod
echo [INFO] Starting production environment...
call :check_env
docker-compose -f docker-compose.prod.yml up -d
if errorlevel 1 (
    echo [ERROR] Failed to start production services
    pause
    goto menu
)
echo [SUCCESS] Production services started!
echo.
echo 🌐 Frontend: http://localhost
echo 🔧 Backend API: http://localhost:8000
goto :eof

:stop_services
echo [INFO] Stopping services...
docker-compose down
docker-compose -f docker-compose.prod.yml down 2>nul
echo [SUCCESS] Services stopped
goto :eof

:view_logs
echo Available services: backend, frontend
set /p service="Enter service name (or press Enter for all): "
if "!service!"=="" (
    docker-compose logs -f
) else (
    docker-compose logs -f !service!
)
goto :eof

:cleanup
echo [INFO] Cleaning up Docker resources...
docker-compose down -v --remove-orphans
docker-compose -f docker-compose.prod.yml down -v --remove-orphans 2>nul
docker system prune -f
echo [SUCCESS] Cleanup completed
goto :eof

:menu
cls
echo.
echo 🐳 RAG Evaluation Project - Docker Manager
echo ==========================================
echo 1. Build services
echo 2. Start development environment
echo 3. Start production environment
echo 4. Stop services
echo 5. View logs
echo 6. Cleanup Docker resources
echo 7. Exit
echo.
set /p choice="Choose an option (1-7): "

if "!choice!"=="1" (
    call :build_services
) else if "!choice!"=="2" (
    call :start_dev
) else if "!choice!"=="3" (
    call :start_prod
) else if "!choice!"=="4" (
    call :stop_services
) else if "!choice!"=="5" (
    call :view_logs
) else if "!choice!"=="6" (
    call :cleanup
) else if "!choice!"=="7" (
    echo [SUCCESS] Goodbye!
    exit /b 0
) else (
    echo [ERROR] Invalid option. Please choose 1-7.
)

echo.
pause
goto menu