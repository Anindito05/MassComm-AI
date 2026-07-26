
---

# 🌍 MassComm AI: Multilingual Public Outreach Platform

**Infosys Springboard Internship 2026 - Milestone 2**

## 📌 Overview

MassComm AI is an enterprise-grade public awareness and emergency broadcast platform. It is designed to bridge the communication gap between government agencies/NGOs and the general public during critical situations.

The Milestone 2 architecture introduces a **Microservices-based Multi-Channel Dispatch System** and an **AI-Powered Localization Engine**, ensuring citizens receive instant, translated alerts on their preferred devices via Web, SMS, and Email.

## 🚀 Key Features (Milestone 2 Updates)

### 1. Multi-Channel Microservices Architecture

* **Twilio SMS Integration:** Strictly formatted E.164 phone number processing to instantly dispatch emergency text messages via the Twilio API.
* **Node.js Mailer Microservice:** A standalone Express.js service running on a separate port that handles heavy SMTP email dispatching via `nodemailer`.
* **Asynchronous Concurrency:** The Python backend utilizes `async/await` and `httpx` to fire concurrent requests to the Node.js microservice, ensuring high-throughput delivery without blocking the main server.

### 2. AI-Powered Localization (Ollama)

* **Automated Translation:** Integrates with an Ollama LLM (`gemma4:cloud`) to instantly translate emergency broadcasts into 12 regional Indian languages.
* **Dynamic Content Routing:** The backend checks the citizen's database profile and automatically routes the correct translated payload to their SMS, Email, and In-App inbox.

### 3. Enterprise Security & Core Architecture (Milestone 1)

* **Air-Gapped Portals:** Public citizens register at `/`, while internal staff utilize a hidden, secure gateway (`/reganam-nimda`).
* **Role-Based Access Control (RBAC):** Firebase JWTs are verified by FastAPI middleware, granting dynamic access to `admin`, `campaign_manager`, or `audience`.
* **Admin Governance Voting:** Algorithm requiring a >50% admin vote to de-authorize another admin, preventing single-point compromises.

---

## 🛠️ Technology Stack

* **Frontend:** React.js, Tailwind CSS, Vite
* **Primary Backend:** Python, FastAPI, SQLAlchemy (ORM), Pydantic, `httpx`
* **Mail Microservice:** Node.js, Express.js, Nodemailer
* **AI & Integrations:** Ollama REST API, Twilio API
* **Database:** MySQL
* **Authentication:** Firebase Auth (Client) + Firebase Admin SDK (Server)

---

## ⚙️ Local Setup & Installation

### Prerequisites

* Node.js & npm
* Python 3.9+
* MySQL Server running locally (Port 3306)
* Firebase Project (Email/Password Auth enabled)
* Twilio Trial Account & Google App Password (for SMTP)

### 1. Database Setup

Create a new MySQL database for the project:

```sql
CREATE DATABASE infy_spring_2026;

```

### 2. Primary Backend Setup (FastAPI)

Navigate to the `backend` directory, set up your `.env`, and run the server.

```bash
cd backend
python -m venv .venv
# Activate virtual environment (Windows: .venv\Scripts\activate)

pip install -r requirements.txt

# Start the server (Port 8000)
uvicorn app.main:app --reload

```

*Note: Your `backend/.env` must include database credentials, Ollama API keys, and Twilio credentials.*

### 3. Mail Microservice Setup (Node.js)

Navigate to the `mail-service` directory to start the background email worker.

```bash
cd mail-service
npm install

# Start the microservice (Port 5000)
node server.js

```

*Note: Your `mail-service/.env` must include the SMTP configuration and the 16-digit Google App password.*

### 4. Frontend Setup

Navigate to the `frontend` directory and start the Vite development server.

```bash
cd frontend
npm install

# Start the UI (Port 5173)
npm run dev

```

---

## 🧪 End-to-End Testing Guide

This project requires three terminals running simultaneously (`React: 5173`, `FastAPI: 8000`, `Node: 5000`).

1. **Staff Setup:** Visit `http://localhost:5173/reganam-nimda` to register an Admin and a Manager account.
2. **Audience Setup:** Visit `http://localhost:5173/` and register a mock Citizen account. Ensure you provide a valid phone number and email for testing.
3. **AI Generation:** Log in as a Manager. Draft an emergency alert (e.g., "Flood Warning") and click the AI Generate button to view the multi-language JSON output.
4. **Multi-Channel Dispatch:** Select your target city, check the boxes for **SMS** and **Email**, and click Dispatch.
5. **Verify Concurrency:** Watch the FastAPI terminal log the Twilio SID, while the Node.js terminal logs the SMTP mail success simultaneously. Check your physical phone and inbox for the alerts.