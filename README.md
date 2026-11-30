# Pharmalead-ai
💊 PharmaLead AI

AI-Powered Lead Qualification, Intelligent Assignment and Opportunity Acceleration for the Pharmaceutical Industry

Tagline: Smart Leads. Faster Decisions. Better Opportunities.

---

1. Project Overview

PharmaLead AI is an AI-powered Customer Relationship Management (CRM) platform designed specifically for the pharmaceutical and life sciences industry.

Pharmaceutical companies receive enquiries from hospitals, pharmacies, laboratories and distributors. Managing these enquiries manually, identifying potential customers, prioritizing requirements and assigning leads to sales representatives can be time-consuming.

PharmaLead AI aims to simplify and automate this process through intelligent lead capture, explainable AI-based qualification, intelligent lead assignment, opportunity tracking and sales analytics.

The platform helps pharmaceutical companies convert customer enquiries into prioritized and trackable business opportunities.

2. Problem Statement

Pharmaceutical companies face several challenges in managing customer enquiries:

- Difficulty identifying high-potential customers.
- Manual lead qualification and prioritization.
- Inefficient assignment of enquiries to sales representatives.
- Delays in responding to urgent customer requirements.
- Lack of centralized opportunity tracking.
- Difficulty monitoring sales performance and enquiry trends.

PharmaLead AI addresses these challenges through an integrated digital CRM platform with intelligent automation.

3. Project Objectives

- Develop a centralized pharmaceutical enquiry management platform.
- Automate customer enquiry collection and organization.
- Evaluate leads using an explainable scoring mechanism.
- Classify customers into High, Medium and Low Priority.
- Recommend suitable sales representatives for qualified leads.
- Track customer interactions and sales opportunities.
- Provide management insights through an interactive dashboard.

4. Six Core Modules

Module 1: Intelligent Lead Capture and Enrichment

- Collect customer information from hospitals, pharmacies, laboratories and distributors.
- Capture product requirements, quantity, urgency and estimated budget.
- Organize customer enquiries for further processing.

Module 2: AI-Based Lead Qualification and Scoring

- Analyse customer purchase interest and readiness.
- Evaluate urgency and required quantity.
- Calculate an estimated lead priority score.
- Classify leads into High, Medium and Low Priority.
- Display transparent explanations for the assigned priority.

Module 3: Intelligent Lead Assignment

- Display qualified customer enquiries.
- Assign leads to available sales representatives.
- Support manual assignment and reassignment.
- Provide a foundation for workload-based assignment.

Module 4: Opportunity Acceleration Using Generative AI

- Support sales teams with opportunity-related recommendations.
- Identify enquiries that require attention.
- Provide a foundation for AI-assisted sales communication and follow-up suggestions.

Module 5: Opportunity Prediction and Analytics

- Analyse enquiry and lead information.
- Monitor opportunity progress.
- Provide insights into priority distribution and sales opportunities.
- Support future conversion prediction using historical data.

Module 6: Management Dashboard

- Display total customer enquiries.
- Show High, Medium and Low Priority leads.
- Monitor assigned and pending enquiries.
- Visualize enquiry trends and product-wise requirements.
- Provide an overview of sales opportunity management.

5. Technology Stack

Component| Technology
Frontend| React
Programming Language| JavaScript / TypeScript
Styling| CSS
Data Storage| Browser Local Storage
AI Qualification| Rule-Based Demonstration Engine
Backend| Planned: Node.js and Express
Database| Planned: Supabase PostgreSQL
Version Control| Git and GitHub

6. System Architecture

Current Prototype Architecture

The current prototype uses a React-based frontend with browser local storage for demonstration purposes.

Customer Enquiry Form → React Application → Lead Qualification Logic → Local Storage → Dashboard and Opportunity Tracking.

Planned Architecture

The proposed future architecture includes:

