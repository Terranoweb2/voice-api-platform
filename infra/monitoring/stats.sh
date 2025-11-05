#!/bin/bash

echo "=== Voice API Platform Stats ==="
echo ""
echo "📊 Docker containers:"
docker compose ps
echo ""
echo "💾 Disk usage:"
df -h /
echo ""
echo "🧠 Memory:"
free -h
echo ""
echo "🔢 API logs (last 20 lines):"
docker compose logs --tail=20 api
