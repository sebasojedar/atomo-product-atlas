<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Catalog app
- Notion calls live in notion.server.ts, exposed only by validated server functions; keep connector credentials server-only to protect the workspace.
- Only the explicitly approved Notion database and its data source may be queried or receive new pages; never accept destination IDs from clients.
- Map Notion properties in notion-mapping.ts and derive options from its schema; never fall back to localStorage or demo rows.
- Catalog Query owns loading/refetch/mutation invalidation; similarity is checked locally and against fresh Notion rows before creation.
- Filters and search text live in the URL search params of `/`.

- Protected catalog routes live under _authenticated; every Notion server function verifies the account and confirmed email against the server-owned allowlist before any provider call.
- Lovable Cloud handles individual accounts only; product rows remain in Notion. Clear Query state before signing out so private catalog data cannot survive logout.
