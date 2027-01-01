# syntax=docker/dockerfile:1

# ============================================================
# Base : PHP 8.4 FPM + extensions Laravel/Filament + Composer
# ============================================================
FROM php:8.4-fpm-alpine AS base

RUN apk add --no-cache \
        libpq-dev libzip-dev icu-dev oniguruma-dev \
        freetype-dev libjpeg-turbo-dev libpng-dev libwebp-dev libavif-dev \
    && apk add --no-cache --virtual .build-deps $PHPIZE_DEPS \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp --with-avif \
    && docker-php-ext-install -j"$(nproc)" \
        pdo_pgsql pgsql gd zip intl bcmath opcache pcntl exif \
    && apk del .build-deps

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY docker/php/php.ini /usr/local/etc/php/conf.d/zz-app.ini
COPY docker/php/entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint

# ============================================================
# Dev : le code est monté en volume (hot reload), deps au démarrage
# ============================================================
FROM base AS dev
ENV APP_ENV=local
ENTRYPOINT ["entrypoint"]
CMD ["php-fpm", "-F"]

# ============================================================
# Vendor : dépendances de prod figées dans une couche cache
# ============================================================
FROM base AS vendor
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --prefer-dist --no-interaction --no-progress

# ============================================================
# Prod : image immuable (code + vendor optimisé)
# ============================================================
FROM base AS prod
ENV APP_ENV=production
COPY . /var/www/html
COPY --from=vendor /var/www/html/vendor ./vendor
RUN composer dump-autoload --optimize --no-dev --no-interaction \
    && php artisan filament:assets \
    && ln -s ../storage/app/public public/storage \
    && chown -R www-data:www-data storage bootstrap/cache
ENTRYPOINT ["entrypoint"]
CMD ["php-fpm", "-F"]

# ============================================================
# nginx de prod : public/ issu de la même image que le code
# ============================================================
FROM nginx:1.27-alpine AS static
COPY --from=prod /var/www/html/public /var/www/html/public
