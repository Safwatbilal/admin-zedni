# Admin auth API (Zedni admin / لوحة إدارة زدني)

The admin dashboard signs staff in with **email + password**. Students never use it:
they keep the OTP-only flow (see the student auth doc), and they have no password.

All requests and responses are JSON with camelCase keys. Errors use the same shape as the student API:
`{ "code": "<i18n key>", "fields": { "<field>": "<i18n key>" } }`.

## 1. Who is an admin

An admin is a `User` with `is_staff = True` and a usable password. Staff accounts are created by us
(Django `createsuperuser`, or the Django admin), never by sign-up. There is no "register" endpoint for staff.

A staff account signs in with its **email**. Students are matched by phone and have no email, so the two never collide.

## 2. Endpoints

### `POST /admin/auth/login/`

Request:
```json
{ "email": "admin@zedni.sy", "password": "…", "remember": true }
```

Response 200:
```json
{
  "userId": 1,
  "email": "admin@zedni.sy",
  "accessToken": "…",
  "refreshToken": "…",
  "user": { "name": "Safwat", "isStaff": true }
}
```

Server logic:
1. Normalise the email (trim, lower-case) and look the user up.
2. Unknown email **or** wrong password → `400 auth.errors.invalidCredentials`. Same answer for both, never reveal which one was wrong.
3. Correct password but `is_staff = False` → `403 auth.errors.notAdmin`.
4. Inactive user (`is_active = False`) → `400 auth.errors.invalidCredentials`.
5. Otherwise issue an access/refresh pair (the same JWT setup the student app uses).
   `remember: true` → refresh token lives **30 days**. `remember: false` → **12 hours**.
6. Update `last_login`.

Rate limit: **5 failed attempts per email per 15 minutes**, and 20 per IP per 15 minutes.
When limited: `429 errors.rateLimited` with `retryAfter` (seconds).

### `POST /auth/token/refresh/` (shared with the student app, unchanged)
`{ refreshToken }` → `{ accessToken, refreshToken }`. Refresh tokens rotate. `401` = session over.

### `POST /auth/logout/` (shared, unchanged)
`{ refreshToken }` with `Authorization: Bearer <access>` → `204`. Revokes that refresh token.

## 3. Protecting `/admin/*`

Every endpoint under `/admin/` (except `/admin/auth/login/`) needs:
- `Authorization: Bearer <accessToken>`, else `401` (the dashboard refreshes once, then signs out);
- a user with `is_staff = True`, else `403` with `code: "auth.errors.notAdmin"`. The dashboard signs out on that code.

In DRF: one `IsStaff` permission class (`request.user.is_authenticated and request.user.is_staff`) set on every admin view.
Check `is_staff` on every request, not only at login: removing someone's staff flag must lock them out right away.

## 4. CORS

Allow the dashboard's origins:
- dev: `http://localhost:5173`
- prod: the admin domain we pick (for example `https://admin.zedni.sy`).

## 5. Error keys used by the dashboard

| code | status | when |
|---|---|---|
| `auth.errors.invalidCredentials` | 400 | wrong email or password, or inactive user |
| `auth.errors.notAdmin` | 403 | the account is not staff (login, or any `/admin/*` call) |
| `validation.emailInvalid` (in `fields.email`) | 400 | malformed email |
| `errors.rateLimited` | 429 | too many attempts (`retryAfter` in seconds) |
