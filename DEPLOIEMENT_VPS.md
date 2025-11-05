# 🚀 DÉPLOIEMENT IMMÉDIAT SUR VPS

## Informations VPS

- **IP:** 72.61.166.218
- **User:** root
- **Password:** lycoshoster@TOH2026
- **OS:** Ubuntu 24.04 LTS
- **Ressources:** 4 vCPU, 16GB RAM, 191GB disque libre

## ÉTAPES DE DÉPLOIEMENT

### 1. Transférer le projet sur le VPS

```bash
# Depuis votre machine locale, compresser le projet
cd C:\Users\HP
tar -czf voice-api-platform.tar.gz voice-api-platform/

# Transférer vers le VPS (Windows avec WSL ou Git Bash)
scp voice-api-platform.tar.gz root@72.61.166.218:/opt/

# OU utiliser WinSCP / FileZilla pour transférer voice-api-platform.tar.gz vers /opt/
```

### 2. Sur le VPS - Extraction et initialisation

```bash
# Connexion SSH
ssh root@72.61.166.218
# Password: lycoshoster@TOH2026

# Extraction
cd /opt
tar -xzf voice-api-platform.tar.gz
cd voice-api-platform

# Initialiser le VPS (installer Docker, Certbot, etc.)
bash infra/scripts/init-vps.sh
```

### 3. Configuration des domaines DNS

**AVANT de continuer, configurez vos 2 domaines:**

Créez 2 enregistrements DNS de type A:
```
api.VOTRE-DOMAINE.com  →  72.61.166.218
app.VOTRE-DOMAINE.com  →  72.61.166.218
```

Attendez la propagation DNS (5-30 min) puis testez:
```bash
ping api.VOTRE-DOMAINE.com
ping app.VOTRE-DOMAINE.com
```

### 4. Configuration .env

```bash
cd /opt/voice-api-platform

# Copier et éditer .env
cp .env.example .env
nano .env
```

**Variables CRITIQUES à modifier:**

```bash
# Générer des secrets forts
DATABASE_URL="postgresql://voiceapi:$(openssl rand -hex 16)@postgres:5432/voiceapi?schema=public"
JWT_SECRET="$(openssl rand -hex 32)"
API_KEY_SALT="$(openssl rand -hex 16)"

# Vos domaines
API_BASE_URL="https://api.VOTRE-DOMAINE.com"
FRONTEND_ORIGIN="https://app.VOTRE-DOMAINE.com"
CORS_ORIGINS="https://app.VOTRE-DOMAINE.com,https://VOTRE-DOMAINE.com"

# Stripe (créer compte sur stripe.com)
STRIPE_SECRET_KEY="sk_live_VOTRE_CLE"
STRIPE_WEBHOOK_SECRET="whsec_VOTRE_SECRET"
STRIPE_PUBLISHABLE_KEY="pk_live_VOTRE_CLE"

# Paystack (optionnel, pour Afrique)
PAYSTACK_SECRET_KEY="sk_live_VOTRE_CLE"
PAYSTACK_PUBLIC_KEY="pk_live_VOTRE_CLE"
PAYSTACK_WEBHOOK_SECRET="VOTRE_SECRET"
```

### 5. Modifier les domaines dans Nginx

```bash
nano infra/nginx/api.conf

# Rechercher et remplacer (Ctrl+\ dans nano):
# api.yourdomain.com → api.VOTRE-DOMAINE.com
# app.yourdomain.com → app.VOTRE-DOMAINE.com
```

### 6. Démarrage initial (sans HTTPS)

```bash
# Commenter temporairement les lignes SSL dans nginx
nano infra/nginx/api.conf
# Commenter toutes les lignes commençant par "ssl_" et les blocs HTTPS (server avec listen 443)

# Démarrer les services backend
docker compose up -d postgres redis whisper piper api frontend

# Vérifier que tout démarre bien
docker compose logs -f
# Ctrl+C pour quitter les logs

# Attendre 30-60 secondes que Whisper télécharge le modèle
docker compose ps
```

### 7. Migrations et Seed

