# Hephzibah Technologies — Backend

Node.js/Express REST API that powers the Hephzibah Technologies website. Integrates with Vtiger CRM, Frappe/ERPNext, MySQL, Google Calendar, and Nodemailer. Handles lead creation, calendar scheduling, job role management, and career applications.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ES Modules) |
| Framework | Express.js 5.2.1 |
| Database | MySQL 2 (Promise-based pool) |
| HTTP Client | node-fetch 3.3.2 |
| Email | Nodemailer 8.0.5 |
| File Uploads | Multer 2.1.1 (10 MB limit) |
| Logging | Pino 10 + pino-pretty + pino-roll |
| Auth | Session-based (cookie-parser) |
| Google APIs | googleapis 171 |
| Dev Tooling | Nodemon 3 |

---

## Project Structure

```
Backend/
├── src/
│   ├── server.js                       # Entry point — Express app + route registration
│   ├── config/
│   │   ├── env.js                      # Reads and validates environment variables
│   │   └── database.js                 # MySQL connection pool + table auto-initialisation
│   ├── middleware/
│   │   ├── index.js                    # Exports CORS middleware
│   │   └── adminAuth.js                # Session-based admin authentication guard
│   ├── routes/
│   │   ├── leadRoutes.js               # Lead creation + health check
│   │   ├── scheduleRoutes.js           # Calendar booking endpoints
│   │   ├── jobRolesRoutes.js           # Job roles listing (Frappe proxy)
│   │   ├── erpnextRoutes.js            # Frappe file upload + career inquiry + job applicant
│   │   └── adminRoutes.js             # Admin dashboard + job position CRUD
│   ├── controllers/
│   │   ├── leadController.js           # Lead creation logic (Vtiger integration)
│   │   ├── scheduleController.js       # Slot availability + booking logic
│   │   └── jobRolesController.js       # Fetches job openings from Frappe HRMS
│   ├── utils/
│   │   ├── logger.js                   # Pino logger setup (console + rolling file)
│   │   ├── emailService.js             # SMTP email send helper
│   │   ├── emailTemplates.js           # HTML email templates (booking confirmation etc.)
│   │   ├── icalGenerator.js            # Generates .ics calendar attachments
│   │   ├── googleMeetClient.js         # Creates Google Meet links via Calendar API
│   │   ├── scheduleTokenMysql.js       # Token validation + slot booking against MySQL
│   │   ├── vTigerClient.js             # Vtiger REST API client
│   │   ├── frappeCrmClient.js          # Frappe REST API client
│   │   ├── scheduleTemplate.js         # Schedule email template helpers
│   │   └── dashboardUtils.js           # CRM statistics for admin dashboard
│   └── scripts/
│       └── resetSystem.js              # Dev utility to reset DB tables
├── logs/                               # Rotating log files (auto-created)
├── .env                                # Environment variables (not committed)
└── package.json
```

---

## API Endpoints

### Lead Routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check — returns server status |
| `GET` | `/health` | Health check (also used by infra monitoring) |
| `POST` | `/create-lead` | Create a lead in Vtiger CRM from contact form submission |
| `GET` | `/test-email` | Send a test email notification (dev utility) |

**`POST /create-lead` payload:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@company.com",
  "mobileNumber": "+1 555 000 0000",
  "organization": "Acme Corp",
  "role": "VP Quality",
  "orgType": "Pharmaceutical",
  "interest": "Managed Services",
  "message": "We are looking for...",
  "contactPreference": "Phone Call",
  "referral": "LinkedIn",
  "preferredDate": "2026-05-15",
  "preferredTime": "10:00 AM",
  "preferredTimezone": "America/New_York"
}
```

---

### Schedule Routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/schedule/token-info?token=<t>` | Validate a schedule invite token and return lead data |
| `GET` | `/api/schedule/available?date=YYYY-MM-DD` | Return available + booked time slots for a date |
| `POST` | `/api/schedule/book` | Book a time slot (requires valid token) |
| `GET` | `/schedule` | Legacy redirect — sends browser to frontend schedule page |

**`GET /api/schedule/available` response:**
```json
{
  "success": true,
  "slots": [
    { "time": "09:00 AM", "booked": false },
    { "time": "10:00 AM", "booked": true }
  ]
}
```

**`POST /api/schedule/book` payload:**
```json
{
  "token": "abc123",
  "date": "2026-05-15",
  "time": "10:00 AM",
  "name": "Jane Smith",
  "email": "jane@company.com",
  "organization": "Acme Corp",
  "duration": "30",
  "topic": "Consultation",
  "notes": "Optional notes",
  "timezone": "America/New_York"
}
```

