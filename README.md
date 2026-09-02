# Vehiko

Vehiko is a full-stack vehicle management app I built to keep important car information in one place. It lets me track maintenance, repairs, fuel fill-ups, OBD trouble codes, and upcoming service reminders for multiple vehicles.

## Why I Built It

I wanted a better way to organize vehicle records without relying on notes, receipts, and different apps. Vehiko gives each vehicle its own profile and makes it easy to see its service history, repair costs, active problems, and upcoming maintenance.

## Features

- Add, update, and delete vehicles
- Save the make, model, year, mileage, and part of the VIN
- Record maintenance history
- Track repairs and their costs
- Log fuel fill-ups and estimate fuel economy
- Save and manage OBD-II trouble codes
- Mark OBD codes as resolved
- Create and complete service reminders
- View active reminders and OBD codes from the dashboard
- Manage multiple vehicles from one place
- Import codes using an optional ELM327 OBD scanner

## Tech Stack

### Frontend

- React 18
- Vite
- React Router
- Axios
- CSS

### Backend

- Java 17
- Spring Boot 3.2
- Spring Web
- Spring Data JPA
- Bean Validation

### Database

- PostgreSQL 16
- H2 for local development

### OBD Helper

- Python 3
- Requests
- python-OBD
- pySerial

## Project Structure

```text
Vehiko/
├── backend/           Spring Boot REST API
├── frontend/          React and Vite frontend
├── obd-helper/        Optional Python OBD-II tool
├── docker-compose.yml PostgreSQL configuration
└── README.md
```

## Getting Started

### Requirements

Before running the project, make sure you have:

- [Java Development Kit 17](https://adoptium.net/)
- [Apache Maven](https://maven.apache.org/download.cgi)
- [Node.js 18 or newer](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)
- Python 3 if you want to use the OBD helper

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Mahdi2004755/Vehiko.git
cd Vehiko
```

### 2. Start PostgreSQL

Make sure Docker Desktop is running, then run this command from the main project folder:

```bash
docker compose up -d
```

This starts PostgreSQL with the following settings:

```text
Database: cargarage
Username: garage
Password: garage
Port: 5432
```

These settings match the backend configuration in:

```text
backend/src/main/resources/application.yml
```

### 3. Start the Backend

Open a terminal and run:

```bash
cd backend
mvn spring-boot:run
```

The backend will run at:

[http://localhost:8080](http://localhost:8080)

The API base path is:

[http://localhost:8080/api](http://localhost:8080/api)

### 4. Start the Frontend

Open another terminal from the main project folder and run:

```bash
cd frontend
npm install
npm run dev
```

Open the app in your browser:

[http://localhost:5173](http://localhost:5173)

## Running Without Docker

If PostgreSQL or Docker is unavailable, the backend can use the included H2 development database.

From the `backend` folder, run:

```bash
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev"
```

The H2 database runs in memory, so its data is cleared after the application stops.

## How to Use Vehiko

### Dashboard

The dashboard gives a quick overview of every vehicle. It shows:

- Total number of vehicles
- Open service reminders
- Active OBD trouble codes
- Estimated MPG from recent fuel entries

### Vehicle Profiles

Each vehicle has its own profile with separate sections for:

- Overview
- Service
- Repairs
- OBD codes
- Fuel
- Reminders

The overview stores basic information such as the vehicle’s name, make, model, year, mileage, and VIN snippet.

### Maintenance and Repairs

Maintenance records can include:

- Date
- Mileage
- Service description
- Notes
- Cost

Repairs are stored separately, making it easier to review repair history and expenses.

### Fuel Tracking

Fuel entries can be used to record:

- Fill-up date
- Mileage
- Fuel amount
- Total cost

Vehiko uses recent entries to provide a rough fuel-economy estimate.

### OBD Codes

Trouble codes can be entered manually or imported using the optional Python OBD helper. Codes can also be marked as resolved when the problem is fixed.

### Service Reminders

Service reminders help track upcoming work. A reminder can be marked as complete once the service has been performed.

## API Endpoints

### Vehicles

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/cars` | Returns all vehicles |
| `POST` | `/api/cars` | Creates a vehicle |
| `GET` | `/api/cars/{id}` | Returns one vehicle |
| `PUT` | `/api/cars/{id}` | Updates a vehicle |
| `DELETE` | `/api/cars/{id}` | Deletes a vehicle |

### Vehicle Records

| Resource | Endpoint |
|---|---|
| Maintenance | `/api/cars/{id}/maintenance` |
| Repairs | `/api/cars/{id}/repairs` |
| Fuel entries | `/api/cars/{id}/fuel` |
| OBD codes | `/api/cars/{id}/obd-codes` |
| Service reminders | `/api/cars/{id}/reminders` |
| Dashboard | `/api/dashboard` |

These endpoints support the operations needed to create, view, update, resolve, or delete records.

## OBD Helper

Vehiko includes an optional Python tool that can send OBD-II trouble codes to the backend.

### Setup

```bash
cd obd-helper
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\activate
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### Manual Code Import

Replace `1` with the ID of your vehicle:

```bash
python obd_sync.py --car-id 1 --stdin
```

Enter the OBD codes you want to add.

### Scan With an ELM327 Adapter

Connect a compatible ELM327 adapter and run:

```bash
python obd_sync.py --car-id 1 --scan
```

To preview the results without sending anything to the API, add:

```bash
--dry-run
```

More information is available in `obd-helper/README.md`.

## Troubleshooting

### Docker Does Not Start

If you receive an error mentioning `dockerDesktopLinuxEngine` or `pipe not found`, open Docker Desktop and wait for it to finish starting.

### PostgreSQL Connection Error

Check whether the database container is running:

```bash
docker compose ps
```

If it is stopped, start it again:

```bash
docker compose up -d
```

### Frontend Cannot Reach the Backend

Confirm that:

- The backend is running on port `8080`
- The frontend is running on port `5173`
- PostgreSQL is running on port `5432`

### Port Already in Use

Close the program using port `5173`, `5432`, or `8080`, then restart Vehiko.

## Future Improvements

Some features I would like to add in the future include:

- User accounts and authentication
- Vehicle image uploads
- Receipt uploads
- Maintenance-cost reports
- Better fuel-economy charts
- Cloud deployment
- Mobile-friendly OBD scanning

## Author

Created by [Mahdi2004755](https://github.com/Mahdi2004755).
