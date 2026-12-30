# Raccourcis pour l'environnement Docker (dev/prod).
# `make help` pour la liste.

PROD := -f docker-compose.yml -f docker-compose.prod.yml

.DEFAULT_GOAL := help

help: ## Liste des commandes
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-14s\033[0m %s\n",$$1,$$2}'

# ---------- DEV ----------
up: ## Démarre l'env de dev (web:3000, api:8000, adminer:8080)
	docker compose up -d --build

down: ## Arrête l'env de dev
	docker compose down

logs: ## Suit les logs
	docker compose logs -f --tail=100

setup: up migrate seed ## Démarre + migre + seed (première installation)
	@echo "→ Frontend  : http://localhost:3000"
	@echo "→ Admin CMS : http://localhost:8000/admin  (admin@epure.studio / password)"

migrate: ## Lance les migrations
	docker compose exec api php artisan migrate --force

seed: ## Remplit la base avec le contenu de démo
	docker compose exec api php artisan db:seed --force

fresh: ## Réinitialise la base + reseed
	docker compose exec api php artisan migrate:fresh --seed --force

key: ## Génère l'APP_KEY
	docker compose exec api php artisan key:generate

admin: ## Crée un utilisateur admin Filament (interactif)
	docker compose exec api php artisan make:filament-user

shell: ## Ouvre un shell dans le conteneur API
	docker compose exec api sh

psql: ## Ouvre psql sur la base
	docker compose exec db psql -U epure -d epure

# ---------- PROD ----------
prod-up: ## Démarre l'env de prod (edge:80)
	docker compose $(PROD) up -d --build

prod-down: ## Arrête l'env de prod
	docker compose $(PROD) down

prod-migrate: ## Migrations en prod
	docker compose $(PROD) exec api php artisan migrate --force

prod-seed: ## Seed en prod
	docker compose $(PROD) exec api php artisan db:seed --force

prod-backup: ## Sauvegarde la base de prod dans backups/ (données personnelles)
	@umask 077 && mkdir -p backups && f=backups/epure-$$(date +%F-%H%M).dump && \
	docker compose $(PROD) exec -T db sh -c 'pg_dump -Fc -U "$$POSTGRES_USER" "$$POSTGRES_DB"' > $$f.part && mv $$f.part $$f && echo "→ $$f"

.PHONY: help up down logs setup migrate seed fresh key admin shell psql prod-up prod-down prod-migrate prod-seed prod-backup
