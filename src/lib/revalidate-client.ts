// Fire-and-forget: tell the server to clear cached public data after an
// admin edit, so the change is live on the website immediately.
export function refreshPublicSite(): void {
  try {
    void fetch('/api/revalidate', { method: 'POST', keepalive: true });
  } catch {
    // Cache still expires on its own within minutes.
  }
}
