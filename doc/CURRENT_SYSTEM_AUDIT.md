# Current System Audit

Audit date: July 18, 2026  
Project: Online Gender-Based Violence Support System  
Scope: Audit plus follow-up fixes. No package, environment file, MongoDB URI, Atlas setting, or existing report schema setting was changed.

## 1. Executive Summary

The system is a working Next.js and MongoDB prototype for anonymous GBV reporting, case tracking, officer case management, referrals, services, settings, dashboard reports, contact queries, and authenticated administration.

The core survivor entry points are implemented and connected: a survivor can open the website, submit an anonymous incident report, receive a tracking code, track the case status, view linked referral services, browse emergency/support resources, send private follow-up messages, view appointments, confirm support, request reopening, approve closure, and raise case-linked complaints.

Officers can review cases, assign officers, update stages, add internal notes, create referrals, send survivor-facing messages, schedule follow-up appointments, and process survivor confirmations or requests from the case dashboard.

## 2. Technology Stack

| Area | Actual implementation |
| --- | --- |
| Framework | Next.js 16.2.10 App Router |
| UI | React 19.2.7 |
| Styling | Tailwind CSS 4.3.2, global styles in `src/app/globals.css` |
| Animation | Framer Motion |
| Icons | Lucide React |
| Database | MongoDB through Mongoose 9.7.4 |
| Auth | Custom signed HMAC session token stored in an HTTP-only cookie |
| Password hashing | bcryptjs |
| Validation | Manual API validation, Mongoose schema validation, some client validation |
| Build tooling | TypeScript 6, ESLint 9, Turbopack production build |
| Hosting-related config | `next.config.ts` enables compression and disables the powered-by header |
| Performance utilities | API timing, client timing, server cache, MongoDB connection caching |

## 3. Project Structure

| Directory | Purpose |
| --- | --- |
| `src/app` | Next.js routes, layouts, loading/error files, API routes |
| `src/components` | Public UI, dashboard UI, forms, layout, service directory, performance logger |
| `src/lib` | API clients, auth, session, MongoDB connection, serializers, dashboard data, caches, services |
| `src/models` | Mongoose models for MongoDB collections |
| `src/types` | Shared TypeScript domain types |
| `src/hooks` | Client hooks |
| `public/images` | Public image assets |
| `doc` | Project documentation and weekly progress documents |

Excluded from audit structure: `node_modules`, `.next`, `.git`, build outputs, and environment files.

## 4. Existing Pages

| Route | Page purpose | Main user | Data source | Status | File |
| --- | --- | --- | --- | --- | --- |
| `/` | Landing/home page | Survivor/public | Static components | Fully implemented | `src/app/(public)/page.tsx` |
| `/about` | Mission, research, objectives | Public/evaluator | Static components | Fully implemented | `src/app/(public)/about/page.tsx` |
| `/services` | Explains support categories and referral process | Survivor/public | Static components | UI only / informational | `src/app/(public)/services/page.tsx` |
| `/assistance` | Emergency hotline, safety planning, service locator | Survivor/public | API-backed services with fallback list | Fully implemented and connected | `src/app/(public)/assistance/page.tsx` |
| `/contact` | General contact and feedback | Public/partner | `POST /api/queries` | Fully implemented and connected | `src/app/(public)/contact/page.tsx` |
| `/report` | Anonymous incident report form | Survivor | `POST /api/reports` and `Report` model | Fully implemented and connected | `src/app/(public)/report/page.tsx` |
| `/track` | Private case tracking, support messages, appointments, confirmations, reopening, complaints | Survivor | `GET /api/reports/[reportId]/track`, `/api/reports/[reportId]/support` | Fully implemented and connected | `src/app/(public)/track/page.tsx` |
| `/login` | Officer/admin login | Staff/admin | `POST /api/auth`, `User` model | Fully implemented and connected | `src/app/(auth)/login/page.tsx` |
| `/dashboard` | Dashboard stats and recent activity | Officer/admin | `GET /api/dashboard/stats` | Fully implemented and connected | `src/app/dashboard/page.tsx` |
| `/dashboard/cases` | Case list, filters, search | Officer/admin | `GET /api/reports` | Fully implemented and connected | `src/app/dashboard/cases/page.tsx` |
| `/dashboard/cases/[code]` | Case detail, assignment, notes, referrals | Officer/admin | Reports, users, referrals, services APIs | Fully implemented and connected | `src/app/dashboard/cases/[code]/page.tsx` |
| `/dashboard/queries` | Contact query inbox | Officer/admin | `GET/PATCH /api/queries` | Fully implemented and connected | `src/app/dashboard/queries/page.tsx` |
| `/dashboard/officers` | Officer/user administration | Admin/super admin | `GET/POST/PATCH/DELETE /api/users` | Fully implemented and connected | `src/app/dashboard/officers/page.tsx` |
| `/dashboard/services` | Service directory management | Officer/super admin | `GET/PATCH/DELETE /api/services` | Fully implemented and connected | `src/app/dashboard/services/page.tsx` |
| `/dashboard/settings` | System settings | Super admin/admin view | `GET/PATCH /api/settings` | Fully implemented and connected | `src/app/dashboard/settings/page.tsx` |

