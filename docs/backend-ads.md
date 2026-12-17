# Ads API (admin): the home-screen ads of the student app

The student app's home screen opens with a carousel of ads. The admin console creates, orders, publishes and deletes them.
The student side (`GET /ads/`) is in zedni-student `docs/backend-ads.md`; this file adds the admin endpoints and the new **HTML design**.

Console code: `src/module/ads/` (types, API, compiler), pages `src/pages/Ads.tsx` and `src/pages/AdEdit.tsx`.

## The ad object

Same shape in every response, admin and student. Fields marked *admin* are only returned by the `/admin/` endpoints.

```jsonc
{
  "id": "a1",
  "kind": "discount",                // discount = a DISCOUNT AD; offer | new | event | news = a NORMAL AD (the badge on the card)
  "discountId": "d1",                // NEW, kind=discount only (required for it): the discount it announces
  "title": "خصم على باقة كل الموادّ",  // required, max 60 chars
  "text": "كل موادّ الصف باشتراك واحد.", // optional, max 80
  "cta": "اشترك",                     // optional, max 20
  "discount": { "percent": 30, "price": 105000, "oldPrice": 150000, "remaining": 63 }, // READ-ONLY, see below
  "eventAt": "2026-12-18T18:00:00+03:00", // kind=event only (required for it)
  "startsAt": "2026-12-16T00:00:00+03:00", // optional; hidden before it
  "endsAt": "2026-12-20T23:59:00+03:00",   // normal ad: REQUIRED, after startsAt. Discount ad: not sent, see below
  "grades": ["ninth"],               // optional; empty or missing = all grades
  "target": { "type": "subscribe", "bundle": true },
  "design": "html",                  // card | html — NEW, default "card"
  "html": "<div class=\"…\">…</div>", // NEW, design=html only, required for it, max 20 000 chars
  "css": "@layer theme { … }",        // NEW, design=html only, required for it, max 200 000 chars
  "published": true,                 // admin
  "order": 0                         // admin; 0 = first in the carousel
}
```

`target` is one of:

| `type` | other fields |
|---|---|
| `subscribe` | `subjects?: SubjectId[]`, `bundle?: boolean` |
| `subject` | `subject: SubjectId` |
| `lesson` | `lesson: string` |
| `page` | `path: string` (starts with `/`) |
| `url` | `url: string` (`http://` or `https://`) |
| `none` | — |

`SubjectId`: `math science physics-chem physics chemistry biology arabic english french social philosophy history geography religion`.

### Two types of ad

> **Proposal pending:** `backend-scenarios.md` Q1 proposes embedding the whole running discount in the ad instead of the flat numbers below. Please answer there before building this part.

Every ad has an end:
- **Normal ad** (`kind` ≠ `discount`): `endsAt` is required.
- **Discount ad** (`kind: "discount"` + `discountId`): it lives exactly as long as its discount (`docs/backend-discounts.md`): it shows only while the discount is running and disappears when the discount ends, by date or by count. The console doesn't send `endsAt` for it.

For a discount ad the backend **fills `discount`** in every response (admin and student) from the linked discount, so the card shows live numbers:
- `percent`: the discount's percent (type `percent`).
- `price` / `oldPrice`: for an `amount` discount on a single subject, its price after the discount and its current price.
- `remaining`: for `limit: count`, `maxUses − used` (the card says «بقيت 63 مكاناً»). Omitted for `limit: time`.
- `endsAt`: for `limit: time`, return the discount's `endsAt` on the ad too (the card says «بقيت 3 أيام»).
- `subjects`: the discount's `subjects` (`null` = every subject of the grade). The app hides a discount ad from a student who already owns all of them.

The client never sends `discount`; ignore it if it does.

### `design: "html"`: what it is and what the backend does with it

The admin writes the ad's look as HTML with Tailwind classes. Tailwind only produces CSS for the classes it sees when an app is built, so the console compiles the ad's classes itself on save and sends the result as `css`. The student app paints `html` + `css` in an isolated box. A new design never needs an app update.

For the backend, `html` and `css` are **opaque strings**: store them as they are and return them as they are. Don't escape, rewrite or strip them. Only check that they are present for `design: "html"` and within the lengths above. Both apps remove scripts, event handlers and `javascript:` links before showing the HTML.

When `design` is `card`, ignore `html` and `css` (return them as `null` or omit them).

## Student endpoint (changed)

`GET /ads/?grade=<grade>`: only published ads whose `startsAt`/`endsAt` window contains *now* (discount ads: only while their discount runs), for that grade or for all grades, sorted by `order`, and each ad now also carries `design`, `html` and `css`. No `published`, no `order`.

## Admin endpoints

Staff only, like every `/admin/` endpoint (401 → refresh, 403 `auth.errors.notAdmin`).

### `GET /admin/ads/`
Every ad, published or not, past or future, sorted by `order`. No pagination (there are only a handful).

### `POST /admin/ads/`
Body: the ad object without `id` and `order`. Returns `201` with the full ad. The new ad goes **last** (`order` = current max + 1).

### `PATCH /admin/ads/<id>/`
Any subset of the fields (the console sends the full object from the editor, or just `{ "published": false }` from the list). Returns the full ad. Fields the console omits on purpose:
- `discount` always (read-only); `discountId` for a normal ad; `endsAt` for a discount ad; `eventAt` when `kind` isn't `event` or design is `html`; `html`/`css` when design is `card`.
  On a PATCH that sends the full object, clear these if missing, so old values don't linger.

### `DELETE /admin/ads/<id>/`
`204`.

### `POST /admin/ads/reorder/`
```json
{ "ids": ["a3", "a1", "a2"] }
```
The full list of ad ids in the new order; set `order` to each id's index. `204`. If the ids aren't exactly the existing ads → `400 validation.failed` with `fields.ids = "validation.invalid"`.

### Errors
Standard error body. Field errors under the field name: `title`, `html`, `css`, `eventAt`, `endsAt`, `target`, `discount`, with the usual codes (`validation.required`, `validation.maxLength`, `validation.invalid`).
