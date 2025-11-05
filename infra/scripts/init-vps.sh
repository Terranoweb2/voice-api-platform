#!/bin/bash

set -e

echo "🔧 Initializing VPS for Voice API Platform..."

# Update system
echo "📦 Updating system packages..."
apt-get update
apt-get upgrade -y

# Install Docker
if ! command -v docker &> /dev/null; then
    echo "🐳 Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    systemctl enable docker
    systemctl start docker
else
    echo "✅ Docker already installed"
fi

# Install Docker Compose
if ! command -v docker compose &> /dev/null; then
    echo "🐳 Installing Docker Compose..."
    apt-get install -y docker-compose-plugin
else
    echo "✅ Docker Compose already installed"
fi

# Install Certbot (standalone, not in Docker)
if ! command -v certbot &> /dev/null; then
    echo "🔐 Installing Certbot..."
    apt-get install -y certbot
else
    echo "✅ Certbot already installed"
fi

# Install other utilities
echo "🛠️ Installing utilities..."
apt-get install -y curl wget git jq htop nano

# Configure logrotate
echo "📝 Configuring logrotate..."
cat > /etc/logrotate.d/voiceapi << 'LOGROTATE'
/var/log/nginx/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 nginx nginx
    sharedscripts
    postrotate
        docker exec voiceapi-nginx nginx -s reload > /dev/null 2>&1 || true
    endscript
}

/opt/voice-api-platform/api/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 node node
}
LOGROTATE

# Setup cron for backups
echo "⏰ Setting up backup cron job..."
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/voice-api-platform/infra/scripts/backup-db.sh >> /var/log/voiceapi-backup.log 2>&1") | crontab -

# Create backup directory
mkdir -p /opt/backups/voiceapi

echo "✅ VPS initialization complete!"
echo ""
echo "Next steps:"
echo "1. Clone/upload your project to /opt/voice-api-platform"
echo "2. Configure .env file"
echo "3. Run: cd /opt/voice-api-platform && docker compose up -d"
echo "4. Setup SSL with: bash infra/certbot/setup.sh <api-domain> <app-domain> <email>"
