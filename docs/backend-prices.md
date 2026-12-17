# Prices API: subject and bundle prices (request this first)

Students subscribe per subject, or to all the subjects of their grade at once (the **bundle**). Today the prices are fixed in the student app (25,000 SYP a subject, 150,000 SYP the bundle). From now on the admin sets them in the console (page «أسعار المواد»), and the discounts (`docs/backend-discounts.md`) are worked out from them.

**Needed now: the 9th grade.** The two baccalaureate grades use the same endpoints later.

## The subjects

`SubjectId`s and what they are. These ids are already used by the student app and must stay as they are.

| grade | subjects, in app order |
|---|---|
| `ninth` | `math` الرياضيات · `science` العلوم · `physics-chem` الفيزياء والكيمياء · `arabic` اللغة العربية · `english` اللغة الإنكليزية · `french` اللغة الفرنسية · `social` الاجتماعيات · `religion` التربية الدينية |
| `bac-sci` | `math` · `physics` · `chemistry` · `biology` · `arabic` · `english` · `french` · `religion` |
| `bac-lit` | `arabic` · `philosophy` · `history` · `geography` · `english` · `french` · `religion` |

A subject is one per grade: `math` of `ninth` and `math` of `bac-sci` are two different products with their own prices.

## Admin

Staff only, like every `/admin/` endpoint. Amounts are whole SYP (integers).

### `GET /admin/prices/?grade=ninth`
```json
{
  "grade": "ninth",
  "subjects": [
    { "subject": "math", "price": 25000 },
    { "subject": "science", "price": 25000 }
  ],
  "bundle": 150000
}
```
Every subject of the grade, in the order above. A subject with no price yet comes back with `"price": null`. `bundle: null` = no bundle offered.

### `PUT /admin/prices/<grade>/`
```json
{ "subjects": [{ "subject": "math", "price": 25000 }, …], "bundle": 150000 }
```
Replaces the grade's prices; returns the same body as the GET. Errors (`400 validation.failed`):
- a subject that isn't in the grade → `fields.subjects = "validation.invalid"`
- a missing or negative price → `fields.subjects = "validation.required"`
- negative bundle → `fields.bundle = "validation.invalid"`

## Student

`GET /subjects/?grade=ninth`: the grade's subjects with their prices and any running discount. Defined in `docs/backend-discounts.md` (student endpoint), so both can ship together; until discounts exist, every `discount` is `null`.
