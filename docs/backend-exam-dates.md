# Exam dates API: the countdown on the student home screen

The student home screen counts down (days · hours · minutes · seconds) to the first paper of the certificate exam of the student's grade. Until now the date was fixed in the app's code (1 June 2027, 08:00). It now comes from the admin console (page «موعد الامتحان»), so a date the ministry announces reaches every student without an app update.

Console: `src/pages/ExamDates.tsx`. Student app: zedni-student `src/module/home/exam-dates.ts`.

## The object

```json
{ "grade": "ninth", "at": "2027-06-01T08:00:00+03:00", "approximate": true }
```

| field | |
|---|---|
| `grade` | `ninth`, `bac-sci` or `bac-lit` |
| `at` | the first paper, date and time, Damascus offset |
| `approximate` | `true` until the ministry announces the dates. The app then says «الموعد تقريبي (…) حتى تعلن الوزارة مواعيد الامتحانات»; with `false` it says «موعد أول مادة: …». |

## Student: `GET /exam-dates/`

With the student's `Authorization`. Returns only the grades that have a date, in grade order:

```json
[
  { "grade": "ninth", "at": "2027-06-01T08:00:00+03:00", "approximate": true },
  { "grade": "bac-sci", "at": "2027-06-08T08:00:00+03:00", "approximate": false }
]
```

A grade missing from the list (or the endpoint failing) makes the app use its built-in approximate date. The app keeps the last answer on the device.

## Admin

Staff only, like every `/admin/` endpoint.

### `GET /admin/exam-dates/`
Same body as the student endpoint.

### `PUT /admin/exam-dates/<grade>/`
```json
{ "at": "2027-06-01T08:00:00+03:00", "approximate": false }
```
Creates or replaces the date of that grade. Returns the object with `grade`. Errors: unknown grade → `404`; missing or invalid `at` → `400 validation.failed` with `fields.at`.
