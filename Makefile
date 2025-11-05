.PHONY: init install up down logs migrate seed backup clean help

help:
	@echo "Voice API Platform - Commandes disponibles:"
	@echo "  make init      - Installer Docker, Docker Compose et Certbot"
	@echo "  make install   - Installer les dépendances Node.js"
	@echo "  make up        - Démarrer tous les services"
	@echo "  make down      - Arrêter tous les services"
	@echo "  make logs      - Afficher les logs"
	@echo "  make migrate   - Exécuter les migrations Prisma"
	@echo "  make seed      - Peupler la base de données"
	@echo "  make backup    - Sauvegarder la base de données"
	@echo "  make clean     - Nettoyer les volumes et conteneurs"

init:
	@echo "Installation de Docker et dépendances..."
	@bash infra/scripts/init-vps.sh

install:
	@echo "Installation des dépendances..."
	@cd api && npm install
	@cd frontend && npm install

up:
	@echo "Démarrage des services..."
	@docker compose up -d

down:
	@echo "Arrêt des services..."
	@docker compose down

logs:
	@docker compose logs -f

migrate:
	@echo "Exécution des migrations..."
	@bash infra/scripts/migrate.sh

seed:
	@echo "Seeding de la base de données..."
	@docker compose exec api npm run seed

backup:
	@echo "Sauvegarde de la base de données..."
	@bash infra/scripts/backup-db.sh

clean:
	@echo "Nettoyage complet..."
	@docker compose down -v
	@rm -rf api/node_modules frontend/node_modules
