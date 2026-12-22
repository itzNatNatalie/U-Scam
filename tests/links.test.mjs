import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {prototypeHtml} from '../app/prototype.ts';

const context = vm.createContext({URL, atob, fetch: () => { throw new Error('Link analysis must never open a target'); }});
for (const file of ['domain-rules.js','link-checker.js','lookup-client.js']) vm.runInContext(await readFile(new URL('../public/' + file, import.meta.url), 'utf8'), context);
const checker = context.UScamLinkCheck;
const has = (result, code) => result.findings.some(f => f.code === code);

test('requested lookalike and subdomain examples produce explained warnings', () => {
  const typo = checker.analyze('maybannk.example');
  assert.equal(typo.severity, 'suspicious');
  assert.equal(has(typo,'brand_lookalike'), true);
  const subdomain = checker.analyze('https://maybank.login.example.com');
  assert.equal(subdomain.host, 'maybank.login.example.com');
  assert.equal(subdomain.domain, 'example.com');
  assert.equal(has(subdomain,'brand_subdomain'), true);
  assert.match(checker.render('maybannk.example'), /resembles Maybank/);
  assert.match(checker.render('maybank.login.example.com'), /domain to verify is example.com/);
});

test('public suffix rules handle multi-part, private, wildcard and exception suffixes', () => {
  for (const [host, expected] of [
    ['maybank.login.example.com.my','example.com.my'],
    ['maybank.login.example.co.uk','example.co.uk'],
    ['maybank.login.github.io','login.github.io'],
    ['a.b.ck','a.b.ck'], ['a.www.ck','www.ck'],
    ['a.city.kawasaki.jp','city.kawasaki.jp'],
  ]) assert.equal(checker.registrable(host), expected, host);
});

test('known official domains and ordinary paths avoid impersonation warnings', () => {
  for (const url of [
    'https://www.maybank2u.com.my/home/m2u/common/login.do',
    'https://www.cimb.com.my/en/personal/home.html',
    'https://www.utp.edu.my/Pages/Home.aspx',
    'https://utp.microsoftcrmportals.com/',
    'https://example.com/a%20normal%20path',
    'https://example.com/search?q=%E4%B8%AD%E6%96%87',
  ]) assert.equal(checker.analyze(url).findings.length, 0, url);
  assert.match(checker.render('example.com'), /No obvious URL-text warnings/);
  assert.doesNotMatch(checker.render('example.com'), /Verified safe|Safe to open|hit none/);
});

test('shorteners, embedded destinations and encoding are identified without claiming a live scan', () => {
  const short = checker.analyze('https://bit.ly/anything');
  assert.equal(has(short,'shortener'), true);
  assert.equal(short.severity, 'review');
  assert.match(checker.render('https://bit.ly/anything'), /has not been resolved/);
  const hidden = checker.analyze('https://example.com/go?next=https%253A%252F%252Fphishing.example%252Fpay');
  assert.equal(has(hidden,'encoded_structure'), true);
  assert.equal(hidden.findings.find(f => f.code === 'embedded').target, 'phishing.example');
  assert.match(checker.render('https://example.com/go?url=https%3A%2F%2Fother.example'), /not a verified redirect/);
  assert.equal(has(checker.analyze('https://%6daybank.example'),'encoded_host'), true);
  assert.equal(has(checker.analyze('https://mаybank.example'),'international'), true);
  assert.equal(has(checker.analyze('https://mаybank.example'),'brand_lookalike'), true);
  assert.equal(has(checker.analyze('https://xn--80ak6aa92e.com'),'international'), true);
});

test('credential tricks, IPs and malformed inputs stay local and render without active target links', () => {
  assert.equal(checker.analyze('https://maybank.com@evil.example/login').host, 'evil.example');
  assert.equal(has(checker.analyze('https://maybank.com@evil.example/login'),'userinfo'), true);
  assert.equal(has(checker.analyze('http://192.168.0.1/login'),'ip'), true);
  assert.equal(has(checker.analyze('http://192.168.0.1/login'),'http'), true);
  for (const raw of ['javascript:alert(1)','file:///etc/passwd','ftp://example.com','not a link','https://example.com\n.evil.example','a'.repeat(4097)]) assert.equal(checker.parse(raw), null, raw.slice(0,40));
  const html = checker.render('https://example.com/?url=https%3A%2F%2Fevil.example%2F%3Cscript%3E');
  assert.doesNotMatch(html, /href="https:\/\/evil.example|<script>|onerror=/);
  assert.match(html, /href="https:\/\/semakmule.rmp.gov.my\/"/);
});

test('integration preserves the full URL and loads dependencies in order', () => {
  const full = 'https://example.com/redirect?url=https%3A%2F%2Fother.example';
  assert.equal(context.UScamLookup.normalize(full).raw, full);
  assert.equal(context.UScamLookup.normalize(full).value, 'example.com');
  assert.match(context.UScamLookup.render(context.UScamLookup.normalize(full), 'en'), /other.example/);
  assert.match(checker.render('maybannk.example','ms'), /menyerupai Maybank/);
  assert.match(checker.render('maybannk.example','zh'), /链接警示检查/);
  const positions = ['domain-rules.js','link-checker.js','lookup-client.js'].map(name => prototypeHtml.indexOf('src="' + name));
  assert.ok(positions.every(p => p > 0));
  assert.ok(positions[0] < positions[1] && positions[1] < positions[2]);
});
