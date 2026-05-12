# Car Garage

A full-stack **vehicle logbook**: manage cars, maintenance, repairs, OBD trouble codes, fuel fills, and service reminders. Dark, card-based UI with a Spring Boot REST API and PostgreSQL storage.

**Author:** [Mahdi2004755](https://github.com/Mahdi2004755)

---

## What this project is

**Car Garage** is a local-first web app for tracking everything you do to each vehicle—scheduled service, shop repairs, scanner codes, gas mileage, and upcoming reminders. The dashboard gives a quick fleet overview (open reminders, active OBD codes, rough MPG from the last two fuel entries).

---

## Tech stack

| Layer | Technology |
|--------|------------|
| **Frontend** | React 18, Vite 5, React Router, Axios |
| **Backend** | Java 17, Spring Boot 3.2, Spring Web, Spring Data JPA, Bean Validation |
| **Database** | PostgreSQL 16 (Docker), or in-memory **H2** for quick dev (`dev` profile) |
| **OBD helper** | Python 3, `requests`, optional `python-OBD` + `pyserial` for live ELM327 reads |

REST API base path: **`/api`**

---

## What you need installed (prerequisites)

Install these on your machine before running the app:

1. **Java Development Kit (JDK) 17**  
   Spring Boot 3 requires Java 17+. [Microsoft OpenJDK 17](https://learn.microsoft.com/en-us/java/openjdk/download) or [Eclipse Temurin 17](https://adoptium.net/) are fine.

2. **Apache Maven 3.9+**  
   Used to build and run the backend (`mvn spring-boot:run`). [Download Maven](https://maven.apache.org/download.cgi) and add `bin` to your `PATH`, or use your IDE’s bundled Maven.

3. **Node.js 18+ (LTS recommended)** and **npm**  
   For the Vite frontend (`npm install`, `npm run dev`). [nodejs.org](https://nodejs.org/)

4. **Docker Desktop** (recommended)  
   For PostgreSQL via Compose. [Docker Desktop](https://www.docker.com/products/docker-desktop/) — start it and wait until the engine is running.

5. **Python 3** (optional)  
   Only if you use the `obd-helper` CLI to push codes to the API.

6. **Git**  
   To clone and push this repository.

---

## Quick start

### 1. Database (PostgreSQL)

From the **root of this repository** (the folder that contains `docker-compose.yml`):

```bash
docker compose up -d
```

This starts Postgres with database **`cargarage`**, user **`garage`**, password **`garage`**, port **`5432`** — matching `backend/src/main/resources/application.yml`.

If Docker is not running, see [Docker troubleshooting](#docker-troubleshooting) below, or run the backend with the **H2 dev profile** (no Postgres) in step 2.

### 2. Backend API

```bash
cd backend
mvn spring-boot:run
```

- Default: **PostgreSQL** on `localhost:5432`.
- **Without Docker / Postgres:** use in-memory H2:

  ```bash
  mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev"
  ```

API: **http://localhost:8080/api**

### 3. Frontend UI

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** — Vite proxies `/api` to `http://localhost:8080`.

---

## Docker troubleshooting

If you see an error about **`dockerDesktopLinuxEngine`** or “pipe not found”, **Docker Desktop is not running**. Start Docker Desktop from your OS menu and wait until it is fully up.

On Windows you can also run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/ensure-docker.ps1
```

---

## REST API overview

| Resource | Typical routes |
|----------|----------------|
| Cars | `GET/POST /api/cars`, `GET/PUT/DELETE /api/cars/{id}` |
| Maintenance | `GET/POST /api/cars/{id}/maintenance`, `DELETE .../maintenance/{recordId}` |
| Repairs | `GET/POST /api/cars/{id}/repairs`, `DELETE .../repairs/{repairId}` |
| OBD codes | `GET/POST /api/cars/{id}/obd-codes`, `PATCH .../obd-codes/{codeId}`, `DELETE ...` |
| Fuel | `GET/POST /api/cars/{id}/fuel`, `DELETE .../fuel/{fuelId}` |
| Reminders | `GET /api/cars/{id}/reminders`, `POST`, `PATCH .../reminders/{id}/complete?value=`, `DELETE` |
| Dashboard | `GET /api/dashboard` |

---

## OBD helper (optional)

See **`obd-helper/README.md`** for installing Python dependencies and posting codes with `--stdin` or `--scan` (ELM327).

---

## Repository layout

```
backend/          Spring Boot + JPA
frontend/         React + Vite
obd-helper/       Python CLI
scripts/          ensure-docker.ps1, github-login.ps1 (Windows)
docker-compose.yml
```

---

## Push to your GitHub ([Mahdi2004755](https://github.com/Mahdi2004755))

This folder is already a **Git** repository with an initial commit on branch **`main`**.

1. On GitHub, create a **new empty repository** (no README, no `.gitignore`):  
   [github.com/new](https://github.com/new) — repository name: **`vehicle-logbook`** (empty repo, no README).

2. **Authenticate with GitHub** (Git no longer accepts your GitHub *password* over HTTPS). Pick one:

   **Option A — Browser login (easiest, recommended)**  
   From this repo folder:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts/github-login.ps1
   ```

   Or run: `git credential-manager github login`  
   Complete the browser flow, then push.

   **Option B — Personal Access Token (PAT)**  
   GitHub → **Settings** → **Developer settings** → **Personal access tokens** → create a token with **`repo`** scope.  
   When `git push` asks for a password, paste the **token** (not your GitHub password).

   If you already saved a wrong password, clear it: **Windows** → *Credential Manager* → *Windows Credentials* → remove any `git:https://github.com` entry, then push again.

3. In this project directory, set the remote (first time only) and push:

   ```bash
   git remote add origin https://github.com/Mahdi2004755/vehicle-logbook.git
   git push -u origin main
   ```

   If you see `remote origin already exists`, use:

   ```bash
   git remote set-url origin https://github.com/Mahdi2004755/vehicle-logbook.git
   git push -u origin main
   ```

   If GitHub shows a different default branch name, follow its instructions, or use:

   ```bash
   git push -u origin main:main
   ```

4. Optional: install [GitHub CLI](https://cli.github.com/) for next time: `gh auth login` then `gh repo create`.

---

## License

You may add a `LICENSE` file of your choice; none is included by default.
