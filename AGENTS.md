<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the installable-app support manifest-only (`public/manifest.webmanifest`, icons under `public/icons/`, head tags in `src/routes/__root.tsx`) with no service worker, because offline caching would serve stale HTML and break the Lovable preview.
- Account type (vendor/customer/admin) lives in `public.user_roles`, read via `src/lib/use-role.ts`; only vendor/customer may be self-selected, admin is assigned separately, and `src/lib/dashboard-access.ts` plus database policies enforce each role's pages and data because roles must never be stored on profiles or trusted from the client alone.
- Theme is a `.dark` class on `<html>` set by an inline script in `__root.tsx` before paint and toggled from app-context, to avoid a light flash on load.
- `/demo/$role` is a sample-only sandbox with in-memory data, never an auth session or a source of real roles; keep its actions disconnected from Cloud to prevent public demo access from granting real privileges.