## 5. Existing API Routes

| API endpoint | Methods | Purpose | Auth requirement | Models used | Status | File |
| --- | --- | --- | --- | --- | --- | --- |
| `/api/auth` | GET, POST, DELETE | Session check, login, logout | GET/DELETE use session, POST public | User | Fully implemented | `src/app/api/auth/route.ts` |
| `/api/reports` | GET, POST | Case list and anonymous report creation | GET requires session, POST public | Report, User, Notification, SystemSettings | Fully implemented | `src/app/api/reports/route.ts` |
| `/api/reports/[reportId]` | GET, PATCH | Officer case detail/update | Requires session | Report, User, SystemSettings | Fully implemented but broad access | `src/app/api/reports/[reportId]/route.ts` |
| `/api/reports/[reportId]/track` | GET | Survivor tracking lookup | Public tracking code | Report, Referral, CaseMessage, CaseAppointment, SurvivorAction | Fully implemented | `src/app/api/reports/[reportId]/track/route.ts` |
| `/api/reports/[reportId]/support` | GET, POST, PATCH | Survivor/officer support messages, appointments, confirmations, reopening, complaints | Public for safe survivor actions; session required for officer appointment/action updates | Report, CaseMessage, CaseAppointment, SurvivorAction, User, Notification | Fully implemented | `src/app/api/reports/[reportId]/support/route.ts` |
| `/api/referrals` | GET, POST | List/create referrals | Requires session | Referral, Report | Fully implemented | `src/app/api/referrals/route.ts` |
| `/api/referrals/[referralId]` | PATCH | Update referral status | Requires session | Referral | Fully implemented | `src/app/api/referrals/[referralId]/route.ts` |
| `/api/services` | GET | Active service directory | Public | Service, fallback service data | Fully implemented | `src/app/api/services/route.ts` |
| `/api/services/[serviceId]` | PATCH, DELETE | Edit or soft-delete service | Super admin only | Service | Fully implemented | `src/app/api/services/[serviceId]/route.ts` |
| `/api/users` | GET, POST | List users, create officer | GET session, POST admin | User | Fully implemented | `src/app/api/users/route.ts` |
| `/api/users/[userId]` | PATCH, DELETE | Update/disable official | Super admin only | User | Fully implemented | `src/app/api/users/[userId]/route.ts` |
| `/api/queries` | GET, POST | Contact query inbox/create | GET session, POST public | ContactQuery | Fully implemented | `src/app/api/queries/route.ts` |
| `/api/queries/[queryId]` | PATCH | Update query status | Requires session | ContactQuery | Fully implemented | `src/app/api/queries/[queryId]/route.ts` |
| `/api/notifications` | GET, PATCH | Officer notifications/read state | Requires session | Notification | Partially implemented | `src/app/api/notifications/route.ts` |
| `/api/settings` | GET, PATCH | System settings | GET session, PATCH super admin | SystemSettings | Fully implemented | `src/app/api/settings/route.ts` |
| `/api/dashboard/stats` | GET | Dashboard statistics | Requires session | Report, Referral, ContactQuery | Fully implemented | `src/app/api/dashboard/stats/route.ts` |

## 6. Database and Data Models

| Model | Collection purpose | Important relationships |
| --- | --- | --- |
| `User` | Staff accounts for super admins, admins, and case managers | Cases can reference assigned officers; notifications reference users |
| `Report` | Anonymous survivor case records | Contains report payload, tracking code, stage, assigned officer, internal notes |
| `Referral` | Service referrals linked to cases | References `Report` and creator `User`; stores service name/category snapshot |
| `Service` | Editable service directory | Used by public support directory and dashboard referral selector |
| `ContactQuery` | General public contact/feedback messages | Not linked to case records |
| `Notification` | Staff notifications | References `User`; urgent reports create admin notifications |
| `SystemSettings` | Global system configuration | Stores emergency settings, SLA, assignment and visibility flags |
| `CaseMessage` | Survivor-facing private messages linked to a case | References `Report`; officer messages can reference `User` |
| `CaseAppointment` | Follow-up appointment/reminder records linked to a case | References `Report` and creator `User` |
| `SurvivorAction` | Survivor confirmations, reopening requests, closure approvals, and complaints | References `Report` |

