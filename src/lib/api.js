const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.status = status;   // 0 means the server never answered
    this.fields = fields;
  }
}

export async function api(path, { method = 'GET', body, ...rest } = {}) {
  const form = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      credentials: BASE ? 'include' : 'same-origin',
      headers: body && !form ? { 'Content-Type': 'application/json' } : undefined,
      body: body && !form ? JSON.stringify(body) : body,
      ...rest,
    });
  } catch {
    throw new ApiError('We couldn’t reach the shop. Check your connection and try again.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error ?? 'Something went wrong. Try again in a moment.', res.status, data?.fields);
  if (!data) throw new ApiError('The shop is still waking up. Try again in a moment.', 503);
  return data;
}

const wait = (s) => new Promise((done) => setTimeout(done, s * 1000));

/* Keep trying while the server wakes up. Free servers on Render sleep when nobody is visiting. */
export async function patiently(call, { waits = [2, 4, 8, 12, 15, 20], onRetry } = {}) {
  for (let i = 0; ; i++) {
    try {
      return await call();
    } catch (error) {
      if (i >= waits.length || (error.status && error.status < 500)) throw error;
      onRetry?.(i + 1);
      await wait(waits[i]);
    }
  }
}