```bash
# Migrations
bash infra/scripts/migrate.sh

# Peupler les plans
docker compose exec api npm run seed

# Vérifier
docker compose exec postgres psql -U voiceapi -d voiceapi -c "SELECT name, \"monthlyPrice\" FROM \"Plan\";"
```

### 8. Obtenir les certificats SSL

```bash
# Démarrer Nginx (temporairement sans SSL)
docker compose up -d nginx

# Obtenir les certificats Let's Encrypt
bash infra/certbot/setup.sh \
  api.VOTRE-DOMAINE.com \
  app.VOTRE-DOMAINE.com \
  votre@email.com

# Décommenter les lignes SSL dans nginx
nano infra/nginx/api.conf
# Décommenter toutes les lignes SSL et blocs HTTPS

# Redémarrer Nginx avec SSL
docker compose restart nginx
```

### 9. Tests

```bash
# Health check
curl https://api.VOTRE-DOMAINE.com/v1/health

# Tester le frontend
curl -I https://app.VOTRE-DOMAINE.com

# Logs
docker compose logs -f api
```

### 10. Créer un compte de test

1. Ouvrir `https://app.VOTRE-DOMAINE.com/signup`
2. Créer un compte
3. Choisir le plan "Starter"
4. Créer une clé API
5. Tester:

```bash
curl -H "x-api-key: VOTRE_CLE" \
  -H "Content-Type: application/json" \
  -d '{"text":"Bonjour depuis mon VPS"}' \
  -o test.wav \
  https://api.VOTRE-DOMAINE.com/v1/tts

# Télécharger test.wav et l'écouter
```

## MAINTENANCE

### Logs
```bash
docker compose logs -f
docker compose logs -f api
docker compose logs -f whisper
```

### Redémarrer un service
```bash
docker compose restart api
docker compose restart nginx
```

### Mise à jour
```bash
cd /opt/voice-api-platform
git pull  # si connecté à un repo
bash infra/scripts/deploy.sh
```

### Backup manuel
```bash
bash infra/scripts/backup-db.sh
```

### Monitoring
```bash
bash infra/monitoring/stats.sh
```

### Voir l'usage disque
```bash
docker system df
du -sh /opt/voice-api-platform
```

## DÉPANNAGE

### "Cannot connect to database"
```bash
docker compose ps postgres
docker compose logs postgres
docker compose restart postgres
```

### "Whisper timeout"
```bash
# Whisper télécharge le modèle au premier démarrage (5-10 min)
docker compose logs whisper
# Attendre que vous voyiez "Listening on port 8000"
```

### "SSL certificate error"
```bash
# Vérifier que DNS pointe vers le VPS
ping api.VOTRE-DOMAINE.com

# Relancer certbot
bash infra/certbot/setup.sh api.VOTRE-DOMAINE.com app.VOTRE-DOMAINE.com votre@email.com

# Vérifier les certificats
ls -la infra/certbot/conf/live/
```

### "Out of memory"
```bash
free -h
# Si RAM pleine, réduire les workers dans docker-compose.yml:
#   whisper: cpus: '1', memory: 2G
#   piper: cpus: '0.5', memory: 1G
docker compose up -d --force-recreate
```

## SÉCURITÉ POST-DÉPLOIEMENT

```bash
# Configurer le firewall (UFW)
apt install ufw
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable

# Activer fail2ban
apt install fail2ban
systemctl enable fail2ban
systemctl start fail2ban
```

## URLs FINALES

- **API:** https://api.VOTRE-DOMAINE.com
- **Portail:** https://app.VOTRE-DOMAINE.com
- **Docs:** https://app.VOTRE-DOMAINE.com/docs
- **Health:** https://api.VOTRE-DOMAINE.com/v1/health

## SUPPORT

Documentation complète:
- [DEPLOYMENT.md](docs/DEPLOYMENT.md)
- [QUICKSTART.md](docs/QUICKSTART.md)
- [OpenAPI spec](docs/openapi.yaml)

## COMPTE DE TEST PRÉ-CONFIGURÉ

Email: demo@voiceapi.com
Password: demo123456

(Créé automatiquement lors du seed)
