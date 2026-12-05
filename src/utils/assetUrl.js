export function assetUrl(path) {
  if (!path || typeof path !== 'string') return path;
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:')
  ) {
    return path;
  }
  const base = import.meta.env.BASE_URL || './';
  return `${base.replace(/\/$/, '')}/${path.replace(/^\.?\//, '')}`;
}

export function resolveConfigAssets(node) {
  if (Array.isArray(node)) return node.map(resolveConfigAssets);
  if (node && typeof node === 'object') {
    return Object.fromEntries(
      Object.entries(node).map(([k, v]) => [k, resolveConfigAssets(v)])
    );
  }
  if (typeof node === 'string' && node.startsWith('/vrindavan/')) {
    return assetUrl(node);
  }
  return node;
}