1. React frontend for customer, admin and sales representative interactions.
2. Node.js and Express backend for handling API requests.
3. AI qualification engine for lead scoring and priority recommendations.
4. Supabase PostgreSQL for centralized data storage.
5. Authentication and role-based access control for secure access.

React Frontend → Backend REST APIs → AI Qualification Engine → Supabase Database → Dashboard.

Implementation Status: The backend, centralized database and production authentication are planned enhancements and are not currently part of the frontend-only prototype.

7. AI-Based Lead Qualification Methodology

PharmaLead AI uses an explainable scoring approach for its demonstration qualification engine.

The qualification mechanism considers:

- Customer purchase interest.
- Purchase readiness.
- Required product quantity.
- Urgency of the requirement.

An illustrative weighted scoring system is:

Qualification Factor| Maximum Score
Purchase Interest| 30
Purchase Readiness| 30
Urgency| 25
Required Quantity| 15
Total| 100

Priority Classification

- High Priority: 70–100
- Medium Priority: 40–69
- Low Priority: 0–39

The qualification score is an estimated business priority indicator. It does not guarantee customer purchasing behaviour or actual sales conversion.

The current demonstration approach is rule-based and should not be interpreted as a trained machine-learning model.

8. Customer Enquiry Workflow

1. Customer enters hospital or company information.
2. Customer provides product requirements.
3. The system processes the submitted enquiry.
4. The qualification engine evaluates the enquiry.
5. A priority score and classification are generated.
6. The lead can be assigned to a sales representative.
7. The sales team updates opportunity status.
8. Management monitors the progress through the dashboard.

9. Installation and Setup Instructions

Prerequisites

- Node.js and npm.
- Visual Studio Code.
- Git.
- Modern web browser.

Step 1: Clone the Repository

git clone https://github.com/shchandana-2006/Pharmalead-ai.git

Step 2: Navigate to the Project Folder

cd Pharmalead-ai

Step 3: Navigate to the Frontend

If the React project is placed inside a frontend folder:

cd frontend

If the React project is directly in the repository root, remain in the root directory.

Step 4: Install Dependencies

npm install

Step 5: Run the Application

npm run dev

Open the local development URL displayed in the terminal.

Note: The commands should match the scripts defined in the project's package.json file.

10. Data Storage and Limitations

The current prototype uses browser local storage and demonstration records.

Current limitations include:

- No centralized cloud database.
- No completed backend API integration.
- Data stored in one browser is not automatically shared across devices.
- The qualification engine is rule-based rather than a trained ML model.
- Production authentication and role-based security are not yet implemented.

11. Future Enhancements

- Supabase database integration.
- Node.js and Express backend development.
- Secure authentication and role-based access.
- Workload-based intelligent lead assignment.
- Machine-learning-based lead qualification using historical enquiry data.
- Generative AI-based sales recommendations.
- Automated follow-up reminders.
- Advanced sales conversion analytics.
- Multi-company CRM support.

12. Dataset and Attribution

The demonstration project uses synthetic customer enquiry records for development and testing.

No real patient medical records or confidential pharmaceutical company information are required.

Any external datasets, libraries, models or third-party resources used in future development will be acknowledged according to their respective licences and attribution requirements.

13. Team Information

Project Name: PharmaLead AI

Domain: Healthcare – Artificial Intelligence, CRM and Sales Automation

Team Size: 4 Members

Team Members:

- Member 1: Chandana S H
- Member 2: Apoorva A
- Member 3: Bhagyashree C Hiremath
- Member 4: Harshith D M

14. Conclusion

PharmaLead AI aims to transform pharmaceutical customer enquiry management through intelligent qualification, priority-based lead assignment and opportunity tracking.

By integrating CRM functionality with explainable AI-based decision support, the platform aims to help pharmaceutical sales teams make faster decisions, improve enquiry management and identify promising business opportunities.

---

Project: PharmaLead AI
Category: Healthcare Technology
Application Type: Web-Based CRM Platform
Repository: https://github.com/shchandana-2006/Pharmalead-ai
