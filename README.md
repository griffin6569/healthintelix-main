# HealthIntelix

**East Africa Health Intelligence Platform**

HealthIntelix is an AI-powered public health intelligence platform built to support **early outbreak detection**, **resource coordination**, **community engagement**, and **decision support** across East Africa. The platform is designed for governments, NGOs, healthcare facilities, and the general public, combining health reporting, regional surveillance, AI analysis, and infrastructure monitoring in one unified system.

Developed by **Griffin Wekesa**.

---

## Overview

HealthIntelix brings together public health signals from multiple sources into one intelligent monitoring platform. It supports:

- citizen symptom reporting
- outbreak visualization
- health alerts
- verified intelligence reports
- AI health assistance
- cross-border disease tracking
- medical supply monitoring
- weather-based disease risk analysis
- DHIS2 facility integration
- infrastructure intelligence

The platform includes both **public-facing features** and a powerful **admin command dashboard** for deeper analysis and response coordination.

---

## Key Features

### Public Features
- **Health Dashboard** with statistics, KPIs, and summary widgets
- **Symptom Reporting** for citizens with severity, age range, location, and notes
- **Outbreak Map** using Leaflet for geographic visualization
- **Health Alerts Feed** showing active alerts with severity and confidence
- **Verified Intelligence Reports** with search, filters, and plain-language summaries
- **AI Health Chatbot** for conversational health support

### Admin Features
- **Admin Overview Dashboard**
- **Symptom Reports Management**
- **Alerts Management**
- **User Management**
- **Data Export Tools**
- **Intelligence Verification Queue**
- **Source Management**
- **Intelligence Pipeline**
- **Executive Dashboard**
- **Weather & Disease Module**
- **Social Signal Monitoring**
- **Supply Chain Management**
- **Cross-Border Alert Tracking**
- **DHIS2 Facility Integration**
- **Infrastructure Data Source Registry**
- **Infrastructure Map**
- **Technical Documentation Panel**

---

## Target Users

### Government Health Officials
- executive dashboards
- outbreak and cross-border monitoring
- DHIS2-linked facility intelligence
- policy and operational decision support

### NGOs & Humanitarian Organizations
- disease surveillance
- supply chain visibility
- emergency coordination
- public health intelligence

### Healthcare Facilities
- disease trend awareness
- inventory and stock monitoring
- facility-level reporting support

### General Public
- symptom reporting
- access to verified health updates
- outbreak awareness
- AI-powered health chatbot

---

## Coverage Area

HealthIntelix supports monitoring across East Africa, including:

### Kenya
- Nairobi
- Mombasa
- Kisumu
- Nakuru
- Eldoret
- Garissa
- Turkana

### Uganda
- Kampala

### Tanzania
- Dar es Salaam

### Rwanda
- Kigali

---

## Technology Stack

- **Frontend:** React 18, TypeScript 5, Vite 5
- **Styling:** Tailwind CSS, shadcn/ui
- **Icons:** Lucide React
- **State Management / Fetching:** TanStack React Query
- **Database / Backend:** Supabase (PostgreSQL + Auth + Realtime)
- **Serverless Functions:** Deno Edge Functions
- **Maps:** Leaflet + React-Leaflet
- **Charts:** Recharts
- **AI Layer:** Lovable AI Gateway
- **External APIs:** OpenMeteo API, DHIS2 API

---

## System Architecture

HealthIntelix follows a modern cloud-based architecture:

### Frontend
A React single-page application provides:

- public pages
- admin dashboards
- health intelligence views
- AI chatbot interface
- maps, charts, and reporting components

### Backend
Supabase provides:

- PostgreSQL database
- authentication with JWT
- row-level security
- realtime subscriptions
- edge functions for data pipelines and AI tasks

### External Integrations
The system connects to:

- **OpenMeteo** for weather data
- **DHIS2** for facility-level health information
- **Lovable AI Gateway** for AI intelligence and chatbot processing
- government and county infrastructure APIs

---

## Core Modules

## 1. Symptom Reporting
Citizens can submit health observations with:
- symptom selection
- severity
- age range
- location
- notes

Reports are saved and can be reviewed by administrators.

---

## 2. Health Alerts
The platform supports alert creation and distribution with:
- title and description
- region
- severity level
- confidence score
- active/inactive state
- source tracking

---

