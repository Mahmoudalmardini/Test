#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🔍 Verifying NestJS Leads API Setup..."
echo ""

# Check if Docker is running
echo -n "Checking Docker... "
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}✗ Docker is not running${NC}"
    echo "Please start Docker and try again"
    exit 1
fi
echo -e "${GREEN}✓ Docker is running${NC}"

# Check if docker-compose is available
echo -n "Checking docker-compose... "
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}✗ docker-compose not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓ docker-compose is available${NC}"

# Check if .env exists
echo -n "Checking .env file... "
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ .env not found${NC}"
    echo "Creating .env from env.example..."
    cp env.example .env
    echo -e "${YELLOW}⚠ Please edit .env and set a secure JWT_SECRET${NC}"
else
    echo -e "${GREEN}✓ .env exists${NC}"
fi

# Check if containers are running
echo -n "Checking if containers are running... "
if docker-compose ps | grep -q "Up"; then
    echo -e "${GREEN}✓ Containers are running${NC}"
    
    # Test API health
    echo -n "Testing API endpoint... "
    sleep 2
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ API is responding${NC}"
    else
        echo -e "${YELLOW}⚠ API not responding yet (might still be starting)${NC}"
    fi
    
    # Test login endpoint
    echo -n "Testing login endpoint... "
    RESPONSE=$(curl -s -X POST http://localhost:3000/api/auth/login \
        -H "Content-Type: application/json" \
        -d '{"email":"test@example.com","password":"Test@1234"}')
    
    if echo "$RESPONSE" | grep -q "access_token"; then
        echo -e "${GREEN}✓ Login endpoint working${NC}"
        TOKEN=$(echo $RESPONSE | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)
        
        # Test leads endpoint
        echo -n "Testing leads endpoint... "
        LEADS_RESPONSE=$(curl -s http://localhost:3000/api/leads \
            -H "Authorization: Bearer $TOKEN")
        
        if echo "$LEADS_RESPONSE" | grep -q "data"; then
            echo -e "${GREEN}✓ Leads endpoint working${NC}"
        else
            echo -e "${RED}✗ Leads endpoint not responding correctly${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ Login endpoint not ready yet${NC}"
    fi
else
    echo -e "${YELLOW}⚠ Containers not running${NC}"
    echo ""
    echo "To start the application, run:"
    echo "  docker-compose up --build"
fi

echo ""
echo "📚 Access Points:"
echo "  API: http://localhost:3000"
echo "  Swagger: http://localhost:3000/api/docs"
echo ""
echo "🔑 Test Credentials:"
echo "  Email: test@example.com"
echo "  Password: Test@1234"
echo ""
echo -e "${GREEN}✅ Setup verification complete!${NC}"

