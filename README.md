# 🌍 MassComm AI: Multilingual Public Outreach Platform

**Infosys Springboard Internship 2026 - Milestone 2**
_Built by Team Code Catalyst_

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Twilio](https://img.shields.io/badge/Twilio-F22F46?style=for-the-badge&logo=twilio&logoColor=white)

## 📌 Overview

MassComm AI is an enterprise-grade public awareness and emergency broadcast platform designed to bridge the communication gap between government agencies and the general public during critical situations.

Milestone 2 introduces a **Microservices-based Multi-Channel Dispatch System** and an **AI-Powered Localization Engine**, ensuring citizens receive instant, translated alerts on their preferred devices via Web, SMS, and Email.

## 🚀 System Architecture (Milestone 2)

### 1. Multi-Channel Microservices

- **Twilio SMS Integration:** Strictly formatted E.164 phone number processing to instantly dispatch emergency text messages via the Twilio API.
- **Node.js Mailer Microservice:** A standalone Express.js service running on a separate port that handles heavy SMTP email dispatching via `nodemailer`.
- **Asynchronous Concurrency:** The Python backend utilizes `async/await` and `httpx` to fire concurrent requests to the Node.js microservice, ensuring high-throughput delivery without blocking the main server.

### 2. AI-Powered Localization

- **Automated Translation:** Integrates with an Ollama LLM (`gemma4:cloud`) to instantly translate emergency broadcasts into 12 regional Indian languages.
- **Dynamic Content Routing:** The backend checks the citizen's database profile and automatically routes the correct translated payload to their SMS, Email, and In-App inbox.

### 3. Enterprise Security

- **Air-Gapped Portals:** Public citizens register at `/`, while internal staff utilize a hidden, secure gateway (`/reganam-nimda`).
- **Role-Based Access Control (RBAC):** Firebase JWTs are verified by FastAPI middleware, granting dynamic access to `admin`, `campaign_manager`, or `audience`.

---

## ⚙️ Local Setup & Installation

### Prerequisites

- Node.js & npm
- Python 3.9+
- MySQL Server (Port 3306)
- Firebase Project (Email/Password Auth enabled)
- Twilio Account & Google App Password (for SMTP)

### 1. Database Setup

```sql
CREATE DATABASE infy_spring_2026;
```

### 2. Primary Backend Setup (FastAPI)

```Bash
cd backend
python -m venv .venv
```

### Activate virtual environment

```Bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 3. Mail Microservice Setup (Node.js)

```Bash
cd mail-service
npm install
node server.js
```

### 4. Frontend Setup (React)

```Bash
cd frontend
npm install
npm run dev
```

# 🧪 End-to-End Testing Guide

- This project requires three terminals running simultaneously (React: 5173, FastAPI: 8000, Node: 5000).

- Staff Setup: Visit http://localhost:5173/reganam-nimda to register an Admin and a Manager account.

- Audience Setup: Visit http://localhost:5173/ and register a mock Citizen account.

- AI Generation: Log in as a Manager. Draft an emergency alert and click the AI Generate button to view the multi-language JSON output.

- Multi-Channel Dispatch: Select your target city, check the boxes for SMS and Email, and click Dispatch.

- Verify Concurrency: Watch the FastAPI terminal log the Twilio SID, while the Node.js terminal logs the SMTP mail success simultaneously.
