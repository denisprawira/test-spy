# 6. Add and edit content

Add content in the Strapi admin panel (locally: http://localhost:1337/admin), or let Claude Code do it.

To load the website's current content you don't need this page: `pnpm seed` does it ([4. Fill Strapi with content](04-seed-content.md)). This page is for content you add yourself.

## The order

Some content links to other content, and a link can only point at something that already exists. So create content in this order:

| # | Content | Needs first | Required before you can publish |
|---|---|---|---|
| 0 | Photos (Media Library) | Nothing | Nothing. Upload them early |
| 1 | Colours | Nothing | `name`, `hex` |
| 2 | Collections | Photos | `name`, `slug`, `tagline`, `story`, `heroImage` |
| 3 | Shop categories | Photos | `name`, `slug`, `tagline`, `image`, at least 1 audience |
| 4 | Products | Colours, collections, photos | `name`, `slug`, `audience`, `category`, `type`, `fabric`, at least 1 colour, at least 1 collection, `mainImage` |
| 5 | Lookbooks | Products, collections, photos | `title`, `slug`, `coverImage`, at least 1 spread |
| 6 | Site settings | Lookbooks | `stockistUrl` |
| 7 | Home page | Shop categories, products, collections, lookbooks | At least 1 shop-by category (pick 3), exactly 2 accessory tiles |
| 8 | About page | Collections, shop categories | Nothing |

Steps 1 to 3 don't depend on each other, so do them in any order.

## Drafts and publishing

- **Save drafts in any order.** Strapi checks required fields only when you publish.
- **Publish in the order above.** The website reads only published content, so a link to something unpublished shows as missing.
- **Colours have no drafts.** Saving one makes it live.
- **The website shows a published change** within about a minute. Locally, reload the page twice.

## When everything exists

1. **Products → Styled with:** pick up to 3 other products.
2. **Collections and shop categories → `position`:** set the order. Lowest comes first.
3. **Site settings → Current lookbook:** change it when you publish a new lookbook.

## Rules to remember

Strapi checks these for you:

- Every photo needs alt text. Its `focus` (center, top, bottom, left or right) says which part stays in view when the photo is cropped.
- Colour hex codes are lowercase, like `#1a2b3c`.
- Maximum lengths: collection tagline 60 characters, product category 24, product description 240.

Strapi does **not** check these, so check them yourself before publishing:

- Home page: exactly 3 shop-by categories, up to 6 new arrivals, up to 5 men's picks, exactly 2 products in the featured edit, exactly 2 women's products in the women's edit.
- Pickers aren't filtered by audience: pick men's products for men's picks, women's for the women's edit and accessories for the accessory tiles.
- Products: up to 3 "styled with" items, and not the product itself.
- Lookbook looks: at least 1 product or collection each.
- About page rows: link a collection **or** a shop category, not both.
- Colour names are unique only by exact case: "Black" and "black" can both exist.

Every field is listed in [8. Strapi schema](08-strapi-schema.md).

## With Claude Code

Claude Code can create, edit and publish content through Strapi's MCP server.

**Connect it once:**

1. In the admin panel: **Settings → Admin tokens**, create a token, and copy it. It's shown only once.
2. In the token, tick what Claude may use: each content type, and **Upload** under **Plugins** for photos.
3. In the repo root:

   ```sh
   claude mcp add --transport http strapi http://localhost:1337/mcp --header "Authorization: Bearer <your admin token>"
   claude mcp get strapi    # should say ✔ Connected
   ```

4. Start a new Claude Code conversation and type `/mcp` to check that `strapi` is listed.

**Then ask in the same order as above**, for example:

1. "Create colours Black #111111, Sand #d8c8a8 and Olive #556b2f in Strapi."
2. "Create a draft collection Autumn 26 with tagline … and story …"
3. "Create draft products from this list, linked to Autumn 26 and their colours: …"
4. "Publish the Autumn 26 collection, then its products."

**Good to know:**

- **Upload photos in the admin panel first.** Claude can't upload files.
- **Use an admin token, not an API token.** An API token gets "Authentication required".
- **New content types aren't added to existing tokens.** Tick them on the token, then start a new conversation.
- **Claude changes content, not the schema.** New content types and fields are code: see [8. Strapi schema](08-strapi-schema.md#changing-the-schema).
- **Ignore the second MCP server** at `/api/mcp/streamable`. It comes from a community plugin, has no login and only runs in development.

| Problem | Fix |
|---|---|
| `/mcp` says "Authentication required" | The token is missing or wrong, or it's an API token. Use an admin token |
| `strapi` isn't listed in `/mcp` | It was added after the conversation started, or in another folder. Run `claude mcp get strapi` in the repo root, then start a new conversation |
| A content type has no tools | Tick it on the admin token, then start a new conversation |
| The browser shows "Method not allowed" at `/mcp` | That's normal. Only MCP clients can use it |
