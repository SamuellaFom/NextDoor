# API REST - Node.js / TypeScript / PostgreSQL - NEO4J - MONGODB

API REST complète construite avec Node.js, Express et TypeScript, connectée aux bases de données PostgreSQL, Neo4j, MongoDB. Le tout est conteneurisé avec Docker, documenté avec Swagger, et prêt pour un déploiement en production.

---

## Fonctionnalités

- API RESTful en TypeScript
- Documentation Swagger
- Authentification JWT
- Bases de données PostgreSQL, Neo4j, MongoBD
- Fichiers de migration et fixtures
- Environnements dev / prod séparés
- Docker + docker-compose (multi-environnements)

---

## Lancer en développement

```bash
cp .env.dev .env

npm run migration:run

npm run fixtures:dev

npm run start:dev
```

* API : [http://localhost:3000/v1](http://localhost:3000/v1)
* Swagger : [http://localhost:3000/v1/docs](http://localhost:3000/v1/docs)

---

## Commandes utiles

```bash
npm run build            # Compile TypeScript
npm run start:prod       # Démarre l'app en production
```

---