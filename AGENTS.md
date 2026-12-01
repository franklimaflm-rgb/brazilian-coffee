# Agent rules

- `vite.config.ts` injects public backend URL/publishable-key fallbacks via `define` — the published build may run without `.env` (it was untracked by an external commit), and a missing URL crashes the whole site.
- Opening hours, delivery fee and minimum order live in the single-row `store_settings` table (edited in admin "Configurações"); `create_guest_order` enforces them server-side and `src/lib/storeSettings.ts` mirrors the rules for the UI — never hardcode these values in pages.
- The only backend is Lovable Cloud ref `jzqymlazswolzsoffpgi`; never repoint `.env`/`supabase/config.toml` to other project refs (e.g. `qxzfzhuuqbuwvpmuobuo`, `ymsqqetstluhxmrkugvg`) — live users, orders and admin roles live there.

- Multi-store routes live at `/para-cafes`, `/criar-loja`, `/painel` and `/loja/:slug`; keep `/` and legacy routes for the original store so existing links remain valid.
- Scope all legacy catalog, referral and admin reads to DEFAULT_STORE_ID; use store_members and is_store_owner for tenant access and never grant new cafe owners the global admin role.
- New stores keep their settings in stores; create_store_guest_order enforces per-store prices, hours, minimums and referral rewards atomically, while legacy store_settings remains authoritative for the original shop.
- Store images use the private store-assets bucket with owner-scoped upload policies and signed public-display links because public buckets are blocked.
- Contact submissions are saved in contact_submissions and shown to global admins in the Platform tab; no email notification is wired without a verified sender domain.
