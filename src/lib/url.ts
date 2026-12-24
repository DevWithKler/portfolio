/** Prefix a site-root path ("/projects/x") with the deploy base path (empty at the site root). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path}` || '/';
}