Remaining relationships for future production hardening:

- No `SupportPlan` model storing safety plan, requested actions, provider tasks, and follow-up dates.
- No file/evidence upload model.
- No dedicated audit-log model for every staff action.

## 7. Authentication and Role-Based Access

Available roles:

- `superadmin`
- `admin`
- `case-manager`

Login process:

- Staff submit email/password to `/api/auth`.
- Passwords are checked with bcrypt.
- A signed HMAC session token is created and stored in an HTTP-only cookie.
- Dashboard routes are protected by `src/proxy.ts`.

Session management:

- Session cookie: `gbv_officer_session`.
- Cookie is HTTP-only, `sameSite: "lax"`, secure in production.
- Expiry is controlled by `JWT_EXPIRES_IN`, defaulting to 7 days.
- Session user lookups are cached briefly for performance.

Authorization:

- `/dashboard` routes require a valid signed token.
- User update/delete and service update/delete require super admin.
- Settings update requires super admin.
- Officer creation requires admin or super admin.

Security weakness:

- Any authenticated staff user can list and update cases, even if the case is not assigned to them. If case managers should only access assigned cases, the API needs assignment-based authorization.
- Public tracking, survivor support, report submission, and login endpoints now have in-memory rate limiting.
- Default admin fallback exists for database outage when default credentials match; useful for demo resilience, but production should treat it carefully.

## 8. Survivor Features

| Feature | Status | Evidence |
| --- | --- | --- |
| Anonymous reporting | Fully implemented and connected | `/report`, `ReportWizard`, `POST /api/reports`, `Report` model |
| Tracking code after report | Fully implemented | `generateTrackingCode`, `StepSuccess`, `trackingCode` unique index |
| Case tracking | Fully implemented and connected | `/track`, `GET /api/reports/[reportId]/track` |
| Support requests | Fully captured at intake | `supportNeeded` in report form/model/API |
| Private messaging | Fully implemented and connected | `CaseMessage`, `/api/reports/[reportId]/support`, tracking portal, case dashboard |
| Referrals visible to survivor | Fully implemented | Tracking page shows referral service/category/status |
| Services directory | Fully implemented | `/assistance`, `/api/services`, `Service` model with fallback |
| Emergency support | Fully implemented as hotline links | `/assistance`, `HotlineBar`, emergency telephone links |
| Feedback | Fully implemented for general feedback and case-linked complaints | Contact form plus `complaint` survivor action |
| Follow-up | Fully implemented and connected | Officer appointments and survivor-visible follow-up messages |
| Case closure/reopening | Fully implemented and connected | Survivor can approve closure or request reopening from tracking portal |

## 9. Case-Officer Features

| Feature | Status |
| --- | --- |
| View assigned/all cases | Fully implemented, but all authenticated staff can see all cases |
| Case review | Fully implemented |
| Priority/urgent management | Fully implemented through urgency labels and dashboard stats |
| Status updates | Fully implemented |
| Referrals | Fully implemented |
| Internal notes | Fully implemented |
| Messages to survivor | Fully implemented |
| Follow-up schedule | Fully implemented through appointments and survivor-facing messages |
| Appointments | Fully implemented |
| Closure | Fully implemented with survivor closure approval action |
| Workload information | Fully implemented through dashboard/officer case counts |

## 10. Administrator Features

| Feature | Status |
| --- | --- |
| User/officer management | Fully implemented |
| Provider/service management | Fully implemented for services; no separate provider account model |
| Case oversight | Fully implemented |
| Reassignment | Fully implemented |
| Reports/statistics | Fully implemented |
| Notifications | Partially implemented backend; topbar indicator is not a full notification list |
| Settings | Fully implemented |
| Audit logs | Missing |
| Security controls | Partially implemented through roles, settings, and password hashing |

## 11. Complete Existing Workflows

1. Anonymous report submission:
   `/report` -> `ReportWizard` -> `saveCase()` -> `POST /api/reports` -> `Report` model -> tracking code returned in `StepSuccess`.

