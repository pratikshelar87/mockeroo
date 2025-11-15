export function pathToRegex(path: string): RegExp {
  const pattern = path
    .replace(/\//g, '\\/')
    .replace(/\{[^/]+\}/g, '([^/]+)');
  return new RegExp(`^${pattern}$`);
}
