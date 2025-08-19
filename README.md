# Instagram-like Application

A modern **Instagram-inspired** full-stack application with authentication, posts, comments, password reset via email, and basic social interactions.  
Built with **.NET 8**, **Vue 3 + TypeScript**, and deployed in **Docker** with a real SQL Server database and **MailHog** for email testing.

---

## Table of Contents
- [Instagram-like Application](#instagram-like-application)
  - [Table of Contents](#table-of-contents)
  - [Tools \& Stack](#tools--stack)
    - [**Deployment**](#deployment)
    - [**Backend**](#backend)
    - [**Frontend**](#frontend)
    - [**Database**](#database)
    - [**MailHog**](#mailhog)
  - [Features](#features)
    - [**Deployment**](#deployment-1)
    - [**Backend**](#backend-1)
    - [**Frontend**](#frontend-1)
  - [How It Works](#how-it-works)
    - [**Deployment**](#deployment-2)
    - [**Continuous Integration / Deployment**](#continuous-integration--deployment)
    - [**Backend Testing**](#backend-testing)
      - [PostController Tests](#postcontroller-tests)
      - [CommentController Tests](#commentcontroller-tests)
      - [UserController Tests](#usercontroller-tests)
      - [RecoveryController Tests](#recoverycontroller-tests)
    - [**End-to-End Testing with Playwright**](#end-to-end-testing-with-playwright)
      - [How E2E Tests Work](#how-e2e-tests-work)
      - [Pipeline Integration](#pipeline-integration)

---

## Tools & Stack

### **Deployment**
- **Docker Desktop** `v4.43.2`
- **docker-compose** for multi-container orchestration
- Separate **Dockerfile** for backend & frontend
- **GitLab CI/CD** pipeline for automated testing and local deployment

### **Backend**
- **.NET** `8.0.19`
- **Swagger UI** `v5.27.1`
- **JetBrains Rider** `2025.1.4`
- **Automated Tests** on controllers (Post, Comment, User, Recovery) —  
  *If these tests fail, the Docker build will stop and the project will **not** deploy.*

### **Frontend**
- **Node.js** `v20.19.4`
- **Vue.js** `v3.5.18`
- **TypeScript** `v5.9.2`
- **CSS3** (no frameworks)
- **Visual Studio Code** `v1.102`

### **Database**
- **Microsoft SQL Server 2019 (MSSQL)** — Official Docker image:  
  `mcr.microsoft.com/mssql/server:2019-latest`
- Runs on **port 1433** inside Docker
- **Entity Framework Core** handles migrations & schema creation
- DB is created & seeded automatically on first boot
- **Default credentials** (change in `docker-compose.yml`):
  - `SA_PASSWORD=Pwd4Database!`
  - `DB_NAME=InstagramLike`

### **MailHog**
- **MailHog** for email testing (no real emails sent)
- SMTP server runs on **`mailhog:1025`**
- Web UI available at **[http://localhost:8025](http://localhost:8025)**
- Used for **password reset feature**:
  - Backend sends password reset email to MailHog SMTP
  - Check the MailHog web UI to read the reset code

---

## Features

### **Deployment**
- **Frontend** → port **5173**
- **Backend** → port **5000**
- **Database** → port **1433**
- **MailHog** → SMTP on `1025`, Web UI on `8025`
- Internal networking via Docker bridge

### **Backend**
- **Users**: CRUD (`id`, `username`, `email`, `password`)
- **Posts**: CRUD (`id`, `date`, `description`, `imageUrls[]`, `userId`)
- **Comments**: CRUD (`id`, `content`, `userId`, `postId`)
- **Password reset** via email (MailHog)
- Swagger docs at [http://localhost:5000/swagger](http://localhost:5000/swagger)
- **Automated Tests**:
  - `PostController`, `CommentController`, `UserController`, `RecoveryController`
  - Docker build stops if tests fail

### **Frontend**
- **Authentication**:
  - Login / register
  - Password reset with code from MailHog
- **Social**:
  - Create, edit, delete posts
  - Comment management
  - Account deletion
- **UX**:
  - Responsive layout
  - Instant feedback messages

---

## How It Works

### **Deployment**
- `docker-compose.yml` runs:
  1. Backend API (.NET 8)
  2. Frontend SPA (Vue 3)
  3. SQL Server 2019
  4. MailHog SMTP & Web UI
- Migrations auto-apply so DB is ready on first start
- Automated tests are run **before** the backend publishes —  
  if they fail, the build stops.

### **Continuous Integration / Deployment**
- **GitLab CI/CD** pipeline with two stages:
  1. **Test** – Builds the backend Docker image and runs automated tests inside the container.  
     If tests fail, the pipeline stops immediately.
  2. **Deploy** – Uses a local GitLab runner (tag: `local`) to pull the latest code, rebuild all services, and restart the application stack using `docker compose`.

### **Backend Testing**
Automated backend tests ensure all controllers behave as expected.

#### PostController Tests
- CRUD operations for posts (not included here, but run in pipeline)
- Stops deployment if any test fails

#### CommentController Tests
- `Get()` returns all comments
- `GetById(id)` returns comment or `NotFound`
- `Create(comment)` adds comment correctly
- `Update(id, comment)` returns `NoContent`, `NotFound`, or `BadRequest`
- `Delete(id)` removes comment or returns `NotFound`

#### UserController Tests
- `Get()` returns all users
- `GetById(id)` returns user or `NotFound`
- `Create(user)` adds a new user
- `Update(id, user)` returns `NoContent`, `NotFound`, or `BadRequest`
- `Delete(id)` removes user or returns `NotFound`

#### RecoveryController Tests
- `SendRecoveryCode(request)` returns `Ok` on valid input
- Returns `BadRequest` when email or code is missing

### **End-to-End Testing with Playwright**
This project uses **Playwright** to run automated browser-based E2E tests that verify the entire user flow — from account creation to post and comment management, and account deletion.

#### How E2E Tests Work
- Playwright opens a real browser and interacts with the frontend exactly as a user would.
- The tests simulate:
  1. User creation
  2. Password reset via MailHog
  3. Post creation, update, and deletion
  4. Comment creation, update, and deletion
  5. Account deletion
- For password reset, Playwright fetches the recovery code directly from the **MailHog API**.
- Additional tests verify:
  - Cannot access `/social` page without login
  - Login fails with invalid credentials
  - Duplicate user/email creation fails
  - Empty comment cannot be added or updated

**Important :**

If you want to record a test and generate code based on the actions you do run :
  ```bash
  npx playwright codegen https://link-you-want-to-test.com
  ```

#### Pipeline Integration
In the GitLab pipeline, Playwright tests run **during the deploy stage** on the `staging` branch:
1. Rebuild all Docker services
2. Install Playwright dependencies in the frontend container
3. Run:
   ```bash
   npx playwright test
