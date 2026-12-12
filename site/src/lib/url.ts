// Base-aware URLs, so the same build works at / and under a sub-path.
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const url = (path = '') => base + path.replace(/^\//, '');
