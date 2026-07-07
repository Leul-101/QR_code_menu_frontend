# Addis Digital Café — Frontend (MenuOS)

React + Vite frontend for a QR-based digital café menu and staff
management platform, built for the Addis Ababa café market. Two apps in
one codebase: a public customer-facing menu (browse categories, view
items, leave ratings/comments and general feedback) and an authenticated
staff portal (manage menu items and categories, review customer feedback,
view basic statistics).

## Stack

- React 19 + Vite, React Router v7
- Tailwind CSS v4, custom `@theme` design tokens in `src/index.css`
- Axios for the real API client (`src/services/api.js`)
- No state management library — auth is a `Context`
  (`src/context/AuthContext.jsx`), everything else is local component
  state plus a small shared mock data store (see below)

## Getting started

```
npm install
npm run dev      # start the dev server
npm run build    # production build to dist/
npm run lint     # oxlint
npm run preview  # preview a production build locally
```

## Environment variables (`.env`)

```
VITE_USE_MOCK=true
VITE_API_URL=http://localhost:5000/api
```

- `VITE_USE_MOCK=true` — every service function (`menuService.js`,
  `staffService.js`, `authService.js`) short-circuits to mock data
  instead of calling the API. This is the default for frontend
  development before the backend exists.
- `VITE_USE_MOCK=false` — services call `VITE_API_URL` via
  `src/services/api.js`. The real endpoint shapes are documented as
  comments next to each service function; none of them have been
  verified against a real backend yet, since one doesn't exist yet.

### Mock login

With `VITE_USE_MOCK=true`, the staff login accepts:

| Username (email)   | Password  | Role  |
| ------------------- | --------- | ----- |
| `keber@addis.cafe`  | `addis123`| admin |
| `leul@addis.cafe`   | `addis123`| staff |

### How mock data persistence works (and its one real limitation)

Mock reads/writes for menu items and categories go through
`src/mock/mockStore.js` — a single in-memory clone of
`src/mock/menu.json`, shared by both `menuService.js` (customer reads)
and `staffService.js` (staff reads + writes). This means:

- Adding/editing/deleting an item or category in the staff portal
  actually persists for the rest of the session, and customer-facing
  pages see the change (e.g. a new item with "Visible on Home" turned on
  really does show up on the Home page).
- It **resets on a full page refresh.** There's no `localStorage` or
  real backend behind it — it's mock data standing in for an API that
  doesn't exist yet, not a substitute for real persistence. Don't be
  surprised when a refresh brings back the original seed data.

Comments and general feedback (`mock/menu.json`'s `comments[]` and
`feedback[]`) are **not** wired into `mockStore.js` — deleting a comment
in the Ratings & Comments page only updates that page's local state, not
the underlying mock array. Out of scope for now since nothing depends on
it persisting across navigation the way items/categories did.

## Project structure

```
src/
  components/
    common/     shared across customer + staff (ErrorMessage, Skeleton,
                ConfirmDialog, ItemImage, ThankYouModal, ...)
    customer/   customer-app-only components
    staff/      staff-portal-only components
  pages/
    customer/   Home, Category, Item Detail
    staff/      Login, Dashboard, Menu Management, Add/Edit Item,
                Add Category, Ratings & Comments, Statistics
  services/     menuService.js (public), staffService.js (authenticated
                staff), authService.js — each has a USE_MOCK branch and
                a real-API branch
  mock/         menu.json (seed data) + mockStore.js (mutable in-memory
                store — see above)
  context/      AuthContext.jsx
  hooks/        useAuth.js, useApi.js (loading/data/error wrapper used
                by every data-fetching page)
  router/       routes.jsx — all routes in one place
  constants/    categoryIcons.js
  utils/        formatPrice.js, formatTimeAgo.js
```

## Conventions worth knowing before editing

- **Currency is ETB (Ethiopian Birr) everywhere**, via
  `utils/formatPrice.js`. Don't hardcode `$` or format prices inline —
  the Stitch mockups this app was built from disagree with each other on
  currency formatting in three different ways, and the shared util is
  what keeps that from leaking back into the codebase.
- **File-header comments explain *why*, not just what** — especially
  where a mockup export was ambiguous, self-contradictory, or clearly
  Stitch placeholder content (e.g. a category dropdown listing
  "Coffee/Breakfast/Lunch/Dinner" when this app's real categories are
  Cake/Coffee/Food/Drinks/Others). When two exports of the "same" screen
  disagree, that's flagged in a comment rather than silently picking one.
  Keep that habit — it's the difference between a decision and a guess
  six months from now.
- **`useApi.js`** is the standard data-fetching pattern for every page:
  `{ data, isLoading, error, refetch }`. Loading states use `Skeleton`
  shapes matching the real layout, not a generic spinner — the mockups
  never show a full-page spinner, only content-shaped shimmer.
- Mock mode is meant to be thrown away once the real backend exists —
  don't build more permanence into it (e.g. localStorage) than the
  in-memory store above already has.
