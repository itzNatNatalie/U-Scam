/* Number lookups use our server. URL-text checks run locally; no credentials belong here. */
globalThis.UScamLookup = (() => {
  const text = {
  "en": {
    "title": "Number check results",
    "loading": "Checking the number…",
    "idle": "Search to check a number.",
    "note": "Phone and bank searches send the entered number to an external lookup service. You can also check directly with Semak Mule (PDRM). Links are checked on your device.",
    "local": "Campus reports · includes demo data",
    "none": "No warning signals returned for this number.",
    "found": "Warning signals returned for this number.",
    "disclaimer": "No record does not mean safe. Reports and flags are warning signals, not proof of wrongdoing.",
    "police": "Police reports",
    "verified": "Verified community reports",
    "unverified": "Unverified community reports",
    "spam": "Spam flag",
    "fraud": "Fraud flag",
    "bnm": "BNM alert",
    "score": "Risk score",
    "checked": "Checked",
    "sandbox": "Sandbox sample data",
    "incomplete": "The police check is incomplete. Zero recorded reports does not mean the police found no reports.",
    "statuses": {
      "live": "Live police check",
      "cached": "Cached police check",
      "cached_stale": "Outdated police cache",
      "queued": "Police check queued",
      "unavailable": "Police check unavailable"
    },
    "errors": {
      "not_configured": "Number lookup is temporarily unavailable. Please try again later.",
      "provider_auth": "Number lookup is temporarily unavailable. Please try again later.",
      "provider_access": "Number lookup is temporarily unavailable. Please try again later.",
      "rate_limited": "Lookup limit reached. Please try again later.",
      "invalid_number": "Check the number and selected search type.",
      "timeout": "The lookup took too long. Please try again.",
      "provider_unavailable": "The number could not be checked. Please try again.",
      "network": "Could not reach the lookup service. Check your connection and try again."
    },
    "service": "the lookup service"
  },
  "ms": {
    "title": "Keputusan semakan nombor",
    "loading": "Menyemak nombor…",
    "idle": "Cari untuk menyemak nombor.",
    "note": "Carian telefon dan bank menghantar nombor ke perkhidmatan carian luaran. Anda juga boleh menyemak terus melalui Semak Mule (PDRM). Pautan disemak pada peranti anda.",
    "local": "Laporan kampus · termasuk data demo",
    "none": "Tiada isyarat amaran dikembalikan untuk nombor ini.",
    "found": "Isyarat amaran dikembalikan untuk nombor ini.",
    "disclaimer": "Tiada rekod bukan bermakna selamat. Laporan dan tanda amaran bukan bukti kesalahan.",
    "police": "Laporan polis",
    "verified": "Laporan komuniti disahkan",
    "unverified": "Laporan komuniti belum disahkan",
    "spam": "Tanda spam",
    "fraud": "Tanda penipuan",
    "bnm": "Amaran BNM",
    "score": "Skor risiko",
    "checked": "Disemak",
    "sandbox": "Data contoh sandbox",
    "incomplete": "Semakan polis belum lengkap. Sifar laporan direkodkan tidak bermakna polis tiada laporan.",
    "statuses": {
      "live": "Semakan polis langsung",
      "cached": "Semakan polis dicache",
      "cached_stale": "Cache polis lama",
      "queued": "Semakan polis dalam giliran",
      "unavailable": "Semakan polis tidak tersedia"
    },
    "errors": {
      "not_configured": "Carian nombor tidak tersedia buat sementara waktu. Cuba lagi kemudian.",
      "provider_auth": "Carian nombor tidak tersedia buat sementara waktu. Cuba lagi kemudian.",
      "provider_access": "Carian nombor tidak tersedia buat sementara waktu. Cuba lagi kemudian.",
      "rate_limited": "Had carian dicapai. Cuba lagi kemudian.",
      "invalid_number": "Semak nombor dan jenis carian.",
      "timeout": "Carian mengambil masa terlalu lama. Cuba lagi.",
      "provider_unavailable": "Nombor tidak dapat disemak. Cuba lagi.",
      "network": "Tidak dapat menghubungi perkhidmatan carian. Semak sambungan dan cuba lagi."
    },
    "service": "perkhidmatan carian"
  },
  "zh": {
    "title": "号码查询结果",
    "loading": "正在查询号码…",
    "idle": "搜索以查询号码。",
    "note": "电话和银行账号查询会将号码发送至外部查询服务。您也可以直接使用 Semak Mule (PDRM) 查询。链接在您的设备上检查。",
    "local": "校园举报 · 包含示范数据",
    "none": "此号码未返回警示信号。",
    "found": "此号码返回了警示信号。",
    "disclaimer": "没有记录不代表安全。举报和标记是警示信号，不是违法证据。",
    "police": "警方报案",
    "verified": "已核实的社区举报",
    "unverified": "未核实的社区举报",
    "spam": "骚扰标记",
    "fraud": "诈骗标记",
    "bnm": "BNM 警示",
    "score": "风险评分",
    "checked": "查询时间",
    "sandbox": "沙盒示范数据",
    "incomplete": "警方查询尚未完成。零条已记录报案不代表警方没有相关报案。",
    "statuses": {
      "live": "实时警方查询",
      "cached": "警方查询缓存",
      "cached_stale": "过期警方缓存",
      "queued": "警方查询排队中",
      "unavailable": "警方查询不可用"
    },
    "errors": {
      "not_configured": "号码查询暂时不可用，请稍后重试。",
      "provider_auth": "号码查询暂时不可用，请稍后重试。",
      "provider_access": "号码查询暂时不可用，请稍后重试。",
      "rate_limited": "已达到查询限额，请稍后再试。",
      "invalid_number": "请检查号码及搜索类型。",
      "timeout": "查询响应超时，请重试。",
      "provider_unavailable": "无法查询此号码，请重试。",
      "network": "无法连接查询服务，请检查网络后重试。"
    },
    "service": "查询服务"
  }
};
  let state = null, controller = null, generation = 0;
  const keyOf = number => number ? number.kind + ':' + number.value : '';
  const words = language => text[language] || text.en;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));

  function normalize(raw, kind = 'auto') {
    const value = String(raw || '').trim();
    if (value.length > 4096) return null;
    if ((kind === 'auto' || kind === 'link') && (kind === 'link' || /^h(?:tt|xx)ps?:\/\//i.test(value) || /[a-z\u0080-\uffff]/i.test(value) && value.includes('.'))) {
      const parsed = globalThis.UScamLinkCheck?.parse(value);
      return parsed ? {kind: 'link', value: parsed.host.replace(/^www\./, ''), raw: value} : null;
    }
    if (kind === 'link' || !/^\+?[\d\s().-]+$/.test(value)) return null;
    let digits = value.replace(/\D/g, '');
    if (kind === 'account') return /^\d{6,24}$/.test(digits) ? {kind, value: digits} : null;
    if (digits.startsWith('0060')) digits = digits.slice(2);
    const malaysia = digits.startsWith('60') ? '0' + digits.slice(2) : digits;
    if (kind === 'phone') return /^\d{8,15}$/.test(digits) ? {kind, value: digits.startsWith('60') ? malaysia : digits} : null;
    if (/^01\d{8,9}$/.test(malaysia) || /^0[3-9]\d{7,8}$/.test(malaysia)) return {kind: 'phone', value: malaysia};
    return /^\d{6,24}$/.test(digits) ? {kind: 'account', value: digits} : null;
  }

  async function search(number, update, retry = false) {
    const key = keyOf(number);
    if (state?.key === key && (!retry || state.status === 'loading')) return;
    controller?.abort();
    const current = ++generation;
    if (!number || number.kind === 'link') { state = null; return; }
    controller = new AbortController();
    state = {key, status: 'loading'};
    update();
    try {
      const response = await fetch('/api/penipu-lookup', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({type: number.kind === 'account' ? 'bank' : 'phone', q: number.value}),
        signal: controller.signal,
      });
      const body = await response.json().catch(() => null);
      if (generation !== current) return;
      state = response.ok && body?.source === 'number_lookup'
        ? {key, status: 'done', data: body}
        : {key, status: 'error', error: response.status === 429 ? 'rate_limited' : body?.error || 'provider_unavailable'};
    } catch (error) {
      if (generation !== current || error.name === 'AbortError') return;
      state = {key, status: 'error', error: 'network'};
    }
    update();
  }

  function render(number, language) {
    if (!number) return '';
    if (number.kind === 'link') return globalThis.UScamLinkCheck.render(number.raw || number.value, language);
    const t = words(language), result = state?.key === keyOf(number) ? state : null;
    const title = escape(t.title);
    if (!result || result.status === 'loading') return `<section class="hit none" aria-busy="${!!result}"><h3>${title}</h3><p>${result ? t.loading : t.idle}</p></section>`;
    if (result.status === 'error') return `<section class="hit none" role="status"><h3>${title}</h3><p>${t.errors[result.error] || t.errors.provider_unavailable}</p></section>`;
    const d = result.data;
    const warning = d.police_report_count > 0 || d.verified_report_count > 0 || d.unverified_report_count > 0 || d.spam || d.fraud || d.bnm_alert || (d.risk?.score || 0) > 0;
    const complete = ['live', 'cached'].includes(d.police_report_status);
    const counts = [[t.police, d.police_report_count], [t.verified, d.verified_report_count], [t.unverified, d.unverified_report_count]];
    const stamp = new Date(d.checked_at);
    return `<section class="hit ${warning ? 'bad' : 'none'}"><h3>${title}</h3>
      ${d.sandbox ? `<p><strong>${t.sandbox}</strong></p>` : ''}
      <div class="mono" style="font-weight:700">${escape(d.number)}</div>
      <p>${warning ? t.found : complete ? t.none : t.incomplete}</p>
      <div class="chips">${counts.map(([label, count]) => `<span class="lbl">${label}: <strong>${escape(count)}</strong></span>`).join('')}</div>
      <p class="sm">${t.statuses[d.police_report_status] || t.statuses.unavailable}</p>
      ${!complete && warning ? `<p class="sm">${t.incomplete}</p>` : ''}
      ${d.risk ? `<p><b>${t.score}: ${escape(d.risk.score)}/100 (${escape(d.risk.level)})</b></p>` : ''}
      <div class="chips">${[['spam', t.spam], ['fraud', t.fraud], ['bnm_alert', t.bnm]].filter(([field]) => d[field]).map(([, label]) => `<span class="flag">${label}</span>`).join('')}</div>
      ${d.risk?.reasons?.length ? `<ul>${d.risk.reasons.map(reason => `<li>${escape(reason.replace(/penipu\.my/gi,t.service))}</li>`).join('')}</ul>` : ''}
      <p class="sm">${t.disclaimer}</p>
      ${Number.isNaN(stamp.getTime()) ? '' : `<p class="muted xs">${t.checked}: ${escape(stamp.toLocaleString(language === 'zh' ? 'zh-MY' : language === 'ms' ? 'ms-MY' : 'en-MY', {timeZone: 'Asia/Kuala_Lumpur'}))} MYT</p>`}
    </section>`;
  }
  return {normalize, search, render, words};
})();
