# 🏙️ CivicFlow 2.0

### Smart Civic Issue Reporting & Resolution Platform

> **Connecting Citizens, Local Authorities, and Communities to build cleaner, safer, and smarter cities.**

CivicFlow 2.0 is a smart civic-tech platform that creates a direct communication channel between **citizens and local authorities**. Citizens can report problems such as potholes, garbage, broken streetlights, water leakage, waterlogging, dangerous trees, and traffic issues with location and supporting information.

The platform helps authorities **receive, prioritize, track, and resolve civic issues efficiently**, while keeping citizens informed about the progress of their complaints.

It also provides an **authority alert system** for communicating important area-wide announcements such as planned power cuts, water shortages, road closures, maintenance work, and other public emergencies.

---

## 🚨 Problem

Civic problems are often reported through disconnected channels, making it difficult for citizens to know:

* Where to report an issue
* Which authority is responsible
* Whether the complaint has been received
* When it will be resolved
* Why a problem is taking longer than expected

At the same time, authorities lack a centralized system to efficiently manage and prioritize complaints.

**CivicFlow 2.0 solves this by creating one digital platform for the complete civic issue lifecycle.**

---

## 💡 Our Solution

CivicFlow creates a structured workflow:

```text
Citizen
   ↓
Report Civic Issue
   ↓
AI Classification & Severity Detection
   ↓
Local Authority / Ward
   ↓
Issue Verification & Assignment
   ↓
Resolution
   ↓
Citizen Notification
```

If an issue remains unresolved beyond its defined time limit, the system can support **escalation to a higher authority**.

---

# ✨ Key Features

## 👨‍👩‍👧 Citizen Features

### 📍 Report Civic Issues

Citizens can report different types of civic problems:

* 🕳️ Potholes
* 💡 Broken streetlights
* 🚰 Water leakage
* 🌊 Waterlogging
* 🗑️ Garbage and waste
* 🌳 Dangerous trees or branches
* 🚦 Traffic-related problems
* 🏗️ Other public infrastructure issues

Reports can include descriptions, images, and location information.

### 📊 Track Complaint Status

Citizens can track the progress of their complaints through statuses such as:

```text
Reported → Under Review → Assigned → In Progress → Resolved
```

### 🔔 Civic Alerts

Citizens can receive important announcements from authorities for their specific area, including:

* 💧 Water shortages
* ⚡ Planned power cuts
* 🚧 Road closures
* 🛠️ Maintenance work
* 🌧️ Emergency situations
* 📢 Public announcements

Each alert can include a **reason, affected area, and expected duration**.

### 🗺️ Civic Map

Users can visualize reported civic issues on an interactive map and understand problem hotspots within their area.

---

# 🏛️ Authority Features

## Authority Dashboard

Authorities can manage civic complaints through a centralized dashboard.

### Features include:

* View incoming complaints
* Filter issues by category
* Check severity
* View issue locations
* Update complaint status
* Manage citizen reports
* Publish area-wide alerts
* Monitor unresolved issues
* Analyze civic problem hotspots

---

# 🤖 AI-Powered Civic Intelligence

CivicFlow integrates **Google Gemini AI** to assist with civic issue classification.

The system can analyze the citizen's description and/or uploaded image to determine:

### Issue Category

For example:

```text
Water → Water Leakage
Street Light → Streetlight Issue
Garbage → Waste Management
Tree → Tree Hazard
Traffic → Traffic Issue
Road Damage → Pothole
```

### Severity

Issues can be categorized as:

* 🟢 Low
* 🟡 Medium
* 🟠 High
* 🔴 Critical

This helps authorities prioritize problems that require immediate attention.

---

# 🌡️ Civic Heatmap

CivicFlow provides a visual representation of areas with high concentrations of civic complaints.

The heatmap can help authorities identify:

* Frequently affected areas
* Infrastructure hotspots
* Repeated complaints
* Areas requiring maintenance
* Priority zones for civic planning

---

# 🏆 Ward Leaderboard

CivicFlow includes a ward-level leaderboard to encourage civic participation and transparency.

It can highlight areas based on metrics such as:

* Issues reported
* Issues resolved
* Resolution performance
* Citizen participation

The goal is to encourage healthy competition between wards and promote better civic management.

---

# 🔔 Authority Alert System

One of CivicFlow's key features is **targeted civic communication**.

Authorities can publish alerts to citizens in a specific:

```text
City
  ↓
Zone
  ↓
Ward
  ↓
Local Area
```

For example:

> ⚡ **Planned Power Cut**
> Area: Airoli Sector 5
> Duration: 10:00 AM – 2:00 PM
> Reason: Scheduled electrical maintenance

or:

> 💧 **Water Supply Alert**
> Water supply may be unavailable tomorrow from 8:00 AM – 4:00 PM due to pipeline maintenance.

This allows citizens to prepare in advance instead of discovering the disruption unexpectedly.

---

# 🔄 Smart Escalation

CivicFlow is designed around the principle:

> **"Solve the problem at the lowest responsible authority."**

Example:

```text
Citizen reports issue
        ↓
Local Ward Authority
        ↓
Issue assigned
        ↓
Resolution deadline
        ↓
       ┌───────────────┐
       │   Resolved?   │
       └───────┬───────┘
           YES │     NO
               │      ↓
               │  Escalation
               │      ↓
               │ Higher Authority
               ↓
           Closed
```

