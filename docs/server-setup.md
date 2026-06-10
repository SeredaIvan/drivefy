# Server Setup Guide

## 1. Prepare the remote server (one-time)

```bash
# Install Docker + Compose plugin
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER   # re-login after this

# Install Git
sudo apt-get install -y git

# Clone the repo
git clone https://gitlab.com/YOUR_NAMESPACE/drivefy.git /srv/drivefy
cd /srv/drivefy

# Create .env from example and fill in real values
cp .env.example .env
nano .env
```

## 2. GitLab CI/CD Variables (Settings → CI/CD → Variables)

| Variable                  | Description                                  | Protected | Masked |
|---------------------------|----------------------------------------------|-----------|--------|
| `SSH_PRIVATE_KEY`         | Private key of the deploy user               | ✅        | ✅     |
| `DEPLOY_HOST`             | Server IP or domain                          | ✅        | ❌     |
| `DEPLOY_USER`             | SSH user (e.g. `ubuntu`)                     | ✅        | ❌     |
| `DEPLOY_PATH`             | Absolute path on server (e.g. `/srv/drivefy`)| ✅        | ❌     |
| `DB_DATABASE`             | PostgreSQL database name                     | ✅        | ❌     |
| `DB_USERNAME`             | PostgreSQL user                              | ✅        | ❌     |
| `DB_PASSWORD`             | PostgreSQL password                          | ✅        | ✅     |
| `JWT_SECRET`              | JWT signing secret (≥32 chars)               | ✅        | ✅     |
| `STRIPE_SECRET_KEY`       | Stripe live/test secret key                  | ✅        | ✅     |
| `STRIPE_WEBHOOK_SECRET`   | Stripe webhook signing secret                | ✅        | ✅     |
| `STRIPE_CURRENCY`         | e.g. `usd`                                   | ✅        | ❌     |
| `COMMISSION_RATE`         | e.g. `0.05`                                  | ✅        | ❌     |
| `NEXT_PUBLIC_API_URL`     | `http://YOUR_DOMAIN/api`                     | ✅        | ❌     |

## 3. GitLab Runner (on the same server)

```bash
# Install runner
curl -L "https://packages.gitlab.com/install/repositories/runner/gitlab-runner/script.deb.sh" | sudo bash
sudo apt-get install -y gitlab-runner

# Register (docker executor)
sudo gitlab-runner register \
  --url https://gitlab.com \
  --registration-token YOUR_TOKEN \
  --executor docker \
  --docker-image docker:26 \
  --docker-volumes /var/run/docker.sock:/var/run/docker.sock \
  --description "drivefy-runner" \
  --tag-list "docker,drivefy"
```

> Mounting `/var/run/docker.sock` lets the runner build images without DinD overhead.

## 4. SSH key for deploy

```bash
# Generate a dedicated deploy key
ssh-keygen -t ed25519 -C "gitlab-deploy" -f ~/.ssh/deploy_key -N ""

# Add the public key to authorized_keys on the server
cat ~/.ssh/deploy_key.pub >> ~/.ssh/authorized_keys

# Copy the PRIVATE key into GitLab CI variable SSH_PRIVATE_KEY
cat ~/.ssh/deploy_key
```

## 5. Architecture

```
Internet
   │
  :80
   │
 NGINX  ──── /api/*      ──► NestJS :3000
         ──── /uploads/* ──► NestJS :3000 (static files)
         ──── /*         ──► Next.js :3001 (incl. deep links)
                                │
                           PostgreSQL :5432 (internal only)
```

All services are on a private `internal` bridge network; only NGINX is published on port 80.

## 6. First manual deploy (before CI is set up)

```bash
cd /srv/drivefy
cp .env.example .env && nano .env   # fill real values

docker compose build
docker compose run --rm migrate
docker compose up -d
```

## 7. HTTPS (optional, recommended)

Install Certbot and add an NGINX SSL config — replace the `listen 80` block with:

```nginx
listen 443 ssl;
ssl_certificate     /etc/letsencrypt/live/DOMAIN/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/DOMAIN/privkey.pem;
```

And add an HTTP→HTTPS redirect server block.