Booking rules enforced server-side:
- Same-day and past-date bookings are rejected.
- Slot conflict checked against `booked_slots` table.
- On success: creates Google Meet link, sends iCal invite + confirmation email to both parties.

---

### Job Roles Routes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/job-roles` | Fetch all published open Job Openings from Frappe HRMS |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "HR-OPP-2026-00001",
      "title": "AI/ML Engineer",
      "type": "Full-time",
      "location": "Remote",
      "description": "Plain text excerpt...",
      "descriptionHtml": "<p>Full HTML from HRMS editor...</p>",
      "tags": ["Engineering", "AI/ML", "Full-time"],
      "lower_range": 800000,
      "upper_range": 1200000,
      "currency": "INR"
    }
  ]
}
```

Filters: `status = Open` and `publish = 1` in Frappe.

---

### ERPNext / Frappe Routes

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/erpnext/upload-file` | Proxy file upload (resume) to Frappe (10 MB limit) |
| `POST` | `/erpnext/career-inquiry` | Create a Career Inquiry in Frappe and attach the uploaded resume |
| `POST` | `/erpnext/job-applicant` | Create a Job Applicant in Frappe linked to a Job Opening; mirrors to Career Inquiry |

**`POST /erpnext/upload-file`** — `multipart/form-data`
- Field: `file` (PDF/DOC, max 10 MB)
- Response: `{ message: { file_url: "/files/resume.pdf" } }`

**`POST /erpnext/career-inquiry` payload:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "email": "jane@company.com",
  "phone": "+1 555 000 0000",
  "linkedinUrl": "https://linkedin.com/in/jane",
  "coverLetter": "I am interested in...",
  "resumeUrl": "/files/resume.pdf",
  "roleId": "",
  "roleTitle": "Speculative Application"
}
```

**`POST /erpnext/job-applicant` payload:**
Same fields as above but `roleId` is required (maps to a Frappe Job Opening).

---

### Admin Routes

All admin routes (except `/login`) are protected by session-based authentication.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/login` | Render admin login form (HTML) |
| `POST` | `/login` | Authenticate with `ADMIN_USERNAME` / `ADMIN_PASSWORD` |
| `GET` | `/logout` | Destroy session and redirect to login |
| `GET` | `/dashboard` | Admin dashboard — CRM stats and job position list |
| `GET` | `/admin/positions` | List all job positions (JSON) |
| `GET` | `/admin/jobs/new` | Render new job position form (HTML) |
| `POST` | `/admin/jobs` | Create a new job position |
| `GET` | `/admin/jobs/:id/toggle` | Toggle a position active/inactive |
| `GET` | `/admin/jobs/:id/delete` | Delete a job position |

---

## Database

MySQL is used to manage schedule tokens, booked slots, and locally managed job roles. Tables are auto-created on server start via `initDatabase()`.

### Tables

#### `schedule_tokens`
Stores single-use invite tokens emailed to leads.

| Column | Type | Notes |
|---|---|---|
| `token` | VARCHAR(64) | Primary key |
| `lead_id` | VARCHAR(255) | Vtiger lead ID |
| `lead_data` | JSON | Cached lead name/email |
| `expires_at` | DATETIME | Token expiry |
| `used` | BOOLEAN | Whether token has been consumed |
| `used_at` | DATETIME | When it was used |
| `created_at` | DATETIME | Creation timestamp |

#### `booked_slots`
Prevents double-booking by enforcing a unique constraint on date + time.

| Column | Type | Notes |
|---|---|---|
| `id` | INT AUTO_INCREMENT | Primary key |
| `date` | DATE | Booking date |
| `time` | VARCHAR(20) | Booking time (e.g. `10:00 AM`) |
| `lead_id` | VARCHAR(255) | Associated lead |
| `name` | VARCHAR(255) | Attendee name |
| `email` | VARCHAR(255) | Attendee email |
| `booked_at` | DATETIME | Booking timestamp |
| — | UNIQUE | `(date, time)` — no double-booking |

#### `jobroles`
Admin-managed job positions (separate from Frappe). Seeded with 4 default roles on first run.

| Column | Type | Notes |
|---|---|---|
| `id` | INT AUTO_INCREMENT | Primary key |
| `title` | VARCHAR(255) | Role title |
| `type` | VARCHAR(100) | e.g. Full-time, Contract |
| `location` | VARCHAR(255) | e.g. Remote, Chennai |
| `description` | TEXT | Role description |
| `tags` | JSON | Array of tag strings |
| `is_active` | BOOLEAN | Whether shown publicly |
| `created_at` | DATETIME | — |
| `updated_at` | DATETIME | — |

---

## Environment Variables

Configured in `.env`. Only one value per section should be uncommented at a time.