This reduces unnecessary forwarding of small local problems to higher offices.

---

# 🛠️ Technology Stack

| Technology           | Purpose                         |
| -------------------- | ------------------------------- |
| **React 19**         | Frontend UI                     |
| **TypeScript**       | Type-safe development           |
| **Vite**             | Development & build tooling     |
| **Tailwind CSS**     | Responsive styling              |
| **Express.js**       | Backend server                  |
| **Google Gemini AI** | AI-powered issue classification |
| **Supabase**         | Backend/database services       |
| **Leaflet**          | Interactive maps                |
| **React Leaflet**    | React map integration           |
| **Zustand**          | State management                |
| **TanStack Query**   | Data fetching & caching         |
| **Lucide React**     | UI icons                        |
| **Motion**           | UI animations                   |
| **PWA**              | Installable web application     |

The current repository's `package.json` confirms the major dependencies including React, Vite, Express, Gemini, Supabase, Leaflet, Zustand, Tailwind, TanStack Query, and Motion.

---

# 📁 Project Structure

```text
CivicFlow-2.0/
│
├── assets/
│
├── src/
│   ├── components/
│   │   ├── AdminPanel.tsx
│   │   ├── AlertCenter.tsx
│   │   ├── AuthModal.tsx
│   │   ├── AuthorityAlertPublisher.tsx
│   │   ├── AuthorityDashboard.tsx
│   │   ├── CitizenReports.tsx
│   │   ├── CivicHeatmap.tsx
│   │   ├── IssueReportForm.tsx
│   │   ├── LandingPage.tsx
│   │   ├── Navbar.tsx
│   │   ├── PWAInstallBanner.tsx
│   │   ├── StatusBadges.tsx
│   │   ├── ToastContainer.tsx
│   │   └── WardLeaderboard.tsx
│   │
│   ├── lib/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
│
├── server.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── README.md
```

The repository currently contains dedicated components for authority dashboards, alerts, citizen reports, issue reporting, heatmaps, and ward rankings.

---

# 🚀 Getting Started

## 1. Clone the Repository

```bash
git clone https://github.com/siddhesh-8/CivicFlow-2.0.git
```

```bash
cd CivicFlow-2.0
```

## 2. Install Dependencies

Using npm:

```bash
npm install
```

Or if you use Bun:

```bash
bun install
```

## 3. Configure Environment Variables

Create a `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key

SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

> Never commit your real API keys or secrets to GitHub.

## 4. Start Development Server

```bash
npm run dev
```

The project uses an Express server with Vite during development.

Open:

```text
http://localhost:3000
```

---

# 🏗️ Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Type-check the project:

```bash
npm run lint
```

---

# 🔐 Environment Variables

| Variable            | Description            |
| ------------------- | ---------------------- |
| `GEMINI_API_KEY`    | Google Gemini API key  |
| `SUPABASE_URL`      | Supabase project URL   |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |

The backend checks for `GEMINI_API_KEY` and provides a fallback mode when the key is unavailable.

---

# 🎯 Use Cases

### 🏘️ Citizens

Report and track local civic problems.

### 🏛️ Municipal Authorities

Manage, prioritize, and resolve complaints.

### 📢 Government Departments

Send targeted public announcements.

### 🗺️ City Administrators

Identify civic hotspots and recurring infrastructure problems.

### 📊 Smart City Planning

Use complaint data to identify areas requiring long-term infrastructure improvements.

---

# 🌟 What Makes CivicFlow Different?

Unlike a simple complaint-reporting application, CivicFlow focuses on the **complete communication and resolution cycle**.

### Traditional System

```text
Citizen → Complaint → Unknown Status
```

### CivicFlow

```text
Citizen
   ↓
Report
   ↓
AI Classification
   ↓
Local Authority
   ↓
Priority
   ↓
Assignment
   ↓
Resolution
   ↓
Citizen Update
   ↓
Escalation if Required
```

Additionally, authorities can proactively communicate with citizens through **area-specific alerts**, making CivicFlow both a **complaint management platform and a civic communication system**.

---

# 🔮 Future Scope

Potential future improvements include:

* 📱 Native Android/iOS application
* 🤖 Advanced image-based civic issue detection
* 🛰️ Satellite/GIS-based infrastructure analysis
* 📈 Predictive civic maintenance
* 🗣️ Voice-based complaint registration
* 🌐 Multi-language support
* 📲 SMS/WhatsApp notifications
* 🔗 Integration with municipal government systems
* 🧠 AI-based resolution-time prediction
* 📊 Advanced city administration analytics
* 🚨 Emergency broadcast system
* 🏙️ Smart City API integrations

---

# 🏆 Hackathon Vision

CivicFlow aims to move civic management from:

> **Reactive Complaint Handling**

to:

> **Proactive, Intelligent & Transparent Civic Governance**

By combining **AI, location intelligence, citizen participation, authority workflows, and targeted communication**, CivicFlow can become a scalable digital infrastructure for smarter communities.

---

# 👥 Team

**CivicFlow 2.0**

Built for innovation in **Smart Governance / Clean & Green Technology / Civic-Tech**.

---

# 📜 License

This project is currently intended for educational, experimental, and hackathon purposes.

---

## ⭐ Support the Project

If you find CivicFlow useful, consider giving the repository a ⭐ on GitHub.

**Repository:**
https://github.com/siddhesh-8/CivicFlow-2.0

---

### Made with ❤️ for smarter and more connected communities.
