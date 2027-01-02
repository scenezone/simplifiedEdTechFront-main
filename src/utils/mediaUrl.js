const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

/** Identity and qualification files: they open only for the owner or an admin (see DocLink). */
export const isPrivateFile = (url) => String(url || '').startsWith('/api/files/');

export function mediaName(file) {
  if (!file) return '';
  if (typeof file === 'object') return file.name || String(file.url || '').split('/').pop() || 'file';
  const name = String(file).split('/').pop() || 'file';
  return isPrivateFile(file) ? name.replace(/^[a-f0-9]{16}-/, '') : name;
}

/** Resolve stored media (S3 URL, /uploads/…, object, or bare filename) to a browser URL. */
export function mediaUrl(path) {
  if (!path) return null;
  if (typeof path === 'object') path = path.url || path.path || '';
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/uploads/')
    ? path
    : path.startsWith('/')
      ? path
      : `/uploads/${path}`;
  return `${API_URL}${normalized}`;
}
