# PowerPulse — Visual System Walkthrough & Project Evidence

This folder contains the project documentation, proposal, problem-solution guides, and a **chronological visual walkthrough** of **PowerPulse** (*Smart Electricity Outage Intelligence & Management Platform*) for **CSE 202: Database Management System Sessional**.

---

## 1. System Architecture & Database Design

### 1.1 Level 1 Data Flow Diagram (Trust Boundaries)
Illustrates how User Devices (Consumer App & Web Panels), the Node.js + Express REST API, and the MySQL Database Zone communicate across three security trust boundaries.

![DFD Level 1](screenshots/01_DFD_Level1_Trust_Boundaries.png)

### 1.2 Database Table Grouping & Relational ERD
The MySQL database normalizes all entities across four functional groups (People & Places, Outage Data, Complaint Work, and Extra Support) plus JWT security tables (`refresh_tokens`, `blacklisted_tokens`), totaling **14 InnoDB tables**.

![12 Core Tables](screenshots/02_Database_12_Core_Tables.png)

![ERD Relationships](screenshots/03_Database_ERD_Relationships.png)

### 1.3 Live MySQL Database in phpMyAdmin
All 14 InnoDB tables (`assignments`, `audit_logs`, `blacklisted_tokens`, `complaints`, `incidents`, `locations`, `meter_readings`, `notifications`, `planned_outages`, `refresh_tokens`, `reports`, `smart_meter_bills`, `technicians`, `users`) running in MySQL.

![phpMyAdmin Live Tables](screenshots/04_phpMyAdmin_14_Tables_Live.png)

---

## 2. End-to-End Application Flow

### Step 1: Unified Authentication & Citizen Registration
Users sign in or register with their Municipal Zone. Role-Based Access Control (RBAC) automatically routes Consumers, Administrators, and Field Technicians to their respective portals.

![Sign In Portal](screenshots/05_Auth_Sign_In_Portal.png)

![Citizen Registration](screenshots/06_Auth_Citizen_Registration.png)

### Step 2: Admin Command Center — Dashboard, Map & Analytics
Administrators monitor live active outages, pending complaints, average outage duration, interactive Leaflet zone maps, and fault category breakdowns.

![Admin Executive Dashboard](screenshots/07_Admin_Executive_Dashboard.png)

![Admin Locations Map](screenshots/08_Admin_Locations_Leaflet_Map.png)

![Admin Analytics](screenshots/09_Admin_Analytics_and_Trends.png)

### Step 3: Consumer Portal — Outage Reporting & Active Outages Map
Citizens view neighborhood grid status, upcoming scheduled load-shedding, and submit one-tap **Report Electricity OFF** / **Power Restored** signals. Single-user reports stay at *Low Confidence* to prevent false positives.

![Consumer Portal](screenshots/10_Consumer_Portal_Grid_Reporting.png)

![Consumer Active Outages Map](screenshots/11_Consumer_Active_Outages_Map.png)

### Step 4: Admin Complaint Triage & Technician Dispatch
When a consumer files a fault complaint (e.g., `#CMP-26`), the administrator selects an available field technician and dispatches the ticket with instructions.

![Admin Dispatch Technician](screenshots/12_Admin_Dispatch_Technician_CMP26.png)

### Step 5: Consumer Power Restoration Signal (Auto-GPS Verified)
When electricity returns, the consumer logs a **Power Restored (`BACK`)** signal with automatic GPS verification so the backend can compute exact outage duration.

![Consumer Power Restored](screenshots/13_Consumer_Power_Restored_GPS.png)

### Step 6: Technician Portal — 4-Stage Repair Lifecycle
The assigned technician advances the work order through **Assigned → Investigating → Repairing → Resolved** while logging diagnostic field remarks.

![Technician Update Task](screenshots/14_Technician_Update_Task_Investigating.png)

![Technician Work Orders Resolved](screenshots/15_Technician_Work_Orders_Resolved.png)

### Step 7: Real-Time Synchronization Back to Consumer & Admin
Once resolved by the technician, `#CMP-26` immediately updates to **RESOLVED** across both the Consumer Complaint Tracking Desk and the Admin Complaints Desk.

![Consumer Complaint Resolved](screenshots/16_Consumer_Complaint_Tracking_Resolved.png)

![Admin Complaints Desk Resolved](screenshots/17_Admin_Complaints_Desk_Resolved.png)

---

## 3. Reference Documents in This Folder
- [`PowerPulse_Project_Proposal.pdf`](PowerPulse_Project_Proposal.pdf)
- [`PowerPulse - Project Structure (A to Z).pdf`](PowerPulse%20-%20Project%20Structure%20(A%20to%20Z).pdf)
- [`PowerPulse_Problems_and_Solutions.pdf`](PowerPulse_Problems_and_Solutions.pdf)
- [`PowerPulse_Table_of_Contents.pdf`](PowerPulse_Table_of_Contents.pdf)
