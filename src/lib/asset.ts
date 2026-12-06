/**
 * Resolves a path to a file in /public against the site's base URL, so the site works both at a
 * domain root ("/") and under a sub-path such as GitHub Pages' "/Dinesh-Playground/".
 * Absolute URLs and data: URIs are returned unchanged.
 */
export function asset(path: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}
