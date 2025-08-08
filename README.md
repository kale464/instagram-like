# Instagram-like Application

A modern **Instagram-inspired** full-stack application with authentication, posts, comments, and basic social interactions.  
Built with **.NET 8**, **Vue 3 + TypeScript**, and deployed in **Docker** with a real SQL Server database.

---

## Table of Contents
- [Instagram-like Application](#instagram-like-application)
  - [Table of Contents](#table-of-contents)
  - [Tools \& Stack](#tools--stack)
    - [**Deployment**](#deployment)
    - [**Backend**](#backend)
    - [**Frontend**](#frontend)
    - [**Database**](#database)
  - [Features](#features)
    - [**Deployment**](#deployment-1)
    - [**Backend**](#backend-1)
    - [**Frontend**](#frontend-1)
  - [How It Works](#how-it-works)
    - [**Deployment**](#deployment-2)
    - [**Backend**](#backend-2)
    - [**Frontend**](#frontend-2)
  - [Getting Started](#getting-started)
    - [**Prerequisites**](#prerequisites)
    - [**Installation**](#installation)

---

## Tools & Stack

### **Deployment**
- **Docker Desktop** `v4.43.2`
- **docker-compose** for multi-container orchestration
- **Dockerfile** one for the backend and one for the frontend to build them correctly

### **Backend**
- **.NET** `8.0.19`
- **Swagger UI** `v5.27.1` (auto API documentation)
- **JetBrains Rider** `2025.1.4` (development IDE)

### **Frontend**
- **Node.js** `v20.19.4`
- **Vue.js** `v3.5.18`
- **TypeScript** `v5.9.2`
- **CSS3** (pure, no frameworks)
- **Visual Studio Code** `v1.102`

### **Database**
- **Microsoft SQL Server 2019 (MSSQL)** — Official Docker image: `mcr.microsoft.com/mssql/server:2019-latest`
- Default SQL Server container runs on port **1433**
- Entity Framework Core (`Microsoft.EntityFrameworkCore.SqlServer`) handles migrations & schema creation
- On first container build, the database is automatically created & seeded via `dotnet ef database update`
- **Credentials** (change in `docker-compose.yml`):
  - `SA_PASSWORD=Pwd4Database!`
  - `DB_NAME=InstagramLike`

---

## Features

### **Deployment**
- Frontend container → port **5173**
- Backend container → port **5000**
- Database container → port **1433**
- All networking handled via Docker internal bridge  
  (no need to expose DB to the internet unless required)

### **Backend**
- **Users**
  - Create / Read / Update / Delete
  - Fields: `id`, `username`, `email`, `password`
- **Posts**
  - Create / Read / Update / Delete
  - Fields: `id`, `date`, `description`, `imageUrls[]`, `userId`
- **Comments**
  - Create / Read / Update / Delete
  - Fields: `id`, `content`, `userId`, `postId`
- Interactive API docs via Swagger at  
  **`http://localhost:5000/swagger`**

### **Frontend**
- **Authentication**
  - Login & register new accounts
  - Password reset (temporary code shown in console for demo)
- **Social Features**
  - Create / edit / delete posts
  - Comment on posts, edit / delete own comments
  - Delete current account
- **UX Enhancements**
  - Instant error & success feedback
  - Fully responsive design

---

## How It Works

### **Deployment**
- **`docker-compose.yml`** spins up:
  1. Backend (.NET API)
  2. Frontend (Vue app)
  3. SQL Server 2022 database
- **Migrations** run automatically so the DB is ready on first boot (empty on first boot)

### **Backend**
- RESTful API built in **ASP.NET Core**
- Uses **Entity Framework Core** for ORM
- **MSSQL** stores all persistent data
- Clean separation of models: `User`, `Post`, `Comment`

### **Frontend**
- Vue 3 + TypeScript SPA
- Uses Fetch API for backend communication
- Local state management (simple refs/computed)  
  — no Vuex/Pinia required
- CSS-based responsive design

---

## Getting Started

### **Prerequisites**
- Docker Desktop installed
- Node.js (optional, for running frontend locally)
- .NET SDK 8 (optional, for running backend locally)

### **Installation**
1. **Clone the repository**
   ```bash
   git clone https://gitlab.com/KRighini/instagram-like.git
   cd instagram-like