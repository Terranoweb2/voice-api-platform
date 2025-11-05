#!/bin/bash

set -e

echo "🗄️ Running database migrations..."

cd "$(dirname "$0")/../.."

docker compose exec api npx prisma migrate deploy

echo "✅ Migrations complete!"