```env
# ── Server ──────────────────────────────────────────────────────
PORT=5010                                # Development / Staging
# PORT=5005                              # Production

# ── CORS ────────────────────────────────────────────────────────
CORS_ORIGINS=http://localhost:3000,http://localhost:3010   # Development
# CORS_ORIGINS=https://staging.hephzibahtech.in            # Staging
# CORS_ORIGINS=https://hephzibahtech.in                    # Production

# ── Base Path ───────────────────────────────────────────────────
# BASE_PATH=                             # Development (empty)
# BASE_PATH=/frappe_backend_staging      # Frappe Staging
# BASE_PATH=/frappe_backend              # Frappe Prod
# BASE_PATH=/vtiger_backend_staging      # Vtiger Staging
# BASE_PATH=/vtiger_backend              # Vtiger Prod

# ── Admin Dashboard ─────────────────────────────────────────────
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=Admin123

# ── Database ────────────────────────────────────────────────────
DATABASE_URL=mysql://root:password@localhost/htdb             # Development
# DATABASE_URL=mysql://root:password@localhost/htdb_staging   # Staging
# DATABASE_URL=mysql://root:password@localhost/htdb_prod      # Production

# ── Vtiger CRM ──────────────────────────────────────────────────
VTIGER_URL=https://yourinstance.od2.vtiger.com/webservice.php
VTIGER_USERNAME=your.email@company.com
VTIGER_ACCESS_KEY=your_vtiger_access_key

# ── Frappe / ERPNext ────────────────────────────────────────────
FRAPPE_URL=http://127.0.0.1:8000         # Local Frappe
# FRAPPE_URL=http://34.172.62.72:8000    # Live Frappe
FRAPPE_API_KEY=your_frappe_api_key
FRAPPE_API_SECRET=your_frappe_api_secret

# ── Email (SMTP) ────────────────────────────────────────────────
SMTP_HOST=mail.hephzibahtech.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=sender@hephzibahtech.com
SMTP_PASS=your_smtp_password
FROM_EMAIL=sender@hephzibahtech.com
NOTIFICATION_EMAIL=admin@hephzibahtech.com
FRONTEND_URL=https://staging.hephzibahtech.in

# ── Google Calendar / Meet ──────────────────────────────────────
Client_ID=your_google_client_id
Client_Secret=your_google_client_secret
Refresh_Token=your_refresh_token
Access_Token=your_access_token
auth_code=your_auth_code
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- MySQL 8+ running locally with the target database created
- Frappe instance (local or live) accessible
- Vtiger CRM credentials

### Install dependencies

```bash
npm install
```

### Set up the database

Create the database before starting the server:

```sql
CREATE DATABASE htdb;          -- development
-- CREATE DATABASE htdb_staging;  -- staging
```

Tables (`schedule_tokens`, `booked_slots`, `jobroles`) are created automatically on first run.

### Run development server

```bash
npm run dev
```

Runs on **http://localhost:5010** with Nodemon auto-reload.

### Run production server

```bash
npm start
```

---

## NPM Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `nodemon src/server.js` | Start dev server with auto-reload |
| `start` | `node src/server.js` | Start production server |

---

## Logging

Logs are written to both the console (pretty-printed in dev) and a rolling file in `src/logs/`. The logger uses Pino for structured JSON output. Health check (`/health`) and dashboard (`/dashboard`) requests are excluded from the request log to reduce noise.

Log levels: `info` for normal requests, `warn` for upstream errors (e.g. Frappe 4xx), `error` for exceptions.

---

## Environments Quick Reference

Four named deployment targets are supported. Only one block per section should be uncommented in `.env` at a time.

| Variable | Development | Frappe Staging | Frappe Prod | Vtiger Staging | Vtiger Prod |
|---|---|---|---|---|---|
| `PORT` | `5010` | `5010` | `5005` | `5010` | `5005` |
| `CORS_ORIGINS` | `localhost:3000,3010` | `staging.hephzibahtech.in` | `hephzibahtech.in` | `staging.hephzibahtech.in` | `hephzibahtech.in` |
| `BASE_PATH` | *(empty)* | `/frappe_backend_staging` | `/frappe_backend` | `/vtiger_backend_staging` | `/vtiger_backend` |
| `DATABASE_URL` | `…/htdb` | `…/htdb_staging` | `…/vtiger_backend` | `…/htdb_staging` | `…/vtiger_backend` |
| `FRAPPE_URL` | `http://127.0.0.1:8000` | `http://34.172.62.72:8000` | `http://34.172.62.72:8000` | `http://34.172.62.72:8000` | `http://34.172.62.72:8000` |

### Switching environments

1. Open `.env`.
2. Comment out the currently active lines.
3. Uncomment the block labelled with your target (e.g. `# frappe-staging`).
4. Restart the server.
