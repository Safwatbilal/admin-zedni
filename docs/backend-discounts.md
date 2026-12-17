# Discounts API: discounts on subject prices

A discount lowers the price of one subject, several, or every subject of a grade, for a while. The student app then shows the old price struck and the new price beside it, everywhere a price appears (the subject list, the subject page, the subscribe sheet). A **discount ad** (`docs/backend-ads.md`) announces a discount; the discount itself works with or without an ad.

Needs the prices from `docs/backend-prices.md`. Console: pages «الخصومات» (`src/pages/Discounts.tsx`, `DiscountEdit.tsx`); the same price rules in `src/module/ads/pricing.ts`. Student app: `src/module/subscribe/pricing.ts`.

## The discount object

```jsonc
{
  "id": "d1",
  "name": "خصم الشتاء",           // admin only, max 60
  "grade": "ninth",
  "subjects": ["math", "science"], // null = every subject of the grade
  "type": "percent",              // percent | amount
  "percent": 30,                  // type=percent: 1–99
  "amounts": { "math": 7500 },     // type=amount: SYP OFF for EVERY covered subject, > 0 and ≤ its price
  "limit": "count",               // time | count: how it ends (one or the other)
  "endsAt": "2026-12-31T23:59:00+03:00", // limit=time: required
  "maxUses": 100,                 // limit=count: required, ≥ 1
  "startsAt": null,               // optional; not applied before it
  "active": true,                 // the admin's on/off switch
  "used": 37                      // read-only: subscriptions activated at this discount so far
}
```

### Rules
- **Percent** → new price = price × (1 − percent/100), **rounded down to the nearest 500 SYP**. With `subjects: null` it also applies to the bundle.
- **Amount** → new price = price − amount, per subject, as typed. The amount may not exceed the subject's price, so a price never goes below 0 (refuse with `fields.amounts = "discounts.errors.overPrice"`). If a subject's price is later lowered under its amount, use 0. Doesn't touch the bundle.
- A discount is **running** when `active`, past `startsAt`, and not ended: before `endsAt` (`limit: time`) or `used < maxUses` (`limit: count`).
- Two running discounts on the same subject → the lower price wins.
- **Counting uses (`used`)**: when a subscription code is activated (`POST /subscriptions/activate`), store the price the student paid and the discount it was at, and add 1 to that discount's `used`. When `used` reaches `maxUses` the discount stops at once. Since students pay over WhatsApp first, the price the admin sells a code at should be checked against `GET /subjects/` at that moment.

## Admin endpoints

Staff only.

| | |
|---|---|
| `GET /admin/discounts/` | every discount, newest first, no pagination |
| `POST /admin/discounts/` | body = the object without `id` and `used` → `201` + the object |
| `PATCH /admin/discounts/<id>/` | any fields → the object. The console sends the full object; clear `percent`/`amounts` and `endsAt`/`maxUses` that it leaves out |
| `DELETE /admin/discounts/<id>/` | `204`; ads linked to it stop showing |

Field errors (`400 validation.failed`) under: `name`, `subjects`, `percent`, `amounts`, `endsAt`, `maxUses`.

## Student endpoint

### `GET /subjects/?grade=ninth`

The grade's subjects, each with its price and the discount running on it, if any. The app keeps the last answer and asks again every few minutes, so an ended discount disappears quickly.

```jsonc
{
  "subjects": [
    {
      "id": "math",
      "price": 25000,                  // the price set in «أسعار المواد»
      "discount": {                    // null = no discount running on this subject
        "id": "d1",
        "type": "percent",             // percent | amount
        "percent": 30,                 // type=percent only
        "finalPrice": 17500,           // what the student pays now (rules above)
        "endsAt": "2026-12-31T23:59:00+03:00", // limit=time only
        "remaining": 63                // limit=count only: maxUses − used
      }
    },
    { "id": "science", "price": 25000, "discount": null }
  ],
  "bundle": { "price": 150000, "discount": null } // null = no bundle for this grade
}
```
- Every subject of the grade that has a price, in the order of `docs/backend-prices.md`.
- `discount` is the running discount with the lowest `finalPrice` for that subject. The bundle has a discount only from a percent discount on all subjects.
- The app shows `price` struck, `finalPrice` beside it, and how much is off (−30%, or −7,500 for an `amount` discount).
