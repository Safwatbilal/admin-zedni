# Admin students API (statistics + list)

Used by the «الطلاب» page of the admin dashboard.
All endpoints are staff only (see `backend-auth.md` §3).

## 1. Definitions (use the same ones everywhere)

- **Student**: a `User` with `is_staff = False` and `is_active = True`.
- **Day boundaries**: `Asia/Damascus`. "Today" is the Damascus calendar day, not UTC.
- **Signed up at**: `User.date_joined` (`createdAt` in the API).
- **Active**: the student made at least one authenticated API call in the period.
  Store it as `last_active_at` on the user (or profile) and update it from a middleware **at most once per hour per user**
  (skip the write when the saved value is less than an hour old), so it costs nothing on hot paths.
- **Grade**: `"ninth" | "bac-sci" | "bac-lit"`, the value chosen at registration.

## 2. `GET /admin/students/stats/`

The headline numbers and the grade split.

Response 200:
```json
{
  "total": 1284,
  "newToday": 23,
  "new7d": 141,
  "new30d": 512,
  "active7d": 806,
  "byGrade": [
    { "grade": "ninth", "count": 702 },
    { "grade": "bac-sci", "count": 431 },
    { "grade": "bac-lit", "count": 151 }
  ]
}
```

- `total`: all students.
- `newToday`: signed up since 00:00 today (Damascus).
- `new7d` / `new30d`: signed up in the last 7 / 30 days, **today included** (today + the 6 / 29 days before).
- `active7d`: students with `last_active_at` in the same 7-day window.
- `byGrade`: always all three grades, `count: 0` when empty. The counts add up to `total`.

Cache for 60 seconds if it gets heavy; the dashboard refetches at most once a minute.

## 3. `GET /admin/students/signups/?days=30`

Sign-ups per day for the chart.

Query: `days` = `7 | 30 | 90` (anything else → `400`, `fields.days = "validation.invalid"`).

Response 200:
```json
{
  "days": [
    { "date": "2026-11-15", "count": 12 },
    { "date": "2026-11-16", "count": 0 }
  ]
}
```

- Exactly `days` rows, **oldest first**, the last row is today (Damascus).
- Days with no sign-ups are included with `count: 0` (the server fills the gaps, the chart does not).
- `date` is a plain `YYYY-MM-DD`, no time, no timezone.
- Django: `TruncDate("date_joined", tzinfo=ZoneInfo("Asia/Damascus"))` + `Count`, then fill the missing dates.

## 4. `GET /admin/students/`

The students table, paginated.

Query:
| param | notes |
|---|---|
| `search` | optional. Matches `fullName` (case-insensitive contains) **or** the phone. For the phone, accept what an admin types: `0912345678`, `912345678`, `+963912345678`, or part of it: normalise a leading `0` to `+963` before matching with contains |
| `grade` | optional, one of the three grades |
| `page` | 1-based, default 1 |
| `pageSize` | default 20, max 100 |

Order: newest sign-up first (`-date_joined`, then `-id`).

Response 200 (the standard paginated shape):
```json
{
  "count": 57,
  "next": "…?page=2",
  "previous": null,
  "results": [
    {
      "id": 7,
      "fullName": "أحمد محمد",
      "phone": "+963912345678",
      "grade": "bac-sci",
      "createdAt": "2026-12-14T09:12:03+03:00",
      "lastActiveAt": "2026-12-14T11:40:00+03:00"
    }
  ]
}
```
`lastActiveAt` is `null` for a student who never made a call after registering.
A `page` past the end → `404` (DRF default); the dashboard only asks for pages it knows exist.

## 5. Indexes

- `date_joined` (sign-up counts, chart, ordering)
- `last_active_at` (active count)
- `grade` (split + filter)
- `phone` is already unique.
