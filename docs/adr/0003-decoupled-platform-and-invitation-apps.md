# Decoupled Core Platform and Invitation Engine apps

Status: accepted

Serving dozens of custom-coded wedding templates alongside commerce, checkout, and dashboards inside a single Next.js bundle bloats the transactional app and ties guest-facing traffic spikes to dashboard deployments. We decided to split the system into two separate Next.js apps inside a Turborepo monorepo deployed on Vercel with Cloudflare DNS: the Core Platform (`apps/platform` on the apex domain) and the Invitation Engine (`apps/invitations` on wildcard `*.domain`). We chose this over a single Next.js monolith to isolate heavy template code/animations from checkout performance and scale public guest reads independently, accepting cross-origin iframe and preview token coordination between the two origins.
