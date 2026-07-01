# Hikaflow Frontend

<div align="center">

![Hikaflow dashboard](docs/assets/hikaflow-dashboard.png)

**React product interface for an AI-powered engineering workflow platform.**

![React](https://img.shields.io/badge/React-18-06b6d4?style=for-the-badge&logo=react&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-State-111827?style=for-the-badge)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635bff?style=for-the-badge&logo=stripe&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-Analytics-f97316?style=for-the-badge)
![Tailwind](https://img.shields.io/badge/Tailwind-Product%20UI-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)

</div>

## Overview

Hikaflow Frontend is the user-facing dashboard for an AI-assisted engineering workflow platform. It turns repository intelligence, PR tracking, reports, organizations, collaborators, documentation, billing, and assistant-style interactions into a coherent product experience.

The app is built with React, React Router, Zustand stores, service-layer API clients, Stripe payment UI, Recharts visualizations, markdown rendering, and a dashboard layout designed for engineering teams.

## Product Screenshots

| Analytics Dashboard | Project Assistant |
| --- | --- |
| ![Hikaflow analytics dashboard](docs/assets/hikaflow-dashboard.png) | ![Hikaflow assistant](docs/assets/hikaflow-assistant.png) |

## Main Product Flows

```mermaid
flowchart TB
    Auth[Login, Signup, Verify Account] --> Connect[Connect Git Repository]
    Connect --> Dashboard[Dashboard]
    Dashboard --> Repository[Repository Detail]
    Repository --> Issues[Issue and Code Intelligence]
    Repository --> Report[PR / Code Analysis Report]
    Repository --> Assistant[Project Assistant]
    Dashboard --> Teams[Team Activity and Collaborators]
    Dashboard --> Settings[Team Settings]
    Dashboard --> Pricing[Pricing and Payment]
    Dashboard --> Profile[Profile and Account]
```

## Key Routes

| Route | Component | Purpose |
| --- | --- | --- |
| `/auth/login` | `Login` | User authentication. |
| `/auth/signup` | `Register` | Account creation. |
| `/auth/verifyAccount` | `VerifyAccount` | Email or code verification. |
| `/connect/gitRepository` | `GitConnect` | Git provider/repository onboarding. |
| `/` | `Dashboard` | Main analytics and platform overview. |
| `/repository/:id/:orgId` | `Repository` | Repository detail, scans, documentation, assistant entry points. |
| `/repository/:id/issues` | `Issues` | Issue/code intelligence view. |
| `/repository/report/:prId` | `CodeAnalysisStats` | PR/report analytics. |
| `/settings` | `TeamSettings` | Team and organization settings. |
| `/collaborator/:id` | `CollaboratorProfile` | Contributor-level view. |
| `/team-activity/:teamId` | `TeamActivityDetail` | Team activity drilldown. |
| `/pricing` / `/payment` | `PricingPage`, `PaymentPage` | Subscription and payment flow. |

## Architecture

```mermaid
flowchart LR
    UI[React Pages and Components] --> Router[React Router]
    UI --> Stores[Zustand Stores]
    UI --> Services[API Service Layer]
    UI --> Charts[Recharts Analytics]
    UI --> Markdown[React Markdown + Rehype Raw]
    UI --> Payments[Stripe Elements]

    Stores --> Auth[Auth/User/Organization State]
    Stores --> Repo[Repository, PR, Commit, Report State]
    Stores --> UX[Modal, Theme, Pricing, Documentation State]

    Services --> API[Hikaflow Backend API]
    API --> Git[Git Provider Data]
    API --> AI[Repository Intelligence and Assistant]
    API --> Billing[Billing and Plans]
```

## Implementation Highlights

| Area | Implementation |
| --- | --- |
| Routing | `src/routes/routes.js` defines auth, onboarding, dashboard, repository, report, collaborator, team, pricing, and payment routes. |
| API access | `src/service/` contains domain-specific clients for auth, account, repository, PRs, reports, documentation, feedback, comments, collaborators, teams, organizations, and billing plans. |
| State | `src/store/` uses Zustand-style stores for auth, user, repository, pull requests, comments, commits, organization insights, pricing, documentation, gamification, and modals. |
| Dashboard UX | `src/pages/Dashboard`, `src/components/Table`, `src/components/TeamActivity`, and Recharts support analytics-heavy screens. |
| Repository UX | `src/pages/Repository`, `src/components/RepositorySettings`, `src/components/Issues`, and file explorer hooks support repository-level workflows. |
| Billing | Stripe React SDK and pricing/payment pages support subscription flow. |
| Content | `react-markdown` and `rehype-raw` support rendered documentation and assistant-style responses. |

## Technology Stack

- **Frontend:** React 18, Create React App, React Router 7.
- **State:** Zustand stores, local storage helpers.
- **Data fetching:** Axios service modules.
- **Charts:** Recharts for dashboard and report visualization.
- **Payments:** Stripe React SDK and Stripe.js.
- **UI:** Tailwind CSS, Headless UI, Lucide icons, Framer Motion, React Select, React Modal, React Toastify.
- **Content:** React Markdown and raw HTML rehype support.
- **Utilities:** Date-fns, Moment, OTP input, table primitives from TanStack React Table.

## Repository Structure

```text
hikaflow-fe/
  src/
    pages/
      Auth/                   # Auth shell
      Dashboard/              # Main overview
      Repository/             # Repository detail and intelligence
      Report/                 # Code/PR analysis reports
      PricingPage.js          # Plan selection
      PaymentPage.js          # Stripe payment flow
    components/
      Issues/                 # Issue/code intelligence UI
      RepositorySettings/     # Repository configuration
      TeamActivity/           # Team analytics tables
      Sidebar/                # Dashboard navigation
      Table/                  # Shared table components
    service/                  # API clients by domain
    store/                    # Zustand stores by domain
    routes/routes.js          # Route map
    hooks/useFileExplorer.js  # Repository file exploration helper
```

## Environment

Create `.env` with the backend URL and any public client configuration used by the app:

```bash
REACT_APP_API_URL=http://localhost:3000
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_replace_me
```

Use the actual variable names expected by your deployment if they differ from the examples above.

## Run Locally

```bash
npm install
npm start
```

Open:

```text
http://localhost:3000
```

Build:

```bash
npm run build
```

Tests:

```bash
npm test
```

## UX and Scaling Plan

- Add route guards back around authenticated dashboard and organization pages.
- Add loading, empty, and error states consistently across repository/report screens.
- Add screenshot-driven onboarding for repository connection and first scan.
- Add E2E tests for auth, connect repository, report view, pricing/payment, and assistant query flow.
- Split dashboard/report bundles with lazy-loaded routes.
- Add feature flags for beta AI workflows and organization-level experiments.
- Add design-system documentation for cards, tables, modals, and chart components.

## Skills Demonstrated

- Complex SaaS dashboard development.
- Domain-oriented frontend service layer.
- Product state management with many independent stores.
- Analytics/reporting UI.
- Stripe subscription UI integration.
- Repository intelligence and assistant product flows.
- Responsive dashboard navigation and user onboarding.
