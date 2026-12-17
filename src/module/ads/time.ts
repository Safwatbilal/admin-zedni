// <input type="datetime-local"> works in the browser's time zone; the backend speaks Damascus time
// (always +03:00 since 2022). These convert both ways so the admin types Damascus time wherever they are.

const OFFSET_MS = 3 * 3_600_000

/** ISO (any offset) → "YYYY-MM-DDTHH:mm" in Damascus time, for the input. */
export const toLocalInput = (iso?: string | null) => (iso ? new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(0, 16) : '')

/** "YYYY-MM-DDTHH:mm" typed as Damascus time → ISO with +03:00. Empty → undefined. */
export const fromLocalInput = (value: string) => (value ? `${value}:00+03:00` : undefined)
