# two-tier-node-app 🐳

A two-tier web application built with **Node.js + Express** and **MySQL**, containerized with Docker. This project is designed as a hands-on learning project for Docker networking, Docker Compose, and later — Kubernetes and Jenkins CI/CD.

---

## Tech Stack

| Layer    | Technology          |
|----------|---------------------|
| Backend  | Node.js + Express   |
| Database | MySQL               |
| Runtime  | Docker              |
| Orchestration (soon) | Kubernetes |
| CI/CD (soon) | Jenkins        |

---

## Project Structure

```
two-tier-node-app/
├── app.js                 # Express backend (REST API)
├── package.json
├── Dockerfile             # Node.js container image
├── docker-compose.yml     # Multi-container setup
├── .env.example           # Environment variable template
├── .gitignore
└── public/
    └── index.html         # Frontend UI
```

---

## Getting Started

### Prerequisites
- Docker Desktop installed and running

### 1. Clone the repository
```bash
git clone https://github.com/your-username/two-tier-node-app.git
cd two-tier-node-app
```

### 2. Set up environment variables
```bash
cp .env.example .env
# Edit .env and set your MySQL password
```

### 3. Build the Node.js image
```bash
docker build -t two-tier-backend .
```

### 4. Start with Docker Compose
```bash
docker compose up -d
```

### 5. Open the app
```
http://localhost:3000
```

---

## Manual Docker Networking (Learning Purpose)

Run containers manually to understand Docker networking:

```bash
# 1. Create a custom bridge network
docker network create todo-network

# 2. Run MySQL container
docker run -d \
  --name mysql-db \
  --network todo-network \
  -e MYSQL_ROOT_PASSWORD=yourpassword \
  -e MYSQL_DATABASE=devops \
  -v todo-mysql-data:/var/lib/mysql \
  mysql

# 3. Build and run the Node app
docker build -t two-tier-backend .

docker run -d \
  --name node-app \
  --network todo-network \
  -p 3000:3000 \
  -e DB_HOST=mysql-db \
  -e DB_USER=root \
  -e DB_PASSWORD=yourpassword \
  -e DB_NAME=devops \
  two-tier-backend
```

> **Key concept:** When both containers are on the same Docker network, the container name (`mysql-db`) acts as the hostname. No IP address needed!

---

## API Endpoints

| Method | Endpoint         | Description         |
|--------|-----------------|---------------------|
| GET    | /api/todos       | Get all todos       |
| POST   | /api/todos       | Create a new todo   |
| PUT    | /api/todos/:id   | Toggle completed    |
| DELETE | /api/todos/:id   | Delete a todo       |
| GET    | /health          | Health check        |

---

## Environment Variables

| Variable            | Description              | Default     |
|--------------------|--------------------------|-------------|
| DB_HOST            | MySQL container hostname | localhost   |
| DB_USER            | MySQL username           | root        |
| DB_PASSWORD        | MySQL password           | —           |
| DB_NAME            | Database name            | devops      |
| PORT               | App port                 | 3000        |

---

## Roadmap

- [x] Dockerize Node.js app
- [x] Connect to MySQL via Docker network
- [x] Persist data with Docker volumes
- [x] Docker Compose setup
- [ ] Kubernetes deployment (Deployments, Services, ConfigMaps)
- [ ] Jenkins CI/CD pipeline
- [ ] Push image to Docker Hub via pipeline

---

## License

MIT