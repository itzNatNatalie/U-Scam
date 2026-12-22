(function (root) {
  'use strict';
  const bank = (name, phone, href, action) => ({name, phones: [phone], href, action});
  const banks = [
    bank('Maybank','03-5891 4744','https://www.maybank2u.com.my/maybank2u/malaysia/en/personal/frequent_queries/scam-awareness/report-scam.page','Report a scam'),
    bank('CIMB','03-6204 7788','https://www.cimb.com.my/en/personal/help-support/security-and-fraud/security-and-fraud-awareness/reporting-instructions-personal.html','How to report'),
    bank('Public Bank','03-2177 3555','https://apply.pbebank.com/ReportFraudScam','Report fraud'),
    bank('RHB','03-9206 8118','https://www.rhbgroup.com/others/fraud-awareness/FAQ/Online-Banking/index.html','Reporting help'),
    bank('Hong Leong Bank','03-7626 8899','https://www.hlb.com.my/en/personal-banking/help-support/general-faq/report-a-scam-fraud.html','Report scam or fraud'),
    bank('AmBank','03-2178 3188','https://www.ambankgroup.com/policies/security-alert/protect-yourself','Protect yourself'),
    bank('Bank Islam','03-2690 0900','https://www.bankislam.com/wp-content/uploads/FAQ-New-Safety-Measures-1.pdf','Security guidance (PDF)'),
    bank('Bank Rakyat','1-300-80-2273','https://www.bankrakyat.com.my/portal-main/article/customer-service','Customer service'),
    bank('BSN','03-2613 1900','https://www.bsn.com.my/page/call-us','Call us'),
    bank('Affin Bank','03-8230 2222','https://www.affinalways.com/en/security-awareness','Security awareness'),
    bank('OCBC Malaysia','03-8317 5000','https://www.ocbc.com.my/personal-banking/help-and-support/general','Help and support'),
    bank('UOB Malaysia','03-2612 8100','https://www.uob.com.my/default/scam-awareness.page','Scam awareness'),
    bank('HSBC Malaysia','03-8800 7420','https://www.hsbc.com.my/contact/','Contact'),
    bank('Standard Chartered Malaysia','03-7849 6888','https://www.sc.com/my/cybersecurity/','Report fraud')
  ];
  const wallets = [
    {name:"Touch ’n Go eWallet",href:'https://www.tngdigital.com.my/policies/unauthorised-transaction-report/',action:'Report unauthorised transaction'},
    {name:'Boost',href:'https://support.myboost.co/hc/en-us/requests/new',action:'eWallet report form',note:'Boost Bank',phones:[['Fraud','03-8658 3033'],['General','03-8658 3000']],extra:{href:'https://myboostbank.co/contact-us',action:'Boost Bank support'}},
    {name:'ShopeePay',href:'https://help.shopee.com.my/portal/4/article/126828',action:'Reporting help'},
    {name:'GrabPay',href:'https://help.grab.com/passenger/en-my/115005277227-I-dont-recognise-a-charge',action:'Report unrecognised charge'},
    {name:'RYT / YTL Bank',href:'https://support.rytbank.my/submit-ticket',action:'Submit a ticket'},
    bank('BigPay','1300-13-3388','https://bigpaysupport.zendesk.com/hc/en-us/articles/7080575478669--Transaction-Help-I-don-t-recognize-this-merchant','Transaction help')
  ];
  const telcos = [
    {name:'Maxis',href:'https://www.maxis.com.my/en/bewareofscams/',action:'Beware of scams'},
    {name:'CelcomDigi',phones:[['Celcom','019-601 1111'],['Digi','016-221 1800']],href:'https://corporate.celcomdigi.com/news/pelanggan-celcomdigi-boleh-melaporkan-kes-scam-dengan-mudah',action:'Lapor kes scam'},
    {name:'U Mobile',href:'https://www.u.com.my/en/personal/support/important-notices/18-december-2025',action:'Important notice'},
    {name:'Yes',href:'https://www.yes.my/support/contact-us',action:'Contact Yes'},
    {name:'Tune Talk',href:'https://www.tunetalk.com/support/help-centre/',action:'Help centre'},
    bank('ONEXOX','1300-888-010','https://onexox.my/hubungi-kami','Hubungi kami')
  ];
  const regulators = [
    {...bank('MCMC','1800-188-030','https://aduan.mcmc.gov.my/','aduan.mcmc.gov.my'),description:['Calls, SMS, social media and online content','Panggilan, SMS, media sosial dan kandungan dalam talian','电话、短信、社交媒体和网上内容']},
    {name:'Bank Negara Malaysia',href:'https://www.bnm.gov.my/contact-us/lodge-complaint',action:'Lodge a complaint',description:['Unresolved bank or e-wallet complaints. Contact your provider’s complaints unit first.','Aduan bank atau e-dompet yang belum selesai. Hubungi unit aduan penyedia anda dahulu.','未解决的银行或电子钱包投诉。请先联系服务商的投诉部门。']},
    {...bank('TTPM','1-800-88-9811','https://ttpm.kpdn.gov.my/','ttpm.kpdn.gov.my'),description:['Consumer claims tribunal','Tribunal Tuntutan Pengguna','消费者索赔仲裁庭']}
  ];
  const copy = {
    en:{heading:'Your next reports',intro:'Contact the providers involved and keep your report reference numbers.',done:'Mark as done',completed:'Done',saved:'Checklist saved on this device. You still need to contact each provider yourself.',search:'Find your bank',placeholder:'Search bank name…',empty:'No matching bank. Try another name or use the number on the back of your card.',bank:['Act quickly','Report to your bank','Tell your bank it was fraud and ask them to freeze or dispute the transaction. Use the number below or the one on the back of your card.'],wallet:['If you paid by e-wallet','Report to your e-wallet','If money left through an e-wallet, report it in the app or with the provider’s form.'],telco:['Helps block the number','Report the calls or SMS to your telco','Report the scam number to your mobile provider so it can be investigated and blocked for others.'],escalate:['If you don’t hear back','Escalate if nobody helps','If your bank, e-wallet or telco doesn’t respond properly, you can complain to the relevant regulator.']},
    ms:{heading:'Laporan seterusnya',intro:'Hubungi penyedia yang terlibat dan simpan nombor rujukan laporan anda.',done:'Tandakan selesai',completed:'Selesai',saved:'Senarai disimpan pada peranti ini. Anda masih perlu menghubungi setiap penyedia sendiri.',search:'Cari bank anda',placeholder:'Cari nama bank…',empty:'Tiada bank sepadan. Cuba nama lain atau gunakan nombor di belakang kad anda.',bank:['Bertindak segera','Laporkan kepada bank anda','Beritahu bank bahawa transaksi itu penipuan dan minta transaksi dibekukan atau dipertikaikan. Gunakan nombor di bawah atau di belakang kad anda.'],wallet:['Jika bayar melalui e-dompet','Laporkan kepada e-dompet anda','Jika wang keluar melalui e-dompet, laporkan dalam aplikasi atau borang penyedia.'],telco:['Bantu sekat nombor','Laporkan panggilan atau SMS kepada telco','Laporkan nombor scam kepada penyedia mudah alih anda supaya ia boleh disiasat dan disekat.'],escalate:['Jika tiada maklum balas','Buat aduan lanjut jika tiada bantuan','Jika bank, e-dompet atau telco tidak memberi maklum balas sewajarnya, adukan kepada pengawal selia yang berkaitan.']},
    zh:{heading:'接下来可以举报',intro:'联系相关服务商，并保留举报参考编号。',done:'标记为已完成',completed:'已完成',saved:'清单保存在此设备上。您仍需亲自联系各服务商。',search:'查找您的银行',placeholder:'搜索银行名称…',empty:'没有匹配的银行。请尝试其他名称，或拨打银行卡背面的号码。',bank:['尽快行动','向银行举报','告诉银行这是一笔诈骗交易，并要求冻结或提出交易争议。请拨打下方号码或银行卡背面的号码。'],wallet:['如果通过电子钱包付款','向电子钱包举报','如果款项通过电子钱包转出，请在应用内或通过服务商表格举报。'],telco:['帮助拦截诈骗号码','向电信公司举报电话或短信','向您的电信公司举报诈骗号码，以便调查并拦截，保护其他人。'],escalate:['如果没有收到回复','未获协助时进一步投诉','如果银行、电子钱包或电信公司未妥善回应，可向相关监管机构投诉。']}
  };
  const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = 'uscam-help-checklist-v1';
  function readDone() {try {const value=JSON.parse(root.localStorage.getItem(key));return value && typeof value==='object' && !Array.isArray(value)?value:{};} catch {return {};}}
  function phoneLink(value) {const n=value.replace(/\D/g,''); return 'tel:'+(n.startsWith('0')?'+60'+n.slice(1):n);}
  const external = (href,label) => `<a class="help-action" href="${escape(href)}" target="_blank" rel="noopener noreferrer">${escape(label)} <span aria-hidden="true">↗</span></a>`;
  function cards(items,lang) {
    const locale=['en','ms','zh'].indexOf(lang);
    return items.map(item=>`<article class="help-provider"><h4>${escape(item.name)}</h4>${item.description?`<p class="muted sm">${escape(item.description[locale])}</p>`:''}${item.note?`<p class="help-phone-note">${escape(item.note)}</p>`:''}<div class="help-phones">${(item.phones||[]).map(phone=>{const [label,value]=Array.isArray(phone)?phone:['',phone];return `<a href="${phoneLink(value)}">${label?`<span class="muted sm">${escape(label)}: </span>`:''}${escape(value)}</a>`;}).join('')}</div>${external(item.href,item.action)}${item.extra?external(item.extra.href,item.extra.action):''}</article>`).join('');
  }
  function render(lang='en') {
    if(!copy[lang]) lang='en';
    const c=copy[lang], done=readDone();
    return `<div class="help-directory" data-help-lang="${lang}"><div class="help-directory-intro"><h2>${c.heading}</h2><p class="muted">${c.intro}</p><p class="muted sm">${c.saved}</p></div>${[['bank',banks],['wallet',wallets],['telco',telcos],['escalate',regulators]].map(([id,items])=>`<section class="card help-section${done[id]?' help-complete':''}" aria-labelledby="help-${id}-title"><div class="help-section-top"><div><span class="eyebrow">${c[id][0]}</span><h3 id="help-${id}-title">${c[id][1]}</h3></div><label class="help-done"><input type="checkbox" data-help-done="${id}" aria-label="${escape(c.done+': '+c[id][1])}" ${done[id]?'checked':''}><span>${done[id]?c.completed:c.done}</span></label></div><p class="help-description muted">${c[id][2]}</p>${id==='bank'?`<label class="f help-search"><span>${c.search}</span><input type="search" data-help-bank-search placeholder="${c.placeholder}" autocomplete="off" aria-controls="help-bank-list"></label>`:''}<div class="help-provider-grid" ${id==='bank'?'id="help-bank-list"':''}>${cards(items,lang)}</div>${id==='bank'?'<p class="help-search-status muted sm" role="status" aria-live="polite"></p>':''}</section>`).join('')}</div>`;
  }
  if(root.document) {
    root.document.addEventListener('input',event=>{
      if(!event.target.matches('[data-help-bank-search]'))return;
      const directory=event.target.closest('.help-directory'), lang=directory.dataset.helpLang;
      const query=event.target.value.trim().toLocaleLowerCase();
      const results=banks.filter(item=>item.name.toLocaleLowerCase().includes(query));
      directory.querySelector('#help-bank-list').innerHTML=cards(results,lang);
      directory.querySelector('.help-search-status').textContent=results.length?'':copy[lang].empty;
    });
    root.document.addEventListener('change',event=>{
      if(!event.target.matches('[data-help-done]'))return;
      const input=event.target, state=readDone();
      state[input.dataset.helpDone]=input.checked;
      try {root.localStorage.setItem(key,JSON.stringify(state));}catch{}
      input.closest('.help-section').classList.toggle('help-complete',input.checked);
      const c=copy[input.closest('.help-directory').dataset.helpLang];
      input.nextElementSibling.textContent=input.checked?c.completed:c.done;
    });
  }
  root.UScamHelp={render};
})(globalThis);
