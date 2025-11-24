# Nos chers voisins – Frontend + Backend

## Description
**Nos chers voisins** est une application composée d’un front-end (React + Vite) et d’un back-end (Node.js/Express).  
Le projet est entièrement containerisé avec **Docker Compose** pour simplifier l’installation et le déploiement.

---

## Installation & Lancement
Assurez-vous d'avoir **Docker** et **Docker Compose** installés sur votre machine.

1. **Cloner le projet :**

2. **Créer un fichier `.env` à la racine** 

3. **Lancer les services avec Docker Compose :**
   ```bash
   docker compose --env-file .env up --build -d
   ```

4. **Accéder aux services :**
   - Frontend : [http://localhost:3000/v1](http://localhost:3000/v1)
   - Backend : [http://localhost:8080/next-door](http://localhost:8080/next-door)

---

## Technologies principales

### **Frontend**
- React + Vite
- Bootstrap / Bootswatch
- Axios
- React Router
- Socket.io-client
- Moment.js

### **Backend**
- Node.js + Express
- JWT pour l’authentification
- Base de données (Neo4j / PostgreSQL / MongoDB)

---

## Commandes utiles
- **Arrêter les services :**
  ```bash
  docker compose down
  ```

- **Rebuild et relancer :**
  ```bash
  docker compose --env-file .env up --build -d
  ``` 
