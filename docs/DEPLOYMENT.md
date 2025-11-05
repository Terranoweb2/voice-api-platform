# Guide de Déploiement - Voice API Platform

## Prérequis

- VPS Ubuntu 22.04 ou 24.04
- Accès root SSH
- 2 domaines configurés (ex: api.example.com, app.example.com)
- Points DNS A vers IP du VPS

## Étapes de déploiement

### 1. Connexion au VPS

```bash
ssh root@YOUR_VPS_IP
```

### 2. Installation des dépendances

```bash
# Télécharger le projet
git clone <your-repo> /opt/voice-api-platform
cd /opt/voice-api-platform

# Initialiser le VPS (Docker, Certbot, etc.)
bash infra/scripts/init-vps.sh
```

### 3. Configuration

```bash
# Copier et éditer .env
cp .env.example .env
nano .env
```

**Variables critiques à modifier:**
- `DATABASE_URL` : changer le mot de passe PostgreSQL
- `JWT_SECRET` : générer avec `openssl rand -hex 32`
- `API_KEY_SALT` : générer avec `openssl rand -hex 16`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET`
- `API_BASE_URL` : https://api.VOTRE-DOMAINE.com
- `FRONTEND_ORIGIN` : https://app.VOTRE-DOMAINE.com

### 4. Modifier les domaines dans Nginx

```bash
nano infra/nginx/api.conf

# Remplacer partout:
# api.yourdomain.com → api.VOTRE-DOMAINE.com
# app.yourdomain.com → app.VOTRE-DOMAINE.com
```

### 5. Démarrer les services (sans HTTPS d'abord)

```bash
# Commenter temporairement les lignes SSL dans api.conf
docker compose up -d postgres redis whisper piper api frontend
```

### 6. Migrations et Seed

```bash
bash infra/scripts/migrate.sh
docker compose exec api npm run seed
```

### 7. Obtenir les certificats SSL

```bash
# Démarrer Nginx pour Let's Encrypt
docker compose up -d nginx

# Obtenir les certificats
bash infra/certbot/setup.sh api.VOTRE-DOMAINE.com app.VOTRE-DOMAINE.com votre@email.com

# Décommenter les lignes SSL dans api.conf
nano infra/nginx/api.conf

# Redémarrer Nginx
docker compose restart nginx
```

### 8. Vérification

```bash
# Health check
curl https://api.VOTRE-DOMAINE.com/v1/health

# Logs
docker compose logs -f

# Statistiques
bash infra/monitoring/stats.sh
```

## Mise à jour

```bash
cd /opt/voice-api-platform
bash infra/scripts/deploy.sh
```

## Dépannage

### Les certificats ne s'obtiennent pas
- Vérifier que les DNS pointent vers le bon VPS
- Vérifier que le port 80 est ouvert
- Vérifier les logs: `docker compose logs nginx certbot`

### Whisper/Piper ne démarre pas
- Vérifier les ressources: `free -h`
- Réduire les workers ou modèles
- Logs: `docker compose logs whisper piper`

### Erreur de connexion DB
- Vérifier que PostgreSQL tourne: `docker compose ps postgres`
- Tester: `docker compose exec postgres psql -U voiceapi -c "SELECT 1"`

## Sauvegardes

Automatiques via cron (2h du matin) dans `/opt/backups/voiceapi/`

Manuel:
```bash
bash infra/scripts/backup-db.sh
```
