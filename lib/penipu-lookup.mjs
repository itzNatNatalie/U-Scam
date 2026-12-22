const json = (data, status = 200, extra = {}) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
});

// Only these two fixed upstream endpoints are reachable through this function.
/** @param {Request} request @param {{PENIPUMY_KEY?: string}} runtime */
export default async function lookup(request, runtime = process.env) {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'forbidden' }, 403);
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'invalid_request' }, 400);
  }
  let input;
  try {
    const body = await request.text();
    if (body.length > 256) return json({ error: 'invalid_number' }, 400);
    input = JSON.parse(body);
  } catch { return json({ error: 'invalid_request' }, 400); }
  const { type, q } = input || {};
  if (!['phone', 'bank'].includes(type) || typeof q !== 'string' || q.length > 40 || !/^\+?[\d\s().-]+$/.test(q)) {
    return json({ error: 'invalid_number' }, 400);
  }
  const digits = q.replace(/\D/g, '');
  if (!(type === 'phone' ? /^\d{8,15}$/ : /^\d{6,24}$/).test(digits)) {
    return json({ error: 'invalid_number' }, 400);
  }
  const key = runtime.PENIPUMY_KEY;
  if (!key) return json({ error: 'not_configured' }, 503);
  const url = new URL(`https://api.penipu.my/v1/${type}`);
  url.searchParams.set('q', type === 'phone' && q.trim().startsWith('+') ? '+' + digits : digits);
  try {
    const upstream = await fetch(url, {
      headers: { 'X-API-Key': key, Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
      // Workers supports manual redirects; rejecting 3xx below keeps the key on this host.
      redirect: 'manual',
    });
    if (!upstream.ok) {
      const errors = { 400: ['invalid_number', 400], 401: ['provider_auth', 503], 403: ['provider_access', 503], 429: ['rate_limited', 429] };
      const [error, status] = errors[upstream.status] || ['provider_unavailable', 502];
      const retry = upstream.headers.get('Retry-After');
      return json({ error }, status, status === 429 && retry && /^\d{1,6}$/.test(retry) ? { 'Retry-After': retry } : {});
    }
    const data = await upstream.json();
    const validCount = value => Number.isInteger(value) && value >= 0;
    const counts = ['police_report_count', 'verified_report_count', 'unverified_report_count'];
    if (!data || typeof data !== 'object' || !counts.every(field => validCount(data[field])) || typeof data[type === 'phone' ? 'phone' : 'bank_account'] !== 'string') {
      return json({ error: 'provider_unavailable' }, 502);
    }
    // Return only fields used by the UI. Never forward upstream headers, names or raw errors.
    const risk = data.risk && ['HIGH', 'MEDIUM', 'LOW', 'NONE'].includes(data.risk.level) && Number.isFinite(data.risk.score) && data.risk.score >= 0 && data.risk.score <= 100 ? {
      level: data.risk.level,
      score: data.risk.score,
      reasons: Array.isArray(data.risk.reasons) ? data.risk.reasons.filter(r => typeof r?.text === 'string').slice(0, 15).map(r => r.text.slice(0, 300)) : [],
    } : null;
    return json({
      source: 'number_lookup', checked_at: new Date().toISOString(), sandbox: data.sandbox === true,
      number: data[type === 'phone' ? 'phone' : 'bank_account'],
      police_report_count: data.police_report_count,
      police_report_status: ['live', 'cached', 'cached_stale', 'queued', 'unavailable'].includes(data.police_report_status) ? data.police_report_status : 'unavailable',
      verified_report_count: data.verified_report_count,
      unverified_report_count: data.unverified_report_count,
      spam: data.spam === true, fraud: data.fraud === true, bnm_alert: data.bnm_alert === true,
      risk,
    });
  } catch (error) {
    return json({ error: ['TimeoutError', 'AbortError'].includes(error?.name) ? 'timeout' : 'provider_unavailable' }, 502);
  }
}

