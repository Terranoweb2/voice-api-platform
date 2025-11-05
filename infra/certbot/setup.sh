#!/bin/bash

set -e

if [ "$#" -lt 2 ]; then
    echo "Usage: $0 <api-domain> <app-domain> [email]"
    echo "Example: $0 api.example.com app.example.com admin@example.com"
    exit 1
fi

API_DOMAIN=$1
APP_DOMAIN=$2
EMAIL=${3:-""}

echo "🔐 Obtaining SSL certificates for:"
echo "   - $API_DOMAIN"
echo "   - $APP_DOMAIN"

# Ensure certbot directories exist
mkdir -p ./infra/certbot/{conf,www}

# Get certificates
if [ -z "$EMAIL" ]; then
    docker compose run --rm certbot certonly --webroot \
        --webroot-path=/var/www/certbot \
        --register-unsafely-without-email \
        --agree-tos \
        -d "$API_DOMAIN"

    docker compose run --rm certbot certonly --webroot \
        --webroot-path=/var/www/certbot \
        --register-unsafely-without-email \
        --agree-tos \
        -d "$APP_DOMAIN"
else
    docker compose run --rm certbot certonly --webroot \
        --webroot-path=/var/www/certbot \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        -d "$API_DOMAIN"

    docker compose run --rm certbot certonly --webroot \
        --webroot-path=/var/www/certbot \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        -d "$APP_DOMAIN"
fi

echo "✅ SSL certificates obtained!"
echo "   Restarting Nginx..."

docker compose restart nginx

echo "🎉 HTTPS setup complete!"
