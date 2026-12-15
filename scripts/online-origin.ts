/** Hosted tools require an explicit target; ordinary development stays on SQLite. */
export function onlineOrigin(value = process.env.JUST_US_ONLINE_ORIGIN): string {
  const message = 'Set JUST_US_ONLINE_ORIGIN to your own HTTPS website origin (without credentials, paths or query parameters).';
  if (!value) throw new Error(message);
  let url: URL;
  try { url = new URL(value); } catch { throw new Error(message); }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error(message);
  return url.origin;
}
