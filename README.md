<div align="center">

# 🚛 TruckWise — Torre de Controle Logística, Telemetria & Visão Computacional

**Plataforma full-stack de monitoramento inteligente de frotas em tempo real**, combinando **Torre de Controle Web**, **App Mobile do Motorista**, **API REST NestJS + Prisma** e **Visão Computacional (IA)** para detecção de ocupação, prevenção de desvio/roubo de carga e rastreamento GPS.

[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Native](https://img.shields.io/badge/React_Native-Expo_54-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-5.14-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-Local_DB-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python FastAPI](https://img.shields.io/badge/Python_AI-FastAPI_%2B_OpenCV-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)

</div>

---

## 🎯 Visão Geral & Diferenciais

O transporte rodoviário de cargas sofre diariamente com **furtos/desvios de mercadorias**, **ociosidade de espaço em baús/caçambas** e **baixa visibilidade operacional em tempo real**. O **TruckWise** resolve esses gargalos unindo três camadas integradas:

- **🛡️ Torre de Controle Web (Dark Mode Zinc/Emerald):** KPIs em tempo real, gráficos analíticos de ocupação de carga e status da frota, mapa interativo com roteirização **Leaflet + OSRM**, modais de detalhes completos por veículo/viagem, feed de alertas inteligentes e exportação de relatórios **CSV**.
- **📱 App do Motorista (Expo / React Native + Web):** Login unificado, controle de início/fim de viagem, envio manual e automático de telemetria GPS e inspeção visual da carga integrada ao motor de IA.
- **🤖 Visão Computacional + Fallback Inteligente:** Motor Python/FastAPI com OpenCV para análise de imagens RGB/IR (inclusive de câmeras **ESP32-CAM**), aliado a um **simulador inteligente automático no backend** caso o serviço Python não esteja ativo — garantindo demonstrações e operação contínua sem falhas.
- **⚡ Execução Local Zero-Friction:** Banco SQLite pré-configurado via Prisma com seed realista (1 admin, 8 motoristas, 8 caminhões Mercosul, 12 viagens em rotas brasileiras, 24 análises de IA e 12 alertas) e script unificado `start-all.ps1` para subir todo o ecossistema com um único comando.

---

## 📸 Galeria de Telas (Web + Mobile)

### 🖥️ Torre de Controle Web (Desktop `1440×900`)

| Login Corporativo (Dark Mode) | Dashboard Analítico & Feed de IA |
| :---: | :---: |
| ![Login Web](docs/prints/01-web-login.png) | ![Dashboard Web](docs/prints/02-web-dashboard.png) |

| Mapa Avançado (Leaflet + OSRM + Telemetria) | Gestão de Frota & Câmeras IoT |
| :---: | :---: |
| ![Mapa de Rotas](docs/prints/03-web-mapa-rotas.png) | ![Gestão de Frota](docs/prints/04-web-veiculos.png) |

| Equipe de Motoristas (CNH, Status & Vínculos) | Gestão de Viagens, Timeline & Exportação CSV |
| :---: | :---: |
| ![Gestão de Motoristas](docs/prints/05-web-motoristas.png) | ![Gestão de Viagens](docs/prints/06-web-viagens.png) |

---

### 📱 Aplicativo do Motorista (Mobile `390×844`)

| Login Mobile | Dashboard do Motorista | Inspeção de Carga (IA) | GPS & Telemetria |
| :---: | :---: | :---: | :---: |
| ![Login Mobile](docs/prints/07-mobile-login.png) | ![Dashboard Mobile](docs/prints/08-mobile-dashboard.png) | ![Câmera IA Mobile](docs/prints/09-mobile-camera-ia.png) | ![GPS Mobile](docs/prints/10-mobile-gps.png) |

---

## 🏗️ Arquitetura do Sistema

```mermaid
flowchart LR
    subgraph Clients["Camada de Apresentação"]
        WEB["Torre de Controle Web\n(React 19 + Vite + Tailwind + Leaflet)"]
        MOB["App do Motorista\n(Expo / React Native + Web)"]
        IOT["Câmera IoT\n(ESP32-CAM)"]
    end

    subgraph Backend["Core API (Porta 3000)"]
        API["Backend REST\n(NestJS 11 + ValidationPipe + CORS)"]
        SIM["Simulador Inteligente IA\n(Fallback Automático)"]
    end

    subgraph Intelligence["Visão Computacional (Porta 8000)"]
        AI["Serviço de IA\n(FastAPI + OpenCV)"]
    end

    subgraph Storage["Persistência & Mapas"]
        DB[("Prisma ORM\nSQLite (dev.db) / PostgreSQL")]
        OSRM["OSRM Routing API\n& OpenStreetMap"]
    end

    WEB -- "REST JSON / Auth" --> API
    MOB -- "REST JSON + Multipart Foto + GPS" --> API
    IOT -. "Captura JPEG" .-> MOB
    WEB -- "Cálculo de Rotas" --> OSRM
    API -- "POST /predict (Multipart)" --> AI
    API -. "Fallback se IA offline" .-> SIM
    API -- "Prisma Client" --> DB
```

---

## 🗄️ Modelo de Dados (DER)

```mermaid
erDiagram
    User ||--o{ User : "manages (managerId)"
    User ||--o{ Truck : "assigned_to"
    User ||--o{ Trip : "drives"
    Truck ||--o| Camera : "equipped_with"
    Truck ||--o{ Trip : "executes"
    Trip ||--o{ Location : "records_gps"
    Trip ||--o{ Cargo : "analyzed_by_ai"
    Trip ||--o{ Alert : "triggers"

    User {
        string id PK
        string email UK
        string password
        string name
        string role "ADMIN | DRIVER"
        string cnh
        string phone
        string status "IN_ROUTE | AVAILABLE | RESTING"
        string managerId FK
    }

    Truck {
        string id PK
        string plate UK
        string model
        int year
        float capacity
        string status "AVAILABLE | IN_USE | MAINTENANCE"
        string userId FK
    }

    Camera {
        string id PK
        string name
        string ipAddress
        string truckId UK
    }

    Trip {
        string id PK
        string origin
        string destination
        string status "PENDING | IN_PROGRESS | COMPLETED | DELAYED"
        int packagesRemaining
        string truckId FK
        string driverId FK
        datetime startedAt
        datetime completedAt
    }

    Location {
        string id PK
        float latitude
        float longitude
        string tripId FK
        datetime timestamp
    }

    Cargo {
        string id PK
        string transactionId UK
        string tripId FK
        boolean hasCargo
        int occupancyPercentage
        float confidence
        float latitude
        float longitude
        datetime analyzedAt
    }

    Alert {
        string id PK
        string type "danger | warning | info | success"
        string title
        string message
        string tripId FK
        boolean isRead
        datetime createdAt
    }
```

---

## 📂 Estrutura do Repositório & Stack

```text
TruckWise/
├── back-end/               # API REST NestJS 11 + Prisma ORM + SQLite + Fallback IA
│   ├── prisma/             # schema.prisma e seed.ts (cenário realista completo)
│   └── src/                # auth, users, trucks, trips, locations, cargo, alerts
├── truck-wise-front/       # Torre de Controle Web (React 19 + Vite 8 + Tailwind 4 + Leaflet)
│   └── src/                # Login, Dashboard, RouteMap, Vehicles, Drivers, Trips, Toast
├── mobile/                 # App do Motorista (React Native + Expo 54 + Web support)
│   └── src/                # AuthContext, TripContext, Dashboard, CameraScreen, GPSMapScreen
├── ia/                     # Microsserviço Python FastAPI + OpenCV para análise de carga
├── hardware/               # Firmware ESP32-CAM (PlatformIO / C++) para captura embarcada
├── docs/prints/            # Capturas de tela reais (Web Desktop e Mobile)
└── start-all.ps1           # Script PowerShell unificado para subir todo o ecossistema
```

---

## 🔌 Principais Endpoints da API

| Método | Rota | Descrição |
| :---: | :--- | :--- |
| `POST` | `/auth/login` | Autenticação de Admin ou Motorista (retorna perfil, caminhões e câmera IoT) |
| `GET` | `/api/trucks` | Lista toda a frota com motorista vinculado, câmera IoT e histórico de viagens |
| `POST` | `/api/trucks` | Cadastra novo caminhão na frota |
| `GET` | `/api/users/drivers/:adminId` | Lista motoristas gerenciados por um administrador (com CNH, telefone e contagem de viagens) |
| `POST` | `/api/users` | Cadastra novo motorista na equipe |
| `GET` | `/api/trips` | Lista viagens com motorista, veículo, últimas localizações GPS, scans de IA e alertas |
| `POST` | `/api/trips` | Despacha nova viagem atribuindo motorista e caminhão |
| `PUT` | `/api/trips/:id/status` | Atualiza status da viagem (`IN_PROGRESS`, `COMPLETED`, `DELAYED`, `CANCELLED`) |
| `GET` | `/api/locations` | Retorna as coordenadas GPS mais recentes para plotagem em tempo real no mapa |
| `POST` | `/api/locations` | Registra nova leitura de telemetria GPS enviada pelo app do motorista |
| `POST` | `/api/cargo/scan` | Recebe foto da caçamba (`multipart/form-data`) + GPS, executa análise IA e gera alertas |
| `GET` | `/api/cargo/stats` | Retorna estatísticas consolidadas (ocupação média, total de scans e histórico recente) |
| `GET` | `/api/alerts` | Feed de alertas inteligentes da operação |
| `PUT` | `/api/alerts/:id/read` | Marca um alerta como lido na Torre de Controle |

---

## 🚀 Instalação e Execução Rápida

### Pré-requisitos
- **Node.js 20+** e **npm**
- **Windows PowerShell** (ou terminal compatível)

### 1. Inicialização em 1 Comando (Recomendado)
Na raiz do projeto (`TruckWise/`), execute:
```powershell
.\start-all.ps1
```
O script detecta automaticamente seu **IPv4 local** na rede Wi-Fi, configura o `mobile/.env` e abre em janelas dedicadas:
- **Backend API:** `http://localhost:3000`
- **Frontend Web (Torre de Controle):** `http://localhost:5173`
- **App Mobile (Expo Web + Metro):** `http://localhost:8081`

### 2. Setup Manual (Passo a Passo)
```powershell
# 1. Backend (instalar, sincronizar banco SQLite e popular seed)
cd back-end
npm install
npx prisma db push
npm run seed
npm run start:dev

# 2. Frontend Web (em outro terminal)
cd truck-wise-front
npm install
npm run dev

# 3. App Mobile (em outro terminal)
cd mobile
npm install --legacy-peer-deps
npx expo start --web --port 8081
```

---

## 🔑 Credenciais de Acesso (Seed)

| Perfil | E-mail | Senha | Destino |
| :--- | :--- | :---: | :--- |
| **Administrador Central** | `admin@truckwise.com` | `123` | Torre de Controle Web (`:5173`) e Mobile Admin |
| **Motorista Titular (João Emanuel)** | `motorista@truckwise.com` | `123` | App Mobile do Motorista (`:8081`) |
| **Motorista (Carlos Eduardo)** | `carlos@truckwise.com` | `123` | App Mobile do Motorista (`:8081`) |
| **Motorista (Ana Beatriz Silva)** | `ana@truckwise.com` | `123` | App Mobile do Motorista (`:8081`) |

---

<div align="center">
  Desenvolvido com foco em <strong>telemetria em tempo real, visão computacional e alta disponibilidade</strong>.
</div>
