# Persisted budget planner items table

Status: accepted

The original blueprint specified nine tables across three domains and left the interactive Wedding Budget Planner add-on without database persistence. We decided to add a tenth table (`budget_items` scoped to each user via RLS) instead of storing entries only in browser `localStorage` or external spreadsheets. We chose server-side persistence so couples can edit and sync budget rows seamlessly across mobile and desktop while retaining CSV export and optional external `delivery_url` links.
