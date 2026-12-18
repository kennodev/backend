# identity-service

Service d'identité de TaskD : inscription, connexion, session.

## Lancer avec Docker

```bash
docker compose up --build
```

- API : http://localhost:3001/api/v1 (routes : `auth/register`, `auth/login`, `auth/logout`, `auth/me`)
- PostgreSQL : localhost:5433 (base `taskd`, schéma `identity`, migration jouée automatiquement)

Pour repartir d'une base vide : `docker compose down -v`.

## Tests

```bash
pnpm install
pnpm test:cov
```