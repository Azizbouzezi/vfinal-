@echo off
REM Carpooling Microservices Startup Script for Windows
REM This script starts all microservices in the correct order

echo Starting Carpooling Microservices...
echo ====================================

REM Start Eureka Server first (Service Discovery)
echo [1/7] Starting Eureka Server on port 8083...
cd eureka-server(8083)
start "Eureka Server (8083)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 15 /nobreak

REM Start Gateway Service
echo [2/7] Starting Gateway Service on port 8084...
cd gateway-service(8084)
start "Gateway Service (8084)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 10 /nobreak

REM Start Authentication Service
echo [3/7] Starting Authentication Service on port 8081...
cd authentication-service(8081)
start "Authentication Service (8081)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 5 /nobreak

REM Start Booking Service
echo [4/7] Starting Booking Service on port 8082...
cd booking-service(8082)
start "Booking Service (8082)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 5 /nobreak

REM Start Ride Service
echo [5/7] Starting Ride Service on port 8085...
cd ride-service(8085)
start "Ride Service (8085)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 5 /nobreak

REM Start Review Service
echo [6/7] Starting Review Service on port 8086...
cd review-service(8086)
start "Review Service (8086)" cmd /k "mvn spring-boot:run"
cd ..
timeout /t 5 /nobreak

REM Start Report Service
echo [7/7] Starting Report Service on port 8087...
cd report-service(8087)
start "Report Service (8087)" cmd /k "mvn spring-boot:run"
cd ..

echo.
echo ====================================
echo All microservices are starting!
echo ====================================
echo.
echo Service URLs:
echo   - Eureka Server:         http://localhost:8083
echo   - Gateway Service:       http://localhost:8084
echo   - Authentication:        http://localhost:8081
echo   - Booking Service:       http://localhost:8082
echo   - Ride Service:          http://localhost:8085
echo   - Review Service:        http://localhost:8086
echo   - Report Service:        http://localhost:8087
echo.
echo Note: Services may take a few minutes to fully start and register with Eureka.
echo.
pause