2. Survivor case tracking:
   `/track` -> `trackCase()` -> `GET /api/reports/[reportId]/track` -> `Report` + `Referral` + `CaseMessage` + `CaseAppointment` + `SurvivorAction` models -> status, referrals, messages, appointments, and survivor actions shown.

3. Survivor support follow-up:
   `/track` -> survivor sends private message/support action -> `POST /api/reports/[reportId]/support` -> linked support record saved -> case staff notified.

4. Officer login and dashboard:
   `/login` -> `POST /api/auth` -> bcrypt verification -> signed cookie -> `src/proxy.ts` allows `/dashboard`.

5. Case management:
   `/dashboard/cases` -> `GET /api/reports` -> case list.  
   `/dashboard/cases/[code]` -> `GET/PATCH /api/reports/[reportId]` plus support APIs -> assignment, notes, status updates, referrals, messages, appointments, and survivor requests.

6. Referral management:
   Case detail page -> `POST /api/referrals` -> `Referral` model.  
   Referral status selector -> `PATCH /api/referrals/[referralId]`.

7. Service directory management:
   `/dashboard/services` -> `GET /api/services`.  
   Super admin edit/delete -> `PATCH/DELETE /api/services/[serviceId]`.  
   Public survivors see active services through `/assistance`.

8. Contact query workflow:
   `/contact` -> `POST /api/queries` -> `ContactQuery` model.  
   `/dashboard/queries` -> `GET/PATCH /api/queries`.

## 12. Mock Data and Unconnected Interfaces

| Item | Classification | Evidence |
| --- | --- | --- |
| `/services` public page | UI/informational only | Uses static service-category components, not the live directory |
| Quick Exit button | Connected | Mounted globally in `src/app/(public)/layout.tsx` |
| Dashboard topbar search | UI only | Search input has no filtering/search handler |
| Dashboard notification bell | UI only / partially connected | Notification API exists, but topbar does not fetch/show notification list |
| Service fallback list | Hard-coded fallback | `assistanceEntries` used when database services cannot load |
| Officer case notes | Connected internally only | Notes are stored, but survivor tracking hides notes |
| Appointment wording in referral notes | Connected | Dedicated `CaseAppointment` model, API, dashboard form, and survivor tracking display |

## 13. Missing Survivor-Support Functions

| Survivor-centred function | Status |
| --- | --- |
| Safety assessment | Partially implemented through urgency selection and safety planning content |
| Survivor support needs | Fully captured during reporting |
| Consent | Partially implemented as a boolean on report submission |
| Support plans | Missing |
| Multiple referrals | Fully implemented for officer-created referrals |
| Referral outcome tracking | Partially implemented through referral status only |
| Appointments | Fully implemented |
| Safe reminders | Implemented as survivor-visible appointment/follow-up records |
| Follow-up | Fully implemented for officers and survivors |
| Survivor confirmation | Fully implemented |
| Complaints | Fully implemented as case-linked survivor actions |
| Officer reassignment | Fully implemented |
| Case closure approval | Fully implemented |
| Case reopening | Fully implemented |
| Quick Exit | Connected on public pages |
| Digital safety | Partially implemented through anonymous reporting and footer guidance |
| Accessibility | Partially implemented; labels and buttons exist, but no full audit/test evidence |
| English and Krio support | Connected with public EN/KR switch and client-side page translation |

Critical missing survivor-support features count: 1

1. File/evidence uploads remain intentionally pending because safe storage, access control, retention, and consent rules must be confirmed before accepting sensitive files.

## 14. Security and Privacy Assessment

| Check | Finding |
| --- | --- |
| Exposed secrets | No hard-coded secret values found in source scan; environment values were not opened or printed |
| Weak authentication | Passwords are hashed with bcrypt; signed cookies are used |
| Missing authorization | Case APIs allow any authenticated staff user, not only assigned officer/admin |
| Tracking-code guessing | Tracking code space is large; public tracking now has in-memory rate limiting |
| Sensitive information in URLs | Tracking code is used in the API path; app logs use route labels, but hosting access logs may still record URLs |
| Sensitive information in logs | API timing logs avoid actual tracking-code labels; no env values printed |
| Unsafe file uploads | No upload feature found |
| Missing input validation | Core report/query/user/referral/service/support APIs validate important fields; public report, track, support, and login endpoints are rate-limited |
| XSS risks | React escaping helps; no dangerous HTML rendering found |
| Injection risks | Mongoose queries are structured; ObjectId checks are used where needed |
| Missing session timeout | Session expiry exists, default 7 days |
| Excessive personal data | Anonymous report avoids names/phones; contact form collects identifiable info for general inquiries |
| Consent records | Consent is boolean only; no detailed consent history |
| Incorrect encryption claims | Password hashing exists; report data is not field-level encrypted |
| Unauthorized case access | Possible among authenticated staff due broad case permissions |

