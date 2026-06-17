#!/bin/sh
# Bootstraps the Let's Encrypt certificate for the nginx service.
# Run ONCE on the server after DNS for $DOMAIN points here and ports 80/443 are open:
#   ./init-letsencrypt.sh
# Reads DOMAIN and CERTBOT_EMAIL from .env. Set STAGING=1 while testing to dodge
# Let's Encrypt rate limits, then re-run with STAGING=0 for the real certificate.
set -e

# Load DOMAIN / CERTBOT_EMAIL from .env if present.
if [ -f ./.env ]; then
  set -a
  . ./.env
  set +a
fi

: "${DOMAIN:?Set DOMAIN in .env (e.g. drivefy.example.com)}"
EMAIL="${CERTBOT_EMAIL:-admin@${DOMAIN}}"
STAGING="${STAGING:-0}"
RSA_KEY_SIZE=4096
DATA_PATH="./certbot"

if [ -d "$DATA_PATH/conf/live/$DOMAIN" ]; then
  printf 'Certificate for %s already exists. Re-issue? (y/N) ' "$DOMAIN"
  read -r resp
  case "$resp" in [Yy]*) ;; *) echo "Aborted."; exit 0 ;; esac
fi

echo "### Downloading recommended TLS parameters ..."
mkdir -p "$DATA_PATH/conf" "$DATA_PATH/www"
if [ ! -e "$DATA_PATH/conf/options-ssl-nginx.conf" ] || [ ! -e "$DATA_PATH/conf/ssl-dhparams.pem" ]; then
  curl -sfL "https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/src/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf" \
    > "$DATA_PATH/conf/options-ssl-nginx.conf"
  curl -sfL "https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem" \
    > "$DATA_PATH/conf/ssl-dhparams.pem"
fi

echo "### Creating a dummy certificate so nginx can start ..."
LIVE_PATH="/etc/letsencrypt/live/$DOMAIN"
docker compose run --rm --entrypoint "\
  sh -c 'mkdir -p $LIVE_PATH && \
  openssl req -x509 -nodes -newkey rsa:1024 -days 1 \
    -keyout $LIVE_PATH/privkey.pem \
    -out $LIVE_PATH/fullchain.pem \
    -subj /CN=localhost'" certbot

echo "### Starting nginx ..."
docker compose up --force-recreate -d nginx

echo "### Deleting the dummy certificate ..."
docker compose run --rm --entrypoint "\
  sh -c 'rm -Rf /etc/letsencrypt/live/$DOMAIN && \
  rm -Rf /etc/letsencrypt/archive/$DOMAIN && \
  rm -Rf /etc/letsencrypt/renewal/$DOMAIN.conf'" certbot

echo "### Requesting the Let's Encrypt certificate for $DOMAIN ..."
staging_arg=""
[ "$STAGING" != "0" ] && staging_arg="--staging"

# Includes the www SAN so the www -> apex HTTPS redirect works. Requires
# www.$DOMAIN to also resolve to this server; drop the second -d if you don't
# use www (and remove the www server block from the nginx template).
docker compose run --rm --entrypoint "\
  certbot certonly --webroot -w /var/www/certbot \
    $staging_arg \
    --email $EMAIL \
    -d $DOMAIN -d www.$DOMAIN \
    --rsa-key-size $RSA_KEY_SIZE \
    --agree-tos \
    --no-eff-email \
    --force-renewal" certbot

echo "### Reloading nginx ..."
docker compose exec nginx nginx -s reload

echo "### Done. https://$DOMAIN should now be live."
