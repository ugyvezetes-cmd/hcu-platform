#!/bin/bash
set -e

# HCU Platform Health Check Script
# Verifies that all services are running and healthy

echo "==== HCU Platform Health Check ===="
echo "Timestamp: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# Configuration
BACKEND_URL="${BACKEND_URL:-http://localhost:3000}"
FRONTEND_URL="${FRONTEND_URL:-http://localhost:3001}"
POSTGRES_HOST="${DATABASE_HOST:-localhost}"
POSTGRES_PORT="${DATABASE_PORT:-5432}"
REDIS_HOST="${REDIS_HOST:-localhost}"
REDIS_PORT="${REDIS_PORT:-6379}"
TIMEOUT="${TIMEOUT:-5}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

FAILED_CHECKS=0
PASSED_CHECKS=0

# Function to check HTTP endpoint
check_http_endpoint() {
    local name="$1"
    local url="$2"
    local expected_status="${3:-200}"

    echo -n "Checking $name... "

    if command -v curl &> /dev/null; then
        response_code=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout "$TIMEOUT" "$url" 2>/dev/null || echo "000")

        if [ "$response_code" = "$expected_status" ]; then
            echo -e "${GREEN}OK${NC} (HTTP $response_code)"
            ((PASSED_CHECKS++))
            return 0
        else
            echo -e "${RED}FAILED${NC} (HTTP $response_code, expected $expected_status)"
            ((FAILED_CHECKS++))
            return 1
        fi
    else
        echo -e "${YELLOW}SKIPPED${NC} (curl not available)"
        return 0
    fi
}

# Function to check PostgreSQL
check_postgres() {
    echo -n "Checking PostgreSQL ($POSTGRES_HOST:$POSTGRES_PORT)... "

    if command -v pg_isready &> /dev/null; then
        if pg_isready -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" -t "$TIMEOUT" > /dev/null 2>&1; then
            echo -e "${GREEN}OK${NC}"
            ((PASSED_CHECKS++))
            return 0
        else
            echo -e "${RED}FAILED${NC}"
            ((FAILED_CHECKS++))
            return 1
        fi
    else
        echo -e "${YELLOW}SKIPPED${NC} (pg_isready not available)"
        return 0
    fi
}

# Function to check Redis
check_redis() {
    echo -n "Checking Redis ($REDIS_HOST:$REDIS_PORT)... "

    if command -v redis-cli &> /dev/null; then
        if redis-cli -h "$REDIS_HOST" -p "$REDIS_PORT" ping > /dev/null 2>&1; then
            echo -e "${GREEN}OK${NC}"
            ((PASSED_CHECKS++))
            return 0
        else
            echo -e "${RED}FAILED${NC}"
            ((FAILED_CHECKS++))
            return 1
        fi
    else
        echo -e "${YELLOW}SKIPPED${NC} (redis-cli not available)"
        return 0
    fi
}

# Function to check disk space
check_disk_space() {
    echo -n "Checking disk space... "

    if command -v df &> /dev/null; then
        available_percent=$(df /app 2>/dev/null | tail -1 | awk '{print int(100 - $5)}')

        if [ "$available_percent" -gt 10 ]; then
            echo -e "${GREEN}OK${NC} ($available_percent% available)"
            ((PASSED_CHECKS++))
            return 0
        else
            echo -e "${RED}WARNING${NC} (Only $available_percent% available)"
            ((FAILED_CHECKS++))
            return 1
        fi
    else
        echo -e "${YELLOW}SKIPPED${NC} (df not available)"
        return 0
    fi
}

# Function to check memory
check_memory() {
    echo -n "Checking memory... "

    if command -v free &> /dev/null; then
        available_percent=$(free | grep Mem | awk '{printf("%.0f", ($7/$2) * 100)}')

        if [ "$available_percent" -gt 10 ]; then
            echo -e "${GREEN}OK${NC} ($available_percent% available)"
            ((PASSED_CHECKS++))
            return 0
        else
            echo -e "${RED}WARNING${NC} (Only $available_percent% available)"
            ((FAILED_CHECKS++))
            return 1
        fi
    else
        echo -e "${YELLOW}SKIPPED${NC} (free not available)"
        return 0
    fi
}

# Run checks
echo "=== Service Checks ==="
check_http_endpoint "Backend API Health" "$BACKEND_URL/health"
check_http_endpoint "Backend API Ready" "$BACKEND_URL/health/ready"
check_http_endpoint "Frontend" "$FRONTEND_URL"

echo ""
echo "=== Database Checks ==="
check_postgres
check_redis

echo ""
echo "=== System Checks ==="
check_disk_space
check_memory

# Summary
echo ""
echo "==== Health Check Summary ===="
echo "Passed: $PASSED_CHECKS"
echo "Failed: $FAILED_CHECKS"

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "${GREEN}All checks passed!${NC}"
    exit 0
else
    echo -e "${RED}Some checks failed!${NC}"
    exit 1
fi
