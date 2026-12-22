/* Local URL-text analysis. This module never opens or fetches submitted URLs. */
globalThis.UScamLinkCheck = (() => {
  const suffixes = new Set(globalThis.UScamDomainRules || []);
  const brands = [
    {name: 'Maybank', aliases: ['maybank', 'maybank2u'], domains: ['maybank.com', 'maybank2u.com.my']},
    {name: 'CIMB', aliases: ['cimb', 'cimbclicks'], domains: ['cimb.com', 'cimb.com.my', 'cimbclicks.com.my', 'cimbbank.com.my'], hosts: ['www.cimb.bizchannel.com.my', 'cimb.bizchannel.com.my']},
    {name: 'UTP', aliases: ['utp'], domains: ['utp.edu.my'], hosts: ['utp.microsoftcrmportals.com', 'utpdec.microsoftcrmportals.com']},
    {name: 'Pos Malaysia', aliases: ['poslaju', 'posmalaysia', 'pos'], domains: ['pos.com.my']},
    {name: 'TNG Digital', aliases: ['tngdigital', 'touchngo'], domains: ['tngdigital.com.my', 'touchngo.com.my']},
  ];
  const shorteners = new Set(['bit.ly','tinyurl.com','t.co','rb.gy','cutt.ly','is.gd','shorturl.at','s.id','rebrand.ly','ow.ly','buff.ly','lnkd.in','goo.gl','tiny.one']);
  const redirectKeys = new Set(['url','u','redirect','redirect_url','redirect_uri','target','dest','destination','next','continue','return','return_url','link','r','go','to']);
  const labels = {
    en: {
      title: 'Link warning checks', suspicious: 'Possible impersonation or misleading URL', review: 'Review these link warnings', none: 'No obvious URL-text warnings found',
      host: 'Actual hostname', domain: 'Domain to verify', reference: 'Reference domains checked',
      scope: 'Checks the URL text on your device. The page, live redirects, domain age and blocklists have not been checked. No warning does not mean safe.',
      deep: 'Open Semak Mule (PDRM)', invalid: 'Enter a valid HTTP or HTTPS website link.',
      details: {
        brand_subdomain: (x) => `${x.brand} appears in a subdomain, but the domain to verify is ${x.domain}. This is outside our listed ${x.brand} domains.`,
        brand_lookalike: (x) => `${x.label} resembles ${x.brand}, but ${x.domain} is outside our listed reference domains. Check the spelling and verify independently.`,
        brand_name: (x) => `${x.brand} appears in the address, but ${x.domain} is outside our listed reference domains. This may be an unrelated site.`,
        userinfo: () => 'The URL contains an @ sign or login credentials before the actual hostname. Text before @ is not the destination.',
        shortener: () => 'This is a known link-shortening service. Its final destination is hidden and has not been resolved.',
        embedded: (x) => `A URL parameter contains another destination: ${x.target}. This is an embedded destination, not a verified redirect.`,
        encoded_host: () => 'The hostname contains percent-encoded characters, which can hide its spelling.',
        international: () => 'The hostname uses international characters or punycode. These can be legitimate, but can also resemble another name.',
        encoded_structure: () => 'Encoded URL separators or repeated encoding make this address harder to read.',
        backslash: () => 'The address contains backslashes. Browsers may interpret them as URL separators.',
        ip: () => 'The destination uses an IP address or a local hostname instead of a public website name.',
        http: () => 'This link explicitly uses HTTP, so the connection is not encrypted by HTTPS.',
      },
    },
    ms: {
      title: 'Semakan amaran pautan', suspicious: 'Kemungkinan penyamaran atau URL mengelirukan', review: 'Semak amaran pautan ini', none: 'Tiada amaran jelas dalam teks URL',
      host: 'Nama hos sebenar', domain: 'Domain untuk disahkan', reference: 'Domain rujukan disemak',
      scope: 'Teks URL disemak pada peranti anda. Halaman, lencongan langsung, usia domain dan senarai sekat belum disemak. Tiada amaran bukan bermakna selamat.',
      deep: 'Buka Semak Mule (PDRM)', invalid: 'Masukkan pautan laman HTTP atau HTTPS yang sah.',
      details: {
        brand_subdomain: x => `${x.brand} muncul dalam subdomain, tetapi domain untuk disahkan ialah ${x.domain}. Ia di luar senarai domain rujukan ${x.brand} kami.`,
        brand_lookalike: x => `${x.label} menyerupai ${x.brand}, tetapi ${x.domain} di luar senarai domain rujukan kami. Semak ejaan dan sahkan secara berasingan.`,
        brand_name: x => `${x.brand} muncul dalam alamat, tetapi ${x.domain} di luar senarai domain rujukan kami. Laman ini mungkin tidak berkaitan.`,
        userinfo: () => 'URL mengandungi tanda @ atau maklumat log masuk sebelum hos sebenar. Teks sebelum @ bukan destinasi.',
        shortener: () => 'Ini perkhidmatan pemendek pautan yang dikenali. Destinasi akhirnya tersembunyi dan belum ditentukan.',
        embedded: x => `Parameter URL mengandungi destinasi lain: ${x.target}. Ini destinasi terbenam, bukan lencongan yang telah disahkan.`,
        encoded_host: () => 'Nama hos mengandungi aksara berkod peratus yang boleh menyembunyikan ejaannya.',
        international: () => 'Hos menggunakan aksara antarabangsa atau punycode. Ia boleh sah, tetapi boleh menyerupai nama lain.',
        encoded_structure: () => 'Pemisah URL berkod atau pengekodan berulang menyukarkan alamat ini dibaca.',
        backslash: () => 'Alamat mengandungi garis miring songsang yang mungkin ditafsir sebagai pemisah URL.',
        ip: () => 'Destinasi menggunakan alamat IP atau hos tempatan, bukan nama laman awam.',
        http: () => 'Pautan ini menggunakan HTTP, jadi sambungannya tidak disulitkan dengan HTTPS.',
      },
    },
    zh: {
      title: '链接警示检查', suspicious: '可能存在仿冒或误导性网址', review: '请检查这些链接警示', none: '网址文本中未发现明显警示',
      host: '实际主机名', domain: '需要核实的域名', reference: '已对照的参考域名',
      scope: '仅在你的设备上检查网址文本。尚未检查网页、实时跳转、域名年龄或黑名单。没有警示不代表安全。',
      deep: '打开 Semak Mule (PDRM)', invalid: '请输入有效的 HTTP 或 HTTPS 网站链接。',
      details: {
        brand_subdomain: x => `${x.brand} 出现在子域名中，但需要核实的域名是 ${x.domain}，不在我们列出的 ${x.brand} 参考域名中。`,
        brand_lookalike: x => `${x.label} 与 ${x.brand} 相似，但 ${x.domain} 不在参考域名中。请核对拼写并独立确认。`,
        brand_name: x => `地址包含 ${x.brand}，但 ${x.domain} 不在参考域名中，可能是无关网站。`,
        userinfo: () => '实际主机名前包含 @ 或登录信息。@ 前的文字不是目的地。',
        shortener: () => '这是已知的短链接服务，最终目的地被隐藏，尚未解析。',
        embedded: x => `网址参数包含另一目的地：${x.target}。这是内嵌目的地，不是已确认的跳转。`,
        encoded_host: () => '主机名包含百分比编码字符，可能隐藏真实拼写。',
        international: () => '主机名使用国际字符或 punycode。它们可以合法使用，也可能仿冒其他名称。',
        encoded_structure: () => '编码后的网址分隔符或重复编码使地址难以辨认。',
        backslash: () => '地址包含反斜线，浏览器可能将它解释为网址分隔符。',
        ip: () => '目的地使用 IP 地址或本地主机名，而不是公共网站域名。',
        http: () => '此链接明确使用 HTTP，连接没有 HTTPS 加密。',
      },
    },
  };
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isIp = host => /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith('[');

  function parse(raw) {
    let input = String(raw || '').trim();
    if (!input || input.length > 4096 || /[\s\u0000-\u001f\u007f]/u.test(input)) return null;
    input = input.replace(/^hxxps:/i, 'https:').replace(/^hxxp:/i, 'http:');
    if (/^[a-z][a-z\d+.-]*:/i.test(input) && !/^https?:\/\//i.test(input) && !/^[^/]+\.\w+:\d+(?:\/|$)/.test(input)) return null;
    try {
      const url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
      if (!['http:','https:'].includes(url.protocol)) return null;
      const host = url.hostname.toLowerCase().replace(/\.$/, '');
      if (!host || (!host.includes('.') && host !== 'localhost' && !isIp(host))) return null;
      return {url, host, input, authority: input.replace(/^https?:\/\//i, '').split(/[/?#]/)[0]};
    } catch { return null; }
  }

  function registrable(host) {
    if (isIp(host) || host === 'localhost') return host;
    const parts = host.toLowerCase().replace(/\.$/, '').split('.');
    let suffixLength = 1;
    for (let i = 0; i < parts.length; i++) {
      const suffix = parts.slice(i).join('.');
      if (suffixes.has('!' + suffix)) { suffixLength = parts.length - i - 1; break; }
      if (suffixes.has(suffix)) suffixLength = Math.max(suffixLength, parts.length - i);
      if (i > 0 && suffixes.has('*.' + suffix)) suffixLength = Math.max(suffixLength, parts.length - i + 1);
    }
    return parts.length > suffixLength ? parts.slice(-(suffixLength + 1)).join('.') : '';
  }

  function distance(a, b) {
    let previous = Array.from({length:b.length + 1}, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) row[j] = Math.min(row[j-1] + 1, previous[j] + 1, previous[j-1] + (a[i-1] === b[j-1] ? 0 : 1));
      previous = row;
    }
    return previous[b.length];
  }
  const confusables = {'а':'a','е':'e','о':'o','р':'p','с':'c','х':'x','у':'y','і':'i','ј':'j','һ':'h','ѕ':'s','α':'a','ο':'o','ρ':'p','ν':'v'};
  const skeleton = label => label.toLowerCase().replace(/[аеорсхуіјһѕαορν]/g, c => confusables[c]).replace(/[014578]/g, c => ({0:'o',1:'l',4:'a',5:'s',7:'t',8:'b'}[c])).replace(/[^a-z\d]/g, '');
  const resembles = (label, alias) => {
    const a = skeleton(label), b = skeleton(alias);
    return a === b || (b.length >= 5 && (a.includes(b) || Math.abs(a.length-b.length) <= 1 && distance(a,b) <= 1));
  };

  function analyze(raw) {
    const parsed = parse(raw);
    if (!parsed) return {valid:false, findings:[]};
    const {host, url, authority, input} = parsed;
    const domain = registrable(host) || host;
    const findings = [], references = new Set();
    const add = (code, detail = {}, strong = false) => { if (!findings.some(f => f.code === code && f.brand === detail.brand)) findings.push({code, ...detail, strong}); };
    if (url.username || url.password || authority.includes('@')) add('userinfo', {}, true);
    if (isIp(host) || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) add('ip');
    if (url.protocol === 'http:') add('http');
    if (input.includes('\\')) add('backslash');
    if (/%[\da-f]{2}/i.test(authority)) add('encoded_host');
    if (host.split('.').some(label => label.startsWith('xn--')) || /[^\x00-\x7f]/.test(authority)) add('international');
    if (/%(?:25)*(?:2f|3a|40|5c)/i.test(input) || /%25[\da-f]{2}/i.test(input)) add('encoded_structure');
    if (shorteners.has(host) || shorteners.has(domain)) add('shortener');

    const subdomain = host === domain ? '' : host.slice(0, -(domain.length + 1));
    const rawHostname = authority.split('@').pop().replace(/:\d+$/, '').replace(/\.$/, '').toLowerCase();
    const domainLabel = domain.split('.')[0];
    for (const brand of brands) {
      if (brand.domains.some(d => host === d || host.endsWith('.' + d)) || brand.hosts?.includes(host)) continue;
      const subLabel = subdomain.split('.').find(label => brand.aliases.some(alias => resembles(label, alias)));
      const domainMatch = brand.aliases.some(alias => resembles(domainLabel, alias));
      const unicodeMatch = /[^\x00-\x7f]/.test(rawHostname) && rawHostname.split('.').some(label => brand.aliases.some(alias => resembles(label,alias)));
      if (subLabel) add('brand_subdomain', {brand:brand.name, domain}, true);
      else if (domainMatch || unicodeMatch) {
        const exact = brand.aliases.some(alias => skeleton(domainLabel).includes(skeleton(alias)));
        add(exact ? 'brand_name' : 'brand_lookalike', {brand:brand.name, domain, label:unicodeMatch ? rawHostname : domainLabel}, true);
      } else continue;
      brand.domains.forEach(d => references.add(d));
    }
    for (const [key, original] of url.searchParams) {
      if (!redirectKeys.has(key.toLowerCase()) || findings.filter(f => f.code === 'embedded').length >= 3) continue;
      let target = original;
      for (let n = 0; n < 3; n++) { try { const next = decodeURIComponent(target); if (next === target) break; target = next; } catch { break; } }
      if (!/^https?:\/\//i.test(target) && /^[a-z\d+/_=-]{16,}$/i.test(target)) {
        try { const decoded = atob(target.replace(/-/g,'+').replace(/_/g,'/')); if (/^https?:\/\//i.test(decoded)) target = decoded; } catch {}
      }
      const nested = /^https?:\/\//i.test(target) ? parse(target) : null;
      if (nested && nested.host !== host) {
        if (!findings.some(f => f.code === 'embedded' && f.target === nested.host)) findings.push({code:'embedded', target:nested.host, strong:false});
      }
    }
    return {valid:true, host, domain, findings, references:[...references], severity:findings.some(f => f.strong) ? 'suspicious' : findings.length ? 'review' : 'none'};
  }

  function render(raw, language = 'en') {
    const t = labels[language] || labels.en, result = analyze(raw);
    if (!result.valid) return `<section class="hit" role="status"><h3>${t.title}</h3><p>${t.invalid}</p></section>`;
    const background = result.severity === 'suspicious' ? 'var(--very-soft)' : result.severity === 'review' ? 'var(--bit-soft)' : 'var(--soft)';
    return `<section class="hit" style="background:${background};border-color:var(--line)"><h3>${t.title}</h3><p><strong>${t[result.severity]}</strong></p>
      <p class="sm">${t.host}: <code style="overflow-wrap:anywhere">${esc(result.host)}</code><br>${t.domain}: <strong style="overflow-wrap:anywhere">${esc(result.domain)}</strong></p>
      ${result.findings.length ? `<ul style="padding-left:20px">${result.findings.map(f => `<li>${esc(t.details[f.code](f))}</li>`).join('')}</ul>` : ''}
      ${result.references.length ? `<p class="muted xs">${t.reference}: ${result.references.map(esc).join(', ')}</p>` : ''}
      <p class="muted sm">${t.scope}</p><p><a class="btn small" href="https://semakmule.rmp.gov.my/" target="_blank" rel="noopener noreferrer">${t.deep} ↗</a></p></section>`;
  }
  return {parse, registrable, analyze, render};
})();
