#!/bin/bash

# Carpooling Microservices Startup Script
# This script starts all microservices in the correct order

echo "Starting Carpooling Microservices..."
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Start Eureka Server first (Service Discovery)
echo -e "${YELLOW}[1/7] Starting Eureka Server on port 8083...${NC}"
cd "eureka-server(8083)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Eureka Server starting...${NC}"
sleep 15

# Start Gateway Service
echo -e "${YELLOW}[2/7] Starting Gateway Service on port 8084...${NC}"
cd "gateway-service(8084)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Gateway Service starting...${NC}"
sleep 10

# Start Authentication Service
echo -e "${YELLOW}[3/7] Starting Authentication Service on port 8081...${NC}"
cd "authentication-service(8081)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Authentication Service starting...${NC}"
sleep 5

# Start Booking Service
echo -e "${YELLOW}[4/7] Starting Booking Service on port 8082...${NC}"
cd "booking-service(8082)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Booking Service starting...${NC}"
sleep 5

# Start Ride Service
echo -e "${YELLOW}[5/7] Starting Ride Service on port 8085...${NC}"
cd "ride-service(8085)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Ride Service starting...${NC}"
sleep 5

# Start Review Service
echo -e "${YELLOW}[6/7] Starting Review Service on port 8086...${NC}"
cd "review-service(8086)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Review Service starting...${NC}"
sleep 5

# Start Report Service
echo -e "${YELLOW}[7/7] Starting Report Service on port 8087...${NC}"
cd "report-service(8087)"
start cmd /k "mvn spring-boot:run"
cd ..
echo -e "${GREEN}Report Service starting...${NC}"

echo ""
echo -e "${GREEN}===================================="
echo "All microservices are starting!"
echo "===================================="
echo ""
echo "Service URLs:"
echo "  - Eureka Server:         http://localhost:8083"
echo "  - Gateway Service:       http://localhost:8084"
echo "  - Authentication:        http://localhost:8081"
echo "  - Booking Service:       http://localhost:8082"
echo "  - Ride Service:          http://localhost:8085"
echo "  - Review Service:        http://localhost:8086"
echo "  - Report Service:        http://localhost:8087"
echo ""
echo "Note: Services may take a few minutes to fully start and register with Eureka."
echo -e "${NC}"
