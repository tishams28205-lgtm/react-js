# GitHub Universe Explorer

A polished React app that demonstrates real-world GitHub API integration — built to stand out on a resume.

## What it does

- **Home** — Search GitHub users or repositories with a debounced live search. Shows real trending repos (50k+ stars) pulled from GitHub's API.
- **User Profile** (`/user/:username`) — Full profile: avatar, bio, stats, language distribution donut chart, top repos sorted by stars.
- **Repo Detail** (`/repo/:owner/:repo`) — Stars/forks/issues/watchers, language breakdown bar chart, top contributors, README preview.

## Tech stack

| Layer | Library |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 6 |
| Routing | Wouter |
| Data fetching | TanStack React Query v5 |
| Charts | Recharts |
| Animations | Framer Motion |
| Styling | Tailwind CSS v4 |
| UI components | Radix UI (shadcn) |
| Icons | Lucide React |

## Getting started

```bash
# 1. Install dependencies
npm install
# or
yarn install
# or
pnpm install

# 2. Start the dev server
npm run dev

# 3. Open your browser at http://localhost:5173
```

## Building for production

```bash
npm run build
npm run preview   # preview the production build locally
```

## Key files

```
src/
├── lib/
│   └── github.ts          # All GitHub API hooks (React Query)
├── pages/
│   ├── home.tsx            # Search + trending repos
│   ├── user-profile.tsx    # User detail with language chart
│   └── repo-detail.tsx     # Repo detail with charts + README
├── components/
│   └── layout/Shell.tsx    # Navbar + footer wrapper
├── App.tsx                 # Router setup
└── index.css               # Deep-space dark theme (Tailwind CSS vars)
```

## Notes

- Uses the **unauthenticated** GitHub API — free, no key needed
- Rate limit: **60 requests/hour** per IP. The app handles this gracefully with a user-facing message
- To raise the limit to 5,000/hour, add a `VITE_GITHUB_TOKEN=your_token` to a `.env` file and update `src/lib/github.ts` to include `Authorization: Bearer ${import.meta.env.VITE_GITHUB_TOKEN}` in request headers
