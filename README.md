# CampusGrid — VIT-AP Campus Energy & Facilities Monitor

A full-stack microservices platform for real-time monitoring of VIT-AP (Vellore Institute of Technology, Andhra Pradesh) campus infrastructure — energy consumption, HVAC systems, temperature, CO2 levels, occupancy, and solar generation across 15 campus buildings. An ML model detects energy anomalies before they escalate.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Redux Toolkit, Recharts, Socket.io Client |
| Backend API | .NET Core 8, ASP.NET Web API, SignalR, EF Core |
| Realtime Server | Node.js, Socket.io, Express |
| ML Service | Python, FastAPI, Scikit-learn, Pandas |
| Reports Service | Node.js, PDFKit |
| Database | SQL Server (Entity Framework Core) |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Architecture | Microservices |

## Project Structure

```
campusgrid/
├── backend/
│   ├── CampusGrid.API/           # Controllers, Hubs, Entry point
│   ├── CampusGrid.Core/          # Entities, Interfaces, Services
│   ├── CampusGrid.Infrastructure/ # EF Core, Repositories
│   ├── realtime-server/          # Node.js WebSocket sensor simulator
│   ├── Dockerfile.backend
│   └── CampusGrid.sln
├── frontend/                     # React + Redux dashboard
├── ml-service/                   # Python FastAPI anomaly detection
├── reports-service/              # Node.js PDF report generator
├── docker-compose.yml
└── .github/workflows/ci-cd.yml
```

## Features

- Real-time energy monitoring across 15 VIT-AP buildings (AB-1, AB-2, Central Block, SAC, hostels, Food Street etc.)
- Live sensor data — kWh consumption, HVAC load, temperature, humidity, CO2 levels, occupancy, solar generation
- ML anomaly detection using Isolation Forest — flags unusual consumption patterns per building per metric
- Smart alerts — threshold-based and ML-driven, grouped by severity (Critical / Warning)
- Automated PDF compliance reports — daily campus report and per-building detail report
- WebSocket streaming — live data push via Node.js Socket.io + .NET SignalR
- Microservices architecture — independently deployable services
- Dockerized — single `docker-compose up --build` to run everything

## Screenshots
Dashboard:
> <img width="2841" height="1551" alt="image" src="https://github.com/user-attachments/assets/d53358dc-d9d8-4c0f-bf1e-9afd5d4d553a" />

Buildings:
<img width="2875" height="1544" alt="image" src="https://github.com/user-attachments/assets/78b8b2fb-99a9-4991-a874-1d1de7953f55" />

Alerts:
<img width="2879" height="1540" alt="image" src="https://github.com/user-attachments/assets/8f3338b4-dc0e-47d5-81bf-e937f539c878" />

Reports:
<img width="2872" height="1546" alt="image" src="https://github.com/user-attachments/assets/a0c5e8aa-0931-4047-ae94-b3741cd3c996" />





## Getting Started

### Run with Docker (recommended)

```bash
git clone https://github.com/lalitha2410/campusgrid.git
cd campusgrid
docker-compose up --build
```

### Service URLs

| Service | URL |
|---|---|
| React Dashboard | http://localhost:3000 |
| .NET API + Swagger | http://localhost:5000/swagger |
| Node.js Realtime | http://localhost:4000 |
| Python ML Service | http://localhost:8001/docs |
| Reports Service | http://localhost:8002 |

### Run services individually

**Frontend**
```bash
cd frontend && npm install && npm start
```

**Realtime Server**
```bash
cd backend/realtime-server && npm install && node index.js
```

**ML Service**
```bash
cd ml-service && pip install -r requirements.txt && uvicorn main:app --port 8001
```

**Reports Service**
```bash
cd reports-service && npm install && node index.js
```

**Backend + DB (requires Docker)**
```bash
docker-compose up db backend
```

## Testing

```bash
# ML service tests
cd ml-service && pytest tests/ -v

# .NET build check
cd backend && dotnet build CampusGrid.sln
```
