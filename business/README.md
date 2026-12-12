# One Indang Business

Web page for restaurants: take orders, mark them out for delivery or delivered, cancel with a reason, manage the menu, open or close the restaurant. Plain HTML, no build step.

- `index.html`: the whole app.
- `config.js`: your Supabase URL and anon key (public values).

Deploy: `npx wrangler pages deploy OneIndang-Business --project-name oneindang-business`.
Restaurant access is granted by an LGU admin with `select public.add_restaurant_staff('owner@email.ph', '<restaurant id>');` (see `../docs/DEPLOYMENT.md`).