## 3. Verified Intelligence Reports
AI-generated and admin-reviewed health intelligence reports can be published for public access. Reports include:
- search and filters
- disease and location context
- public summary
- timeline
- guidance and interpretation
- source references

---

## 4. AI Health Chatbot
A floating health chatbot allows users to ask health-related questions and receive AI-powered responses through the `health-chat` edge function.

---

## 5. Executive Dashboard
The executive dashboard provides a unified regional command view with:
- threat level indicator
- disease risk overview
- social signal insights
- supply chain alerts
- cross-border alerts
- hotspot summaries

---

## 6. Weather & Disease Correlation
The platform uses weather patterns to estimate disease risk based on:
- temperature
- rainfall
- humidity
- wind speed

Diseases modeled include:
- malaria
- cholera
- dengue
- Rift Valley Fever
- respiratory infections
- meningitis

---

## 7. Social Media Signal Monitoring
The platform scans health-related signals from social media and news using disease and location keywords in:
- English
- Swahili

Signals are scored by:
- severity
- confidence
- verification status

---

## 8. Supply Chain Management
Tracks medical supplies across facilities, including:
- medicine
- vaccines
- equipment
- PPE
- reagents

Includes:
- stock-level monitoring
- minimum / maximum thresholds
- cold-chain status
- facility categorization

---

## 9. Cross-Border Alert System
Tracks outbreaks that move across national boundaries with:
- disease type
- origin country
- affected countries
- case and fatality counts
- severity
- coordinates
- source information

---

## 10. DHIS2 / Health Facility Integration
Supports facility-level disease data integration with:
- county and sub-county information
- case, suspected, confirmed, and death counts
- case fatality rate analytics
- confirmation rate analytics
- CSV export capability

---

## 11. Infrastructure Module
Includes:
- external infrastructure data sources
- map-based infrastructure visualization
- health scoring for assets
- government and county sync pipelines

---

## Database Overview

The platform uses **18 database tables** across several domains:

### Core Tables
- `profiles`
- `user_roles`
- `symptom_reports`
- `alerts`

### Intelligence Pipeline
- `intelligence_sources`
- `ingested_articles`
- `extracted_signals`
- `incident_clusters`
- `intelligence_reports`
- `admin_reviews`
- `report_status_history`

### East Africa Intelligence Module
- `weather_data`
- `social_media_signals`
- `supply_chain_items`
- `cross_border_alerts`
- `dhis2_facility_data`

### Infrastructure Module
- `infrastructure_assets`
- `external_data_sources`
- `external_sync_logs`

---

## Security Model

HealthIntelix applies strong access control and database protection through:

- email + password authentication
- email verification
- JWT session handling
- role-based access control
- protected admin routes
- Row-Level Security on all tables
- `has_role()` security definer function
- controlled edge-function write operations

### Roles
- `user`
- `moderator`
- `admin`

---

## Edge Functions

The platform uses Deno-based Supabase Edge Functions:

### `weather-disease-sync`
Fetches weather data and computes disease risk scores.

### `social-signal-scan`
Scans social and news sources for outbreak-related signals.

### `dhis2-sync`
Loads facility-level disease reporting data.

### `sync-infrastructure`
Syncs government and infrastructure records into the system.

### `intelligence-pipeline`
Runs the AI-powered article ingestion, signal extraction, clustering, and report generation flow.

### `health-chat`
Handles AI-powered health chatbot responses.

---

## Example Threat-Level Logic

The executive dashboard computes threat level from multiple indicators such as:
- average disease risk
- cross-border alert count
- supply chain critical issues
- number of unverified signals

Resulting states:
- **NORMAL**
- **ELEVATED**
- **CRITICAL**

---

## Frontend Structure

```bash
src/
├── pages/
│   ├── Index.tsx
│   ├── Auth.tsx
│   ├── Intelligence.tsx
│   └── admin/
│       ├── AdminOverview.tsx
│       ├── AdminReports.tsx
│       ├── AdminAlerts.tsx
│       ├── AdminUsers.tsx
│       ├── AdminExport.tsx
│       ├── AdminExecutiveDashboard.tsx
│       ├── AdminWeather.tsx
│       ├── AdminSocialSignals.tsx
│       ├── AdminSupplyChain.tsx
│       ├── AdminCrossBorder.tsx
│       ├── AdminDHIS2.tsx
│       ├── AdminInfraMap.tsx
│       └── AdminDocs.tsx
├── components/
├── hooks/
└── integrations/supabase/
