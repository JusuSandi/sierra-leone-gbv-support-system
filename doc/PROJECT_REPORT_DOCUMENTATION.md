# GBV Online Support System Project Report Documentation

This document provides a professional project-report framework aligned with the weekly progress monitoring plan. It supports the existing [CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md](CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md) file and avoids adding duplicate web app pages.

## Chapter One: Introduction

### Background

Gender-based violence remains a serious social and public safety problem. Survivors may struggle to report incidents because of stigma, fear of retaliation, lack of privacy, distance from support services, or uncertainty about what happens after a report is made. A digital support system can provide a safer entry point by allowing survivors to report privately, track progress, and access support resources.

### Problem Statement

Many existing reporting channels depend on physical visits, phone calls, or direct disclosure to officials. These approaches may not feel safe for all survivors. There is also a coordination gap between reporting, case follow-up, referrals, and survivor updates. The project addresses this by providing one integrated online system for anonymous reporting, case management, referral coordination, and private case tracking.

### Aim

To design and develop a GBV Online Support System that supports anonymous incident reporting, survivor case tracking, case management, referrals, emergency support, and resource location.

### Objectives

- Enable survivors to submit anonymous incident reports.
- Generate private tracking codes for survivor case follow-up.
- Provide a dashboard for authorized case officers.
- Support case assignment, status updates, notes, and referrals.
- Provide emergency hotline and resource locator information.
- Protect user accounts through authentication, password hashing, role checks, and secure sessions.

### Scope

The prototype covers public survivor-facing pages, officer/admin dashboard pages, MongoDB-backed APIs, authentication, validation, referrals, reports, and settings.

## Chapter Two: Literature Review And Theory

Chapter Two is drafted separately in [CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md](CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md). It covers GBV reporting, case management systems, referral services, survivor-centered design, trauma-informed care theory, systems theory, technology acceptance theory, and data validation.

## Chapter Three: Research Design And Methodology

### Research Design

The project follows an applied systems-development approach. The system is designed to solve a practical support and reporting problem through software prototyping, iterative testing, and feature validation.

### Data Collection Methods

The project requirements are informed by:

- Review of GBV reporting and support needs.
- Analysis of survivor-facing confidentiality requirements.
- Observation of case-management workflow needs.
- Review of dashboard, referral, and tracking requirements.

### Development Methodology

The prototype follows an iterative development model:

1. Define the problem and select the topic.
2. Design the user interface and navigation flow.
3. Build data input forms and validation.
4. Add MongoDB models, APIs, and dashboard workflows.
5. Add authentication, authorization, and password security.
6. Add reporting dashboards and decision-support summaries.
7. Test full integration across modules.

### Tools And Technologies

- Next.js for the frontend and API routes.
- React for interactive components.
- MongoDB and Mongoose for data storage.
- bcrypt for password hashing.
- Signed secure cookies for session handling.
- Tailwind CSS for consistent interface styling.

## Chapter Four: Systems Analysis And System Design

### Functional Requirements

- Anonymous incident reporting.
- Private survivor tracking code lookup.
- Officer/admin login.
- Case listing, search, assignment, notes, and status updates.
- Referral creation and referral status update.
- Contact query submission and dashboard review.
- Emergency hotline and service directory.
- Dashboard reports and statistics.

### Non-Functional Requirements

- Confidentiality and privacy.
- Fast navigation and API responses.
- Clear validation messages.
- Professional interface layout.
- Role-based access control.
- Secure password storage.
- Data integrity through model/API validation.

### System Modules

- Public website module.
- Anonymous reporting module.
- Survivor tracking portal.
- Case management dashboard.
- Referral dashboard.
- Emergency SOS and resource locator.
- User/officer administration.
- System settings and notifications.

### Database Design

The system separates major entities into MongoDB collections:

- Users
- Reports
- Referrals
- Contact queries
- Notifications
- System settings

References are used where records relate to each other, such as referrals linked to reports and users linked to assigned cases. This reduces duplication and supports a normalized logical data model while still using MongoDB document design.

## Chapter Five: Research Findings And Analysis

### Findings From The Prototype

- Survivors can submit reports without creating an account.
- The system generates a private tracking code after report submission.
- Officers can view and manage cases through a protected dashboard.
- Admins can create, update, and safely disable officer accounts.
- Dashboard statistics support decision making.
- Validation prevents invalid or incomplete data from being stored.
- Passwords are hashed before storage.

### Analysis

The prototype shows that a digital GBV support system can combine survivor privacy with official case management. The tracking-code approach supports anonymity, while the dashboard supports structured follow-up. Validation at form, API, and model levels improves data quality.

## Chapter Six: Discussion, Conclusion, And Recommendations

### Discussion

The system addresses key reporting barriers by reducing the need for immediate identity disclosure and by giving survivors a private way to follow case progress. The dashboard supports officer workflow and referral coordination. The system also improves accountability because cases, notes, referrals, and status updates are organized in one place.

### Conclusion

The GBV Online Support System prototype satisfies the major project objectives: anonymous reporting, case tracking, emergency resources, referrals, dashboard management, validation, authentication, and database-backed storage.

### Recommendations

- Add supervisor-approved screenshots to the final report.
- Expand field testing with intended users and stakeholders.
- Deploy to a production hosting environment with managed monitoring.
- Continue strengthening privacy, accessibility, and security reviews.
- Add a formal backup and disaster recovery plan before real-world use.

## Chapter Seven: Systems Development Documentation Framework For The Prototype

### Prototype Architecture

The system uses a Next.js application with public pages, protected dashboard pages, API routes, and MongoDB models. The API routes process input, enforce validation, communicate with MongoDB, and return structured JSON responses.

### Core Workflows

- Anonymous report submission creates a report and tracking code.
- Survivor tracking uses the tracking code to return safe case status.
- Officer login creates a secure session.
- Dashboard routes require authentication.
- Case updates process status, assignment, and note changes.
- Referral routes create and update service connections.
- Dashboard reports aggregate case and query data.

### Testing Evidence

- TypeScript check passed.
- ESLint check passed.
- Production build passed.
- Invalid contact/query/report/officer inputs return validation errors.
- Public and dashboard routes have been smoke tested.
- Authenticated APIs return expected results after login.

### Completion Status

The prototype is complete enough for progress presentation and final-year project demonstration. Remaining work is mainly final report expansion, screenshots, supervisor feedback, and production deployment planning.
