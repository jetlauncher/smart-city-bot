#!/bin/bash

# Smart City Demo — Quick Health Check
# Run before any demo: ./monitor.sh

echo "🏙️  Smart & Safe City — Health Check"
echo "════════════════════════════════════════════════"
echo ""

# Check Railway health endpoint
echo "1️⃣  Checking Railway deployment..."
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://smart-city-bot-production.up.railway.app/api/health)

if [ "$HEALTH_RESPONSE" -eq 200 ]; then
  echo "✅ Railway: ONLINE (HTTP $HEALTH_RESPONSE)"
else
  echo "❌ Railway: OFFLINE (HTTP $HEALTH_RESPONSE)"
  echo "   → Check Railway dashboard for errors"
  exit 1
fi

# Get detailed health info
echo ""
echo "2️⃣  Fetching system stats..."
curl -s https://smart-city-bot-production.up.railway.app/api/health | jq '.' 2>/dev/null || curl -s https://smart-city-bot-production.up.railway.app/api/health

echo ""
echo ""
echo "3️⃣  Checking dashboard..."
DASHBOARD_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" https://smart-city-bot-production.up.railway.app/)

if [ "$DASHBOARD_RESPONSE" -eq 200 ]; then
  echo "✅ Dashboard: ACCESSIBLE"
else
  echo "❌ Dashboard: NOT ACCESSIBLE (HTTP $DASHBOARD_RESPONSE)"
  exit 1
fi

echo ""
echo "4️⃣  Testing simulation endpoint..."
TEST_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -X POST https://smart-city-bot-production.up.railway.app/api/simulate \
  -H "Content-Type: application/json" \
  -d '{"message":"ทดสอบระบบ"}')

if [ "$TEST_RESPONSE" -eq 200 ]; then
  echo "✅ AI Simulation: WORKING"
else
  echo "⚠️  AI Simulation: FAILED (HTTP $TEST_RESPONSE)"
  echo "   → Check ANTHROPIC_API_KEY in Railway env vars"
fi

echo ""
echo "════════════════════════════════════════════════"
echo "🎉 Demo Ready!"
echo ""
echo "📊 Dashboard: https://smart-city-bot-production.up.railway.app"
echo "🧪 Quick Test: Use simulation panel on dashboard"
echo "📱 Line Webhook: https://smart-city-bot-production.up.railway.app/webhook"
echo ""
echo "💡 TIP: Keep Railway Deploy Logs open during demo"
echo "════════════════════════════════════════════════"
