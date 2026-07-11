# 🌍 MassComm AI: Multilingual Public Outreach Platform

**Infosys Springboard Internship 2026 - Milestone 1**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## 📌 Overview

MassComm AI is an enterprise-grade public awareness and emergency broadcast platform. It is designed to bridge the communication gap between government agencies/NGOs and the general public during critical situations.

The architecture features a strictly **air-gapped design**, separating the public citizen portal from the secure internal organizational workspace.

## 🚀 Key Features (Milestone 1)

### 1. Enterprise Security & Architecture

- **Air-Gapped Portals:** Public citizens register at `/`, while internal staff (Admins/Managers) utilize a hidden, secure gateway (`/reganam-nimda`).
- **Role-Based Access Control (RBAC):** Firebase JWTs are intercepted and verified by FastAPI middleware, granting dynamic access to `admin`, `campaign_manager`, or `audience` roles.
- **Admin Governance Voting:** A custom backend algorithm requiring a majority vote (>50%) among active admins to de-authorize another admin, preventing single-point compromises.
- **Pending Approval Queue:** Managers are held in a secure staging area upon registration until an Admin verifies their organizational credentials.

### 2. Campaign Management

- **Template Studio:** Admins can create standardized, reusable disaster management and awareness templates.
- **Broadcast Studio:** Campaign Managers can filter their target audience by precise demographic data (State/City) to prevent notification spam.
- **Real-Time Trigger Delivery:** Utilizes React state locks and background polling to push in-app alerts to the Citizen Inbox instantly, without requiring manual browser refreshes.

### 3. Rich Data Infrastructure

- **Demographic Targeting:** Seamlessly captures and stores user locations, organizational affiliations, and language preferences in a relational MySQL database via SQLAlchemy.

---

## 🛠️ Technology Stack

- **Frontend:** React.js, Tailwind CSS, React Router DOM, Axios
- **Backend:** Python, FastAPI, SQLAlchemy (ORM), Pydantic
- **Database:** MySQL
- **Authentication:** Firebase Auth (Client) + Firebase Admin SDK (Server validation)

---

## ⚙️ Local Setup & Installation

### Prerequisites

- Node.js & npm
- Python 3.9+
- MySQL Server running locally (Port 3306)
- A Firebase Project with Email/Password Auth enabled

### 1. Database Setup

Create a new MySQL database for the project:

```sql
CREATE DATABASE infy_spring_2026;
```

### 2. Backend Setup

Navigate to the backend directory, install dependencies, and run the server. FastAPI will automatically create the required database tables.

```bash
cd backend
python -m venv .venv

# Activate virtual environment (Windows)
.venv\Scripts\activate

# Install requirements
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload
```

## 3. Frontend Setup

Open a new terminal, navigate to the frontend, install dependencies, and start the Vite development server.

```bash
cd frontend
npm install
npm run dev
```

# Testing Guide

- The Secure Workspace (Staff): Visit http://localhost:5173/reganam-nimda (admin-manager backwards) to register a Manager/Admin account.

- Bootstrapping the Admin: The backend is configured to automatically assign admin privileges and instantly activate the very first user to sync with the database.
- The Public Portal (Audience): Visit http://localhost:5173/ to view the landing page and register a mock Citizen account.

### End-to-End Test:

- Create an Admin, create a Template.
- Create a Manager (approve them via Admin dashboard).
- Create an Audience member.
- Login as Manager, filter by the Audience member's city, and dispatch a template.

- Check the Audience dashboard for real-time delivery.
