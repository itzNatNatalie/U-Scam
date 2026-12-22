import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import lookup from '../lib/penipu-lookup.mjs';
import {prototypeHtml} from '../app/prototype.ts';

const fixture = {
  phone: '0312345678', police_report_count: 0, police_report_status: 'live',
  verified_report_count: 0, unverified_report_count: 0, spam: false, fraud: false,
  risk: {level: 'NONE', score: 0, reasons: []},
};
const request = (data = {type: 'phone', q: '03-1234 5678'}, options = {}) => new Request('https://u-scamutp.netlify.app/api/penipu-lookup', {
  method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data), ...options,
});

test('server validates requests, authenticates upstream only, and never forwards credentials/errors', async () => {
  const oldFetch = globalThis.fetch, oldKey = process.env.PENIPUMY_KEY;
  let calls = 0;
  process.env.PENIPUMY_KEY = 'server-secret-for-test';
  try {
    globalThis.fetch = async (url, options) => {
      calls++;
      assert.equal(url.origin, 'https://api.penipu.my');
      assert.equal(url.pathname, '/v1/phone');
      assert.equal(url.searchParams.get('q'), '0312345678');
      assert.equal(options.headers['X-API-Key'], process.env.PENIPUMY_KEY);
      assert.equal(options.redirect, 'manual');
      return Response.json({...fixture, secret: process.env.PENIPUMY_KEY});
    };
    const success = await lookup(request());
    assert.equal(success.status, 200);
    assert.equal(success.headers.get('Cache-Control'), 'private, no-store');
    const body = await success.json();
    assert.equal(body.source, 'number_lookup');
    assert.equal(body.risk.level, 'NONE');
    assert.equal(JSON.stringify(body).includes(process.env.PENIPUMY_KEY), false);
    for (const invalid of [{type:'url',q:'https://evil.example'}, {type:'phone',q:'123'}, {type:'bank',q:'12345'}, {type:'phone',q:'abcdefgh12345678'}, null]) {
      assert.equal((await lookup(request(invalid))).status, 400);
    }
    assert.equal((await lookup(request({}, {headers:{'Content-Type':'application/json', Origin:'https://evil.example'}}))).status, 403);
    assert.equal((await lookup(new Request('https://example.com/api/penipu-lookup'))).status, 405);
    assert.equal(calls, 1, 'invalid requests must not consume provider quota');
    delete process.env.PENIPUMY_KEY;
    assert.equal((await (await lookup(request())).json()).error, 'not_configured');
    process.env.PENIPUMY_KEY = 'server-secret-for-test';
    for (const [status, expected] of [[302,'provider_unavailable'],[401,'provider_auth'],[403,'provider_access'],[429,'rate_limited'],[500,'provider_unavailable']]) {
      globalThis.fetch = async () => Response.json({error: process.env.PENIPUMY_KEY}, {status});
      const response = await lookup(request());
      assert.equal((await response.json()).error, expected);
    }
    globalThis.fetch = async () => Response.json({error:'Unexpected provider response'}, {status:200});
    assert.equal((await lookup(request())).status, 502);
    globalThis.fetch = async () => { throw new DOMException('timeout', 'TimeoutError'); };
    assert.equal((await (await lookup(request())).json()).error, 'timeout');
    globalThis.fetch = async url => {
      assert.equal(url.pathname, '/v1/bank');
      assert.equal(url.searchParams.get('q'), '123456789012');
      return Response.json({...fixture, phone:undefined, bank_account:'123456789012', police_report_status:'queued'});
    };
    assert.equal((await (await lookup(request({type:'bank',q:'1234 5678 9012'}))).json()).police_report_status, 'queued');
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.PENIPUMY_KEY; else process.env.PENIPUMY_KEY = oldKey;
  }
});

test('browser normalizes Malaysian numbers, handles retries and stale requests, and escapes result content', async () => {
  let pending = [], calls = 0;
  const context = vm.createContext({AbortController, URL, atob, console, fetch: async (...args) => {
    calls++;
    return new Promise(resolve => pending.push({args, resolve}));
  }});
  for (const file of ['domain-rules.js', 'link-checker.js', 'lookup-client.js']) vm.runInContext(await readFile(new URL('../public/' + file, import.meta.url), 'utf8'), context);
  const client = context.UScamLookup;
  assert.equal(client.normalize('+60 (3) 1234-5678').value, '0312345678');
  assert.equal(client.normalize('0060 12 345 6789').value, '0123456789');
  assert.equal(client.normalize('0123456789', 'account').kind, 'account');
  assert.equal(client.normalize('123456').kind, 'account');
  assert.equal(client.normalize('abc123456789'), null);
  const first = client.normalize('0312345678'), second = client.normalize('0123456789');
  const initial = client.search(first, () => {});
  assert.match(client.render(first, 'en'), /Checking the number/);
  await client.search(first, () => {});
  assert.equal(calls, 1, 'rerenders must not consume more provider quota');
  const next = client.search(second, () => {});
  pending[1].resolve(Response.json({source:'number_lookup', ...fixture, number:second.value, checked_at:new Date().toISOString(), police_report_status:'queued'}));
  await next;
  pending[0].resolve(Response.json({source:'number_lookup', ...fixture, number:first.value, checked_at:new Date().toISOString()}));
  await initial;
  assert.match(client.render(second, 'en'), /police check is incomplete/);
  assert.doesNotMatch(client.render(second, 'en'), /No warning signals/);
  const retry = client.search(second, () => {}, true);
  pending[2].resolve(Response.json({source:'number_lookup', ...fixture, number:'<script>bad</script>', checked_at:new Date().toISOString(), fraud:true, risk:{level:'HIGH',score:80,reasons:['<img src=x onerror=bad()>']}}));
  await retry;
  const html = client.render(second, 'en');
  assert.match(html, /Warning signals/);
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>|<img/);
  assert.match(client.render(second, 'ms'), /Keputusan semakan nombor/);
  assert.match(client.render(second, 'zh'), /号码查询结果/);
  await client.search(client.normalize('https://example.com'), () => {});
  assert.equal(calls, 3, 'links never call the external number database');
  assert.match(client.render(client.normalize('https://example.com'), 'en'), /Link warning checks/);
});

test('shipped inline application script remains syntactically valid', async () => {
  const html = prototypeHtml;
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  new vm.Script(scripts[0][1]);
  assert.equal(/pmyv1_[a-z0-9]{20,}/i.test(html), false);
});
