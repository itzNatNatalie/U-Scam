(function(root){
  'use strict';
  const destinations=[
    ['tel:997','help-bank-title','evForm','kena-official','kena-trusted'],
    ['kena-password','help-bank-title','kena-two-step','kena-trusted'],
    ['kena-stop-contact','kena-official','#check','#report'],
    ['kena-stop-contact','ask','#check','kena-trusted']
  ];
  const copy={
    en:{wallet:'Report to your e-wallet',trusted:'Talk to someone you trust',trustedText:'Tell a friend, family member, UTP Security or Student Affairs what happened. Ask them to stay with you while you contact the provider, call 997 or prepare your report. If your account was taken over, warn your contacts through another channel and ask them to ignore requests for money or codes.',guidance:'Protect yourself now',password:'Change your password and sign out other devices',passwordText:'Open the service’s official app or type its known website address yourself. In account or security settings, change the affected password to a unique one and sign out other sessions. Change it on other accounts where you reused it, starting with your email. Use the official account recovery option if you cannot sign in.',twoStep:'Turn on two-step verification',twoStepText:'Open the official app’s account or security settings and enable two-step verification. For WhatsApp: Settings → Account → Two-step verification. Keep recovery codes private and never share verification codes or approve a login you did not request.',stop:'Stop contact and pause any payment',stopText:'End the call or stop replying. Do not send money, passwords, OTPs or documents while under pressure. Save the messages and call details before blocking the sender. Verify the request through a saved contact or an official number you find independently.',link:'Open help'},
    ms:{wallet:'Laporkan kepada e-dompet anda',trusted:'Bercakap dengan orang yang dipercayai',trustedText:'Beritahu rakan, keluarga, Keselamatan UTP atau Hal Ehwal Pelajar tentang kejadian itu. Minta mereka menemani anda semasa menghubungi penyedia, menelefon 997 atau menyediakan laporan. Jika akaun diambil alih, beri amaran kepada kenalan melalui saluran lain supaya mengabaikan permintaan wang atau kod.',guidance:'Lindungi diri sekarang',password:'Tukar kata laluan dan log keluar peranti lain',passwordText:'Buka aplikasi rasmi atau taip sendiri alamat laman yang diketahui. Di tetapan akaun atau keselamatan, tukar kata laluan kepada yang unik dan log keluar sesi lain. Tukar juga akaun lain yang menggunakan kata laluan sama, bermula dengan emel. Guna pemulihan akaun rasmi jika tidak dapat log masuk.',twoStep:'Hidupkan pengesahan dua langkah',twoStepText:'Buka tetapan akaun atau keselamatan dalam aplikasi rasmi dan hidupkan pengesahan dua langkah. WhatsApp: Tetapan → Akaun → Pengesahan dua langkah. Rahsiakan kod pemulihan dan jangan kongsi kod pengesahan atau luluskan log masuk yang tidak diminta.',stop:'Hentikan hubungan dan tangguhkan pembayaran',stopText:'Tamatkan panggilan atau berhenti membalas. Jangan hantar wang, kata laluan, OTP atau dokumen semasa didesak. Simpan mesej dan butiran panggilan sebelum menyekat pengirim. Sahkan melalui kenalan yang disimpan atau nombor rasmi yang dicari sendiri.',link:'Buka panduan'},
    zh:{wallet:'向电子钱包举报',trusted:'找一个信任的人谈谈',trustedText:'把发生的事告诉朋友、家人、UTP 保安部或学生事务处。请他们陪伴您联系服务商、拨打 997 或准备举报资料。如果账号被盗，请通过其他渠道提醒联系人忽略索取钱款或验证码的消息。',guidance:'立即保护自己',password:'更改密码并登出其他设备',passwordText:'打开官方应用，或自行输入已知的官方网站地址。在账号或安全设置中更换为独一无二的密码，并登出其他会话。从电子邮箱开始，更改重复使用该密码的其他账号。如果无法登入，请使用官方账号恢复功能。',twoStep:'开启双重验证',twoStepText:'在官方应用的账号或安全设置中开启双重验证。WhatsApp：设置 → 账号 → 双重验证。妥善保管恢复码，切勿分享验证码或批准非本人发起的登入。',stop:'停止联系，暂停付款',stopText:'挂断电话或停止回复。受到催促时不要发送钱款、密码、验证码或文件。屏蔽对方前先保存消息和通话资料。通过已保存的联系人或自行找到的官方号码确认请求。',link:'查看帮助'}
  };
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function attrs(destination){
    if(destination==='ask')return 'href="#kena" data-kena-ask';
    if(destination.startsWith('tel:'))return `href="${destination}"`;
    if(destination.startsWith('#'))return `href="${destination}" data-go="${destination.slice(1)}"`;
    return `href="#kena" data-kena-target="${destination}"`;
  }
  function step(item,index,tab,lang){
    const c=copy[lang]||copy.en,destination=destinations[tab][index];
    const wallet=destination==='help-bank-title'?`<a class="kena-step-secondary" ${attrs('help-wallet-title')}>${c.wallet} <span aria-hidden="true">↗</span></a>`:'';
    return `<li class="kena-action-step"><div class="stack" style="gap:6px"><h3><a class="kena-step-primary" ${attrs(destination)}>${esc(item[0])} <span aria-hidden="true">↗</span></a></h3><p class="muted">${item[1]}</p>${wallet}</div></li>`;
  }
  function trusted(lang){const c=copy[lang]||copy.en;return `<h3>${c.trusted}</h3><p class="muted">${c.trustedText}</p>`;}
  function guidance(lang){const c=copy[lang]||copy.en;return `<section class="card kena-guidance" aria-labelledby="kena-guidance-title"><h3 id="kena-guidance-title">${c.guidance}</h3>${[['kena-password','password'],['kena-two-step','twoStep'],['kena-stop-contact','stop']].map(([id,key])=>`<details id="${id}" tabindex="-1"><summary>${c[key]}</summary><p class="muted">${c[key+'Text']}</p></details>`).join('')}</section>`;}
  if(root.document)root.document.addEventListener('click',event=>{
    const ask=event.target.closest('[data-kena-ask]');
    if(ask){event.preventDefault();const panel=root.document.getElementById('askPanel');if(panel.hidden)root.document.getElementById('askBtn').click();root.document.querySelector('#askPanel [data-guide-choice]')?.focus();return;}
    const link=event.target.closest('[data-kena-target]');
    if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const target=root.document.getElementById(link.dataset.kenaTarget);
    if(!target)return;
    if(target.tagName==='DETAILS')target.open=true;
    target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'auto'});
  });
  root.UScamKena={step,trusted,guidance};
})(globalThis);
