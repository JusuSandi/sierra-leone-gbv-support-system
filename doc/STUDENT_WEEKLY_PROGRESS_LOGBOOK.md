# Students Weekly Progress Monitoring Work Plan

## Meeting 1: Week 1 - 2

| Assessment item | Mark | Status |
| --- | ---: | --- |
| Progress presentation period | 5 | Prepared |
| Systems development | 2.5 | Completed for core interface |
| Project report documentation | 2.5 | Documented in this logbook |

## Problem Definition

Gender-based violence survivors often face fear, stigma, delayed response, and fragmented support services. Many survivors do not report incidents because the process may expose their identity or require repeated storytelling. Existing support channels may also make it difficult to track case progress after reporting.

## Selected Topic

GBV Online Support System: a confidential web platform for anonymous incident reporting, survivor case tracking, case management, referrals, emergency support, and service location.

## Systems Design And Interface Development

| Requirement | Confirmation |
| --- | --- |
| Font size, font color, and legibility | Clear font sizes are used across headings, forms, buttons, dashboard tables, and section labels. Important section labels now use a visible gold pill style with dark text. |
| Consistency, uniformity, and alignment | Public pages use shared layout containers, repeated section spacing, consistent button styles, and a centralized `.section-pill` label style. |
| Easy navigation within the system | The navigation bar links to Home, About, Services, Contact, Get Help, Report, Track, and Login. Dashboard users have sidebar navigation for Overview, Cases, Queries, Officers, Services, and Settings. |
| Professional outlook | The interface uses a consistent color palette, structured cards, clear call-to-action buttons, responsive spacing, and a polished dashboard layout. |

## Work Completed

- Defined the project problem and selected the GBV Online Support System topic.
- Designed the main public interface for survivor-facing pages.
- Implemented anonymous reporting and private tracking paths.
- Implemented case management dashboard navigation.
- Added emergency support and resource locator sections.
- Improved label visibility and color contrast for presentation readability.
- Standardized repeated section labels using the shared `.section-pill` utility.

## Evidence In The System

- Home page: overview, reporting flow, safety, support options, questions, and final call-to-action.
- Report page: anonymous incident reporting form.
- Track page: private survivor case tracking.
- Assistance page: emergency hotline links and resource locator.
- Dashboard: case management, referrals, queries, officers, services, and settings.

## Next Planned Work

- Continue testing forms and dashboard workflows.
- Expand project report documentation with screenshots and system architecture.
- Record supervisor feedback after the progress presentation.

## Meeting 2: Data Input, Processing, Validation, And Chapter Two

| Requirement | Confirmation |
| --- | --- |
| Data input | Anonymous reports, contact queries, officers, case notes, and referrals collect user input through forms. |
| Data processing | The system generates tracking codes, stores data in MongoDB, updates case stages, assigns officers, and connects referrals. |
| Add, update, and delete | Add is available for reports, queries, officers, notes, and referrals. Update is available for cases, officers, query status, referral status, and settings. Delete is implemented safely for officers as soft delete. |
| Empty field validation | Required fields are checked in the UI and API routes. |
| Correct format validation | Email format, case status, referral status, categories, roles, and IDs are validated. |
| Correct length validation | Maximum and minimum field lengths are enforced in forms, API routes, and models. |
| Chapter Two | Chapter Two literature review and theory has been drafted in [CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md](CHAPTER_TWO_LITERATURE_REVIEW_AND_THEORY.md). |

## Meeting 3: Week 5 - 6 Database Systems Development

| Requirement | Confirmation |
| --- | --- |
| Database systems development | MongoDB models are implemented for users, reports, referrals, contact queries, notifications, and system settings. |
| Database structure | Major entities are separated into collections with references between users, reports, and referrals. |
| Normalization up to 3NF | The logical data model avoids unnecessary duplication by separating core entities. MongoDB subdocuments are used only where the data belongs directly to one parent record, such as case notes inside a case. |
| Chapter Three | Research design and methodology is drafted in [PROJECT_REPORT_DOCUMENTATION.md](PROJECT_REPORT_DOCUMENTATION.md). |
| Chapter Four | Systems analysis and system design is drafted in [PROJECT_REPORT_DOCUMENTATION.md](PROJECT_REPORT_DOCUMENTATION.md). |

## Meeting 4: Week 8 - 9 Data Integrity And System Security

| Requirement | Confirmation |
| --- | --- |
| Data integrity | Required fields, enums, ObjectId checks, length limits, unique emails, unique tracking codes, indexes, and API validation protect stored data. |
| System security | Dashboard APIs require authenticated sessions. Admin-only and super-admin-only routes are protected by role checks. |
| Password encryption | Passwords are hashed with bcrypt before storage and verified with bcrypt during login. |
| Chapter Five | Research findings and analysis is drafted in [PROJECT_REPORT_DOCUMENTATION.md](PROJECT_REPORT_DOCUMENTATION.md). |
| Chapter Six | Discussion, conclusion, and recommendations is drafted in [PROJECT_REPORT_DOCUMENTATION.md](PROJECT_REPORT_DOCUMENTATION.md). |

## Meeting 5: Week 10 - 11 System Reports

| Requirement | Confirmation |
| --- | --- |
| System reports | The dashboard displays total cases, open cases, urgent cases, resolved cases, unassigned cases, open queries, stage breakdown, weekly trend, incident types, referral categories, and recent cases. |
| Layout and clarity | Reports use stat cards, charts, tables, badges, filters, and clear dashboard spacing. |
| Usefulness in decision making | Dashboard data helps officers identify urgent cases, unresolved cases, unassigned cases, active trends, and pending queries. |
| Chapter Seven | Systems development documentation framework is drafted in [PROJECT_REPORT_DOCUMENTATION.md](PROJECT_REPORT_DOCUMENTATION.md). |

## Meeting 6: Week 12 System Completeness And Full Working Integration

| Requirement | Confirmation |
| --- | --- |
| System completeness | The system includes public pages, anonymous reporting, survivor tracking, emergency resources, case dashboard, referrals, queries, officers, settings, notifications, APIs, validation, and MongoDB storage. |
| Full working integration | Public forms connect to API routes, API routes connect to MongoDB models, dashboard pages consume API data, and protected pages require login sessions. |
| Completeness of modules | The four main project modules are implemented: Anonymous Incident Reporting, Case Management and Referral Dashboard, Survivor Case Tracking Portal, and Emergency SOS and Resource Locator. |

## Overall Progress Status

All weekly progress monitoring requirements from Meeting 1 through Meeting 6 have evidence in the web application or in the project documentation. The app code structure was not changed for this logbook update.
