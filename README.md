# CityResolve

**Your City. Your Voice. Real Change.**

> A smart civic issue reporting and resolution platform connecting citizens with local authorities.

*Notice: CityResolve is an independent civic-tech prototype built for academic/demonstration purposes and is not an official government portal.*

---

## Problem Statement

Municipal infrastructure issues—such as potholes, uncollected garbage, non-functional streetlights, water supply leaks, and blocked storm drains—often remain unresolved due to fragmented communication channels, lack of location precision, and poor transparency in tracking resolution progress.

## Proposed Solution

**CityResolve** provides a unified, multilingual civic issue reporting and tracking platform:
- Citizens submit geo-tagged complaints with category, priority, and optional photographic evidence, receiving a unique human-readable Reference ID (e.g. `CR-PTN-XXXX`).
- Interactive maps (defaulting to Patna, Bihar for demonstration) allow exact location pinpointing via click, drag, search, or GPS.
- Verified local authorities monitor KPI trends, category breakdowns, and priority queues to update issue status (`Open` -> `In Progress` -> `Resolved` -> `Closed`) with a transparent status timeline.
- Administrators verify authority credentials before granting status-management privileges.

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Internationalization:** `next-intl` (English, Hindi, Marathi)
- **Maps & Geocoding:** Leaflet, `react-leaflet`, OpenStreetMap / Nominatim
- **Charts & UI:** Recharts, Lucide React, Framer Motion
- **Backend & Database:** Next.js API Routes, MongoDB with Mongoose
- **Authentication:** JWT (`jsonwebtoken`) stored in HTTP-only cookies, `bcryptjs` / `bcrypt`
- **Media Storage:** Cloudinary / UploadThing (optional)
- **Deployment:** Vercel

## Key Features

- **Unique Reference IDs:** Automatic tracking ID generation for every submitted issue.
- **Priority & Category Tagging:** Indian civic categories (`Road & Potholes`, `Garbage & Sanitation`, `Streetlights`, `Water Supply`, `Drainage & Sewage`, `Road Maintenance`) and 4-tier priority (`Low`, `Medium`, `High`, `Urgent`).
- **Complaint Progress Timeline:** Visual history of status updates with timestamps and authority notes.
- **Multi-Criteria Filtering:** Filter issues by Reference ID/location search, category, priority, status, and GPS distance radius.
- **Role-Based Access Control:** Separate workflows for Citizens, Verified Authorities, and Admins, backed by JWT authentication on protected APIs.
- **Patna Demonstration Mode:** Automatic, clearly labeled sample civic records (`Demo Sample`) when the database is empty.

## Architecture Overview

```
CityResolve (Next.js App Router)
├── app/[locale]/                  # Localized pages (en, hi, mr)
│   ├── components/                # Header, Hero, Map, LocationPicker, Sidebar, Footer
│   ├── report-issue/              # Citizen complaint submission form
│   ├── viewAll-issues/            # Public issue explorer, filters, timeline modal, authority actions
│   ├── my-issues/                 # Citizen personal issue tracker
│   ├── authority/dashboard/       # KPI analytics, charts, attention queue, report export
│   └── admin/dashboard/           # Authority verification console
├── app/api/                       # REST API handlers (auth, issues, authorities, geocode, upload)
├── lib/                           # DB connection, JWT/RBAC helpers, media upload, Patna demo seed
├── models/                        # Mongoose schemas (User, Issue)
└── messages/                      # i18n translation bundles (en, hi, mr)
```

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** (`.env.local`)
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_secure_random_jwt_secret
   NEXT_PUBLIC_BASE_URL=http://localhost:3000

   # Optional media upload (Cloudinary or UploadThing)
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   # OR
   UPLOADTHING_TOKEN=your_uploadthing_token

   # Optional password-reset email
   EMAIL=your_email@gmail.com
   PASSWORD=your_app_password
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## Customizations & Contributions

- Complete rebranding from FixMyArea to **CityResolve** with a custom SVG skyline-pin-checkmark logo, favicon, and deep-navy/emerald-teal design system.
- Redesigned landing page, navigation bar, footer, auth screens, reporting workflow, and issue cards.
- Added unique complaint Reference IDs (`CR-PTN-XXXX`), civic issue categories, priority levels, and interactive complaint progress timelines.
- Hardened backend API authorization (JWT verification on `/api/authorities`, `/api/authority/[id]/verify`, `/api/issue` `PATCH`, and profile/password routes).
- Unified issue status values (`in-progress`) across models, dashboard analytics, and UI.
- Added Patna, Bihar default map coordinates, preset locations, and clearly labeled demonstration data (`isDemo: true`).
- Added dual Cloudinary/UploadThing media upload support and graceful handling when optional email/storage env vars are omitted.

## Deployed URL

- **Production URL:** [https://cityresolve-eta.vercel.app](https://cityresolve-eta.vercel.app)
- **GitHub Repository:** [https://github.com/nitinkr21nv/CityResolve](https://github.com/nitinkr21nv/CityResolve)

## Original Open-Source Attribution

CityResolve is customized from the open-source **FixMyArea** project ([https://github.com/CwPranay/FixMyArea](https://github.com/CwPranay/FixMyArea)), licensed under the MIT License. See `LICENSE` for original copyright details.
