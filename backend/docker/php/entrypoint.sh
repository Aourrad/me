#!/bin/sh
set -e

cd /var/www/html

# .env (dev : copié depuis .env.example s'il manque). En prod, seul l'environnement fait foi :
# une variable oubliée ne doit pas prendre une valeur d'exemple.
if [ "$APP_ENV" != "production" ] && [ ! -f .env ] && [ -f .env.example ]; then
    cp .env.example .env
fi

# Dépendances (dev : le volume ne contient pas vendor au premier run)
if [ ! -d vendor ]; then
    echo "→ composer install…"
    composer install --no-interaction --prefer-dist --no-progress
fi

# Clé d'application
if [ -z "$APP_KEY" ] && ! grep -q '^APP_KEY=base64' .env 2>/dev/null; then
    php artisan key:generate --force || true
fi

# Attente de la base puis migrations
echo "→ attente de la base de données…"
i=0
until php artisan migrate --force 2>/dev/null; do
    i=$((i + 1))
    if [ "$i" -ge 30 ]; then
        echo "！ base indisponible, on continue sans migrer."
        break
    fi
    sleep 2
done

# Lien de stockage public + assets Filament
php artisan storage:link 2>/dev/null || true
php artisan filament:assets 2>/dev/null || true

# Optimisations en production
if [ "$APP_ENV" = "production" ]; then
    php artisan optimize 2>/dev/null || true
    # Les commandes ci-dessus tournent en root ; php-fpm écrit en www-data.
    chown -R www-data:www-data storage bootstrap/cache
else
    # Dev : le code est monté depuis le poste. On ouvre l'écriture au groupe de php-fpm sans
    # changer le propriétaire, pour que les fichiers restent modifiables sur le poste.
    chgrp -R www-data storage bootstrap/cache
    chmod -R ug+rwX storage bootstrap/cache
    find storage bootstrap/cache -type d -exec chmod g+s {} +
fi

exec "$@"
