# Architecture

A Nuxt application for browsing and managing cases and solutions, with Vue components and pages on the client, shared schemas and utilities, and Nitro API routes backed by PostgreSQL, Drizzle, and server-side services for authentication, files, and email. Root configuration wires the framework, database tooling, linting, and monitoring.

## Modules

| module | summary | AI |
| --- | --- | --- |
| `(root)` | Configures Nuxt, Drizzle migrations, ESLint, runtime settings, and Sentry. | — |
| `app` | Provides the root Vue application shell for navigation, routed content, and the footer. | — |
| `app/components` | Implements reusable UI, forms, browsing and detail views, file handling, and authentication modals. | — |
| `app/composables` | Manages modal overlays and route-query-triggered toast notifications. | — |
| `app/layouts` | Wraps page content in the default full-height layout. | — |
| `app/middleware` | Checks authentication and email verification before protected route navigation. | — |
| `app/pages` | Defines routes for case and solution workflows, accounts, profiles, and informational pages. | — |
| `app/stores` | Caches cases, solutions, and version metadata in Pinia stores. | — |
| `app/utils` | Normalizes API and validation errors into readable messages. | — |
| `server/api` | Exposes authentication, user, case, solution, and file-serving API routes. | — |
| `server/db` | Defines the PostgreSQL schema and provides database seeding. | — |
| `server/utils` | Provides database resource operations and services for sessions, tokens, files, email, and serialization. | — |
| `shared/schemas` | Defines shared Zod validation schemas and field constraints for cases, solutions, and email changes. | — |
| `shared/types` | Declares shared resource, API error, and authentication types. | — |
| `shared/utils` | Provides shared domain constants, formatting helpers, and validation utilities. | — |

## Module dependencies

```mermaid
graph LR
  m0["(root)"] --> m1["app"]
  m0["(root)"] --> m10["server/db"]
  m1["app"] --> m2["app/components"]
  m1["app"] --> m4["app/layouts"]
  m1["app"] --> m6["app/pages"]
  m6["app/pages"] --> m2["app/components"]
  m6["app/pages"] --> m7["app/stores"]
  m6["app/pages"] --> m5["app/middleware"]
  m2["app/components"] --> m12["shared/schemas"]
  m2["app/components"] --> m13["shared/types"]
  m2["app/components"] --> m14["shared/utils"]
  m3["app/composables"] --> m2["app/components"]
  m7["app/stores"] --> m9["server/api"]
  m7["app/stores"] --> m13["shared/types"]
  m8["app/utils"] --> m13["shared/types"]
  m5["app/middleware"] --> m11["server/utils"]
  m9["server/api"] --> m10["server/db"]
  m9["server/api"] --> m11["server/utils"]
  m9["server/api"] --> m12["shared/schemas"]
  m9["server/api"] --> m13["shared/types"]
  m11["server/utils"] --> m10["server/db"]
  m11["server/utils"] --> m13["shared/types"]
```

_`[AI]` marks modules with AI/LLM touchpoints (prompt files, model API calls, agent logic)._