## 15. Build and Runtime Status

Commands run:

```bash
npm run typecheck
npm run lint
npm run build
```

Result:

- TypeScript check succeeded.
- ESLint succeeded.
- Production build succeeded.
- TypeScript passed during build.
- Static route generation completed.
- Build output showed 26 generated app routes.
- No automated `test` script exists in `package.json`; no test suite was run.
- A local dev server was already running on `http://localhost:3001`; warm smoke checks succeeded.

## 16. Files That Should Be Reused

| File or area | Why reuse it |
| --- | --- |
| `src/components/forms/ReportWizard.tsx` | Existing survivor intake flow |
| `src/components/forms/report/types.ts` | Existing report/support option definitions |
| `src/lib/case-store.ts` | Existing report and tracking client API wrapper |
| `src/lib/referrals.ts` | Existing referral client API wrapper |
| `src/lib/services.ts` | Existing service directory client API wrapper |
| `src/lib/auth.ts` and `src/lib/session.ts` | Existing authentication/session foundation |
| `src/lib/mongodb.ts` | Existing MongoDB connection caching and timing |
| `src/lib/serializers.ts` | Existing safe response formatting |
| `src/components/dashboard/Badges.tsx` | Existing stage/urgency visual language |
| `src/components/dashboard/Topbar.tsx` | Existing dashboard header pattern |
| `src/app/globals.css` | Existing theme and shared styles |

## 17. Files Modified In Follow-Up

| File or area | Reason |
| --- | --- |
| `src/app/(public)/layout.tsx` | Mounted the existing Quick Exit control |
| `src/app/(public)/track/page.tsx` | Added survivor messages, appointments, support confirmation, closure approval, reopen request, and complaint actions |
| `src/app/api/reports/[reportId]/track/route.ts` | Returned safe survivor-facing referrals, messages, appointments, and actions |
| `src/app/api/reports/[reportId]/support/route.ts` | Added support workflow API for messages, appointments, and survivor actions |
| `src/app/dashboard/cases/[code]/page.tsx` | Added officer response, appointment, follow-up, and survivor action management workflows |
| `src/lib/case-support.ts` | Added client helpers for the support API |
| `src/lib/rate-limit.ts` | Added in-memory rate limiting for public endpoints |
| `src/components/language/LanguageProvider.tsx`, `src/components/language/LanguageToggle.tsx`, `src/lib/krio-translations.ts` | Added English/Krio language switching and local Krio text translation |
| `src/lib/mongodb.ts` | Enabled existing MongoDB query timing plugin by removing an early return |
| `src/lib/serializers.ts`, `src/types/index.ts` | Added safe response serializers and shared support types |
| `src/models/CaseMessage.ts`, `src/models/CaseAppointment.ts`, `src/models/SurvivorAction.ts` | Added support workflow collections linked to existing reports |

## 18. Recommended Implementation Order

1. Add audit logs for admin/case actions.
2. Add stronger production rate limiting through Redis or hosting middleware if deployed across multiple server instances.
3. Restrict case access so case managers see/update assigned cases only, while admins keep oversight, if that matches the marking requirement.
4. Add accessibility and mobile testing evidence.
5. Add evidence uploads only after privacy, storage, and access controls are designed.

## 19. Final Readiness Assessment

| Area | Readiness estimate | Evidence |
| --- | ---: | --- |
| User interface completion | 94% | Public pages, report form, tracking, dashboard, services, settings, support actions, and forms exist |
| Backend completion | 88% | Main APIs plus survivor support APIs are connected; audit logs remain future work |
| Database completion | 86% | Core and support models exist; file upload/audit-log models remain future work |
| Survivor-support workflow completion | 90% | Report, track, services, emergency, referrals, messaging, follow-up, appointments, confirmation, reopening, and complaints work |
| Security readiness | 76% | Auth, hashing, cookies, validation, and public rate limits exist; assigned-officer-only enforcement remains a policy decision |
| Overall system completion | 88% | Strong working system with the main online survivor-support lifecycle connected |

## Summary Counts

| Metric | Count |
| --- | ---: |
| Page routes found | 15 |
| API route files found | 16 |
| Database models found | 10 |
| Fully implemented features identified | 22 |
| Partially implemented features identified | 6 |
| Missing critical survivor-support features | 1 |
