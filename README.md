# ⚡ CampusGrid — VIT-AP Campus Energy & Facilities Monitor

A full-stack microservices platform for real-time monitoring of VIT-AP (Vellore Institute of Technology, Andhra Pradesh) campus infrastructure — energy consumption, HVAC systems, elevators, labs, and solar generation. ML predicts energy anomalies and equipment failures before they happen.

## 🚀 Tech Stack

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

## 📁 Project Structure

```
campusgrid/
├── backend/
│   ├── CampusGrid.API/         # Controllers, Hubs, Entry point
│   ├── CampusGrid.Core/        # Entities, Interfaces, Services
│   ├── CampusGrid.Infrastructure/ # EF Core, Repositories
│   ├── realtime-server/        # Node.js WebSocket simulator
│   ├── Dockerfile.backend
│   └── CampusGrid.sln
├── frontend/                   # React + Redux dashboard
├── ml-service/                 # Python FastAPI anomaly detection
├── reports-service/            # Node.js PDF report generator
├── docker-compose.yml
└── .github/workflows/ci-cd.yml
```

## ⚙️ Features

- 🏛️ **Campus Map Dashboard** — live energy heatmap across all buildings
- ⚡ **Real-time Energy Monitoring** — kWh, HVAC load, solar generation
- 🤖 **ML Anomaly Detection** — Isolation Forest flags unusual consumption
- 🌡️ **HVAC & Environment** — temperature, humidity, CO2 per building
- 🔔 **Smart Alerts** — threshold + ML-driven alerts with severity levels
- 📄 **Automated Reports** — daily/weekly PDF energy compliance reports
- 🏗️ **Microservices Architecture** — independently deployable services
- ☁️ **Cloud Ready** — Dockerized + GitHub Actions CI/CD

## 🛠️ Getting Started

### Run with Docker (recommended)
```bash
git clone https://github.com/yourusername/campusgrid.git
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

## 🧪 Testing
```bash
# ML service tests
cd ml-service && pytest tests/ -v

# .NET build check
cd backend && dotnet build CampusGrid.sln
```

## 📋 Agile Board
Sprint tracking via [GitHub Projects](../../projects)
