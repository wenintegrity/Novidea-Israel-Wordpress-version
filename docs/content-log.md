# Content change log (Cloudways site)

Changes Claude makes to the site's content through the WordPress REST API (user `LLM_Assistant`). Every change is approved by the owner first. WordPress keeps a revision of each page change.

| Date | Approved by | What | Result |
|---|---|---|---|
| 22/12/2026 | Owner (Eytan Riahi), "go ahead upload the image" | Home (page 6): hero picture replaced, media 42 (woman in an office) → media 175 `home-hero-dashboard.webp` (product dashboard with three feature cards; alt "לוח הבקרה של נובידאה לניהול פוליסות, עם תיוק פוליסות וסנכרון להר הביטוח, עוזר AI מובנה NOVI וקליטת פרודוקציה אלמנטרי ופרט"). Rest of the page unchanged. Open: garbled Hebrew labels inside the image and unsourced +23%/+28% | Done, picture live |
| 22/12/2026 | Owner (Eytan Riahi), "deactivate and remove those 3 plugins" | Plugins deactivated and deleted: Novidea Import (one-time) 1.0.0 (import done), Jetpack 16.4 (no owner; could add scripts before consent), Novidea Agent Guide 2.0.0 (inactive leftover of the removed animated character, not in git). Remaining: Novidea Blocks, Breeze, Object Cache Pro (active); Akismet, Hello Dolly (inactive) | Done, home page loads (200) |
| 22/12/2026 | Owner (Eytan Riahi), "edit directly" | `/why-novidea` (page 54): header intro and the six advantage cards rewritten (same claims; plural address, en dashes, ⁦360°⁩ isolated, Hebrew titles, unsupported "המחמירים בעולם" dropped; card 6 icon cloud-network → api). SEO description without "מה אומרים לקוחות" (the quotes block is hidden on the site). Quotes block unchanged | Done, checked live |
| 22/12/2026 | Owner (Eytan Riahi) | `/ai` (page 162): content replaced with the approved marketing copy (`docs/drafts/ai-page.blocks.html`, picture: media 41 product-dashboards); SEO title and description from `docs/marketing/ai-page.he.md` | Done, checked live |
| 22/12/2026 | Owner (Eytan Riahi) | `/capabilities` (page 53): page header title "מכירה, תפעול, שירות וניהול: יכולות ליבה לכל צוות בסוכנות" and the approved intro; rest of the page unchanged | Done, checked live |
| 22/12/2026 | Owner (Eytan Riahi) | Header menu (Header, id 4): "יכולות AI" (item 167) added after "יכולות ליבה" | Done: הפלטפורמה · יכולות ליבה · יכולות AI · למה נובידאה? · נובידאה ישראל |
