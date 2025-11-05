#!/bin/bash

set -e

echo "🚀 Deploying Voice API Platform..."

cd "$(dirname "$0")/../.."

# Pull latest changes (if using git)
if [ -d .git ]; then
    echo "📥 Pulling latest changes..."
    git pull
fi

# Build and restart services
echo "🔨 Building services..."
docker compose build --no-cache api frontend

echo "🔄 Restarting services..."
docker compose up -d

echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check health
echo "🏥 Health check..."
docker compose ps

echo "✅ Deployment complete!"
echo "   API: https://api.yourdomain.com/v1/health"
echo "   App: https://app.yourdomain.com"
