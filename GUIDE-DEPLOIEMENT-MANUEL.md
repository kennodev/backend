# Déploiement manuel (simple) — backend

## Règle d'environnement

- Branche `develop` = **DEV** (API port `3045`)
- Branche `main` = **PROD** (API port `3047`)

## Comment les secrets/environnements fonctionnent

- `.env.example` est dans Git (modèle).
- `.env` est **local à chaque machine** (non commité) : c’est là que tu mets les secrets.
- Donc DEV et PROD ont des `.env` différents, chacun sur sa machine/environnement.
- Changer de branche Git **ne change pas** `.env` (normal, il n’est pas versionné). À toi de vérifier que `.env` correspond bien à la branche.

## Déploiement (DEV ou PROD)

1. Choisir la branche
```bash
git checkout develop   # DEV
# ou
git checkout main      # PROD
```

2. Mettre à jour le code
```bash
git pull
```

3. Créer/adapter `.env` (manuel)
```bash
cp .env.example .env   # première fois seulement
```

Puis éditer `.env` :

### DEV
- `PORT=3045`
- `NODE_ENV=development`
- `CORS_ORIGIN=http://localhost:3044`
- `COOKIE_SECURE=false`
- `POSTGRES_PASSWORD=...` (secret manuel)
- `DATABASE_URL=postgresql://taskd:<motdepasse>@db:5432/taskd`

### PROD
- `PORT=3047`
- `NODE_ENV=production`
- `CORS_ORIGIN=http://localhost:3046` (ou domaine réel du frontend)
- `COOKIE_SECURE=true`
- `POSTGRES_PASSWORD=...` (secret manuel fort)
- `DATABASE_URL=postgresql://taskd:<motdepasse>@db:5432/taskd`

4. Lancer
```bash
docker compose up -d --build
```

5. Migrations (DB)
```bash
docker compose run --rm backend node migrations/migrate.mjs
```

6. Vérifier
```bash
curl http://localhost:3045/api/v1/health   # DEV
curl http://localhost:3047/api/v1/health   # PROD
```

## Mise à jour

```bash
git pull
docker compose up -d --build
docker compose run --rm backend node migrations/migrate.mjs
```

## Logs / arrêt

```bash
docker compose logs -f backend
docker compose down
```

## CI/CD (GitHub Actions)

Le workflow `.github/workflows/deploy.yml` déploie automatiquement sur le serveur à chaque push :
- push sur `develop` -> déploie DEV
- push sur `main` -> déploie PROD

### Prérequis serveur (une fois)
- Repo cloné dans `~/groupe-8/backend`
- `.env` créé manuellement sur le serveur (bonnes valeurs DEV/PROD)
- Docker + Docker Compose installés
- Le serveur peut faire `git fetch` sur le repo GitHub

### Secrets GitHub à configurer (Settings > Secrets and variables > Actions)
- `SSH_HOST` : IP/host du serveur
- `SSH_USER` : utilisateur SSH (ex. `ubuntu`)
- `SSH_PRIVATE_KEY` : clé privée SSH autorisée sur le serveur
- `SSH_PORT` (optionnel, défaut `22`)

### Ce que fait le pipeline
1. Connexion SSH au serveur
2. `git fetch/reset` sur la branche poussée
3. Vérifie que `.env` existe
4. `docker compose up -d --build`
5. `docker compose run --rm backend node migrations/migrate.mjs`
6. Healthcheck local (`/api/v1/health`)

## Notes

- Ne jamais committer `.env`.
- Un seul `.env` par machine/environnement.
- Ports groupe 8 : site dev `3044`, API dev `3045`, site prod `3046`, API prod `3047`.