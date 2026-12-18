const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export function deepClone(value) {
  if (Array.isArray(value)) {
    return value.map(item => deepClone(item));
  }
  if (value !== null && typeof value === 'object') {
    const result = {};
    Object.entries(value).forEach(([key, entry]) => {
      if (!UNSAFE_KEYS.has(key)) {
        result[key] = deepClone(entry);
      }
    });
    return result;
  }
  return value;
}