# Instagram-like

A simple Instagram-like application featuring authentication, posts, comments, and basic social interactions. Built with a .NET backend, Vue.js frontend, and Docker deployment.

---

## Table of Contents
- [Instagram-like](#instagram-like)
  - [Table of Contents](#table-of-contents)
  - [Tools Used](#tools-used)
    - [Deployment](#deployment)
    - [Backend](#backend)
    - [Frontend](#frontend)
  - [Functionalities](#functionalities)
    - [Deployment](#deployment-1)
    - [Backend](#backend-1)
    - [Frontend](#frontend-1)
  - [How It Works](#how-it-works)
    - [Deployment](#deployment-2)
    - [Backend](#backend-2)
    - [Frontend](#frontend-2)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)

---

## Tools Used

### Deployment
- **Docker Desktop** v4.43.2

### Backend
- **.NET** 8.0.19
- **Swagger UI** v5.27.1
- **JetBrains Rider** 2025.1.4

### Frontend
- **Node.js** v20.19.4
- **Vue.js** v3.5.18
- **TypeScript** v5.9.2
- **CSS3** (no framework)
- **Visual Studio Code** v1.102

---

## Functionalities

### Deployment
- Containers are named `frontend` and `backend` by default.
- The frontend runs on **port 5173** and the backend on **port 5000**.
- Ports can be changed in `docker-compose.yml` at the root of the project.

### Backend
- **Users**
  - CRUD operations: `id`, `username`, `email`, `password`
- **Posts**
  - CRUD operations: `id`, `date`, `description`, `imageUrls`, `userId`
- **Comments**
  - CRUD operations: `id`, `content`, `userId`, `postId`
- Integrated **Swagger UI** for API exploration.  
  Example: if the backend runs on port `5000`, visit `http://localhost:5000/swagger` to view available endpoints.

### Frontend
- **Authentication**
  - Login with an existing account
  - Create a new account
  - Password reset using a temporary code (code displayed in console for demo purposes)
  - Clear error and success messages
- **Social Features**
  - Create, update, and delete your own posts
  - Comment on posts, edit, and delete your own comments
  - Delete your account
  - User-friendly error and success feedback

---

## How It Works

### Deployment
- The app uses Docker to containerize both backend and frontend services.
- `docker-compose.yml` orchestrates the build and network configuration.
- After running `docker-compose up --build`, both services are accessible via their respective ports.

### Backend
- Built with .NET Web API to handle RESTful requests.
- Swagger provides interactive API documentation.
- Data is stored in a database (specify here: e.g., PostgreSQL, SQL Server, or in-memory DB if applicable).
- Authentication and authorization are handled through backend logic (session or JWT — specify here).

### Frontend
- Built with Vue 3 + TypeScript.
- Communicates with backend API via HTTP requests (Axios or Fetch).
- State management handled locally (or mention Vuex/Pinia if used).
- Fully responsive design with pure CSS.

---

## Getting Started

### Prerequisites
- Docker Desktop installed
- Node.js installed (if running frontend locally)
- .NET SDK installed (if running backend locally)

### Installation
1. Clone the repository:
   ```bash
   git clone https://gitlab.com/KRighini/instagram-like.git
   cd instagram-like
