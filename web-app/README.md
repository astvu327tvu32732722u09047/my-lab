# AssetLab AI — React + Vite Web Application

A responsive React + TypeScript + Vite web application mirroring the **AssetLab AI** (`assert lab`) Android application and sharing the same **Django REST Framework** backend and **MySQL** (`asset_lab`) database.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM, Axios, Lucide React
- **Backend (Existing, Unmodified):** Django 6.0 + Django REST Framework (`assetlab`)
- **Database (Existing, Unmodified):** MySQL (`asset_lab` on `localhost:3306`)

---

## System Architecture

```text
Android App (Java / Retrofit)  ──┐
                                 ├──▶  Django REST APIs (/api/*)  ──▶  MySQL (asset_lab)
React + Vite Web App (web-app) ──┘
```

---

## Folder Structure

```text
web-app/
├── .env / .env.example          # Backend base URL configuration
├── vite.config.ts               # Vite + Tailwind v4 + /api dev proxy
├── src/
│   ├── components/ui/           # Reusable UI primitives (Button, Card, Input, Badge, Modal, Skeleton, EmptyState)
│   ├── hooks/                   # Custom hooks (useDebounce)
│   ├── layouts/                 # AuthLayout & responsive AppLayout (User/Admin sidebar + mobile drawer)
│   ├── pages/
│   │   ├── auth/                # RoleSelectPage, UserLoginPage, UserSignupPage, AdminLoginPage, ForgotPasswordPage
│   │   ├── user/                # UserDashboardPage, AssetsPage, AddAssetPage, AiAnalyticsPage, AnalysisResultsPage, AiAssignmentPage, PortfolioPage, LabReportPage, SettingsPage, SubscriptionPage
│   │   └── admin/               # AdminDashboardPage, UserManagementPage, AddNewUserPage, SystemReportsPage, SystemSettingsPage
│   ├── routes/                  # ProtectedRoute (role-based route guard)
│   ├── services/                # apiClient, authService, userService, reportService, aiService
│   ├── store/                   # AuthContext, ToastContext, AssetContext
│   └── types/                   # TypeScript interfaces matching Django API contracts
```

---

## Android to Web Feature Comparison

| Android Screen | Web Route | Backend Integration |
| :--- | :--- | :--- |
| `MainActivity` | `/` | Role selection (User vs. Admin) |
| `UserLoginActivity` | `/login` | Live `POST /api/login/` |
| `UserSignupActivity` | `/signup` | Live `POST /api/register/` |
| `AdminLoginActivity` | `/admin/login` | Live `POST /api/login/` |
| `ForgotPasswordActivity` | `/forgot-password` | UI flow (no backend endpoint) |
| `DashboardActivity` | `/dashboard` | KPI overview + quick actions |
| `AssetsActivity` | `/assets` | Search (debounced), class & risk filters |
| `AddAssetActivity` | `/assets/new` | Client-side asset creation (persisted in `localStorage`) |
| `AiAnalyticsActivity` | `/ai-analytics` | Live `POST /api/analyze/` (multipart image upload) |
| `AnalysisResultsActivity` | `/ai-analytics/results` | Damage score, status badge, details |
| `AiAssignmentActivity` | `/ai-assign` | Assign asset to Temporary / Permanent AI monitoring |
| `PortfolioActivity` | `/portfolio` | Tabs: Asset Allocation, Performance, Top Holdings |
| `LabReportActivity` | `/lab-report` | Inspection report + CSV export |
| `SettingsActivity` | `/settings` | User profile & notification preferences |
| `SubscriptionActivity` | `/subscription` | Standard vs. Premium plan view |
| `AdminDashboardActivity` | `/admin/dashboard` | Live metrics from `/api/system-reports/` & `/api/users/` |
| `UserManagementActivity` | `/admin/users` | Live `GET /api/users/` + debounced search |
| `AddNewUserActivity` | `/admin/users/new` | Live `POST /api/register/` |
| `SystemReportsActivity` | `/admin/reports` | Live `GET /api/system-reports/` (Bar + Donut charts) |
| `SystemSettingsActivity` | `/admin/settings` | Platform configuration UI |

---

## API Integration

All API calls target the existing Django REST endpoints:
- `POST /api/login/` — Authenticates user/admin against `api.User`
- `POST /api/register/` — Creates a new `api.User` (`email`, `password`, `full_name`, `age`, `is_active`)
- `GET /api/users/` — Returns all registered users ordered by `-id`
- `GET /api/system-reports/` — Returns user status percentages, counts, and 6-month growth
- `POST /api/analyze/` — Accepts `multipart/form-data` (`image`) and returns `{ status, damage_score, damage_status, analysis_details }`

---

## Environment Variable Configuration

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

During local development (`npm run dev`), `vite.config.ts` proxies `/api` and `/media` to `http://127.0.0.1:8000`.

---

## Installation & Execution

1. Start the Django backend:
   ```bash
   cd ../assetlab
   python manage.py runserver 0.0.0.0:8000
   ```
2. Install dependencies & run the web app:
   ```bash
   cd ../web-app
   npm install
   npm run dev
   ```
3. Production build:
   ```bash
   npm run build
   ```

---

## Known Limitations

- **Asset & AI Assignment persistence:** The existing Django backend does not expose CRUD endpoints for assets, portfolio holdings, or AI assignments, so those screens persist state client-side in `localStorage` just as the Android app handles them locally.
- **Forgot Password:** No password-reset endpoint exists in `backend/api/urls.py`, so `/forgot-password` provides UI feedback only.
- **Admin Login:** Mirrors Android's `AdminLoginActivity` by calling `POST /api/login/` and routing to the Admin Console.
