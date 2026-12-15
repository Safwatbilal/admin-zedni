# admin-zedni

Admin console for Zedni (زدني). Vite + React + TypeScript + Tailwind v4, same stack and brand as `zedni-student`.

```
npm install
cp .env.example .env   # optional: defaults to the dev API
npm run dev            # http://localhost:5173
```

- `/auth/login`: staff sign-in (email + password). Backend contract: `docs/backend-auth.md`
- `/students`: student statistics and the students table. Backend contract: `docs/backend-students.md`
