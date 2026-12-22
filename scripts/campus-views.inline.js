let expandedAlertGroups=new Set(),guideChoice="",guideOpener=null;
function campusGroupHTML(group,index){
 const c=UScamCampus.copy(LANG),tr=group.tr;
 const id=tr?"t-"+tr.id:"category-"+group.cat;
 const title=tr?loc(tr.n):loc(CATS[group.cat])||c.other;
 const platforms=[...new Set(group.stories.map(s=>platName(s.pl)))];
 const languages=[...new Set(group.stories.map(s=>loc(LANGN[s.lg])))];
 const isOpen=expandedAlertGroups.has(id)||group.stories.some(s=>s.id===openStory);
 return `<article class="campus-alert-group" id="${esc(id)}"><div class="alert-group-heading"><div class="stack" style="gap:8px"><div class="row"><span class="lbl">${esc(loc(CATS[group.cat]))}</span><span class="muted xs">${group.stories.length} ${LANG==="en"&&group.stories.length===1?"related story":c.related}</span></div><h2>${esc(title)}</h2>${tr?`<p class="moral">${esc(loc(tr.m))}</p><p class="muted">${esc(loc(tr.d))}</p>`:""}</div>${mascot(index%2?"shock":"hi",66)}</div><p class="muted sm">${esc(platforms.join(" · "))} · ${esc(languages.join(" · "))}</p>${tr?`<details class="alert-safety"><summary>${c.safety}</summary><div class="grid2"><div><h3>${t("rf")}</h3><ul>${loc(tr.f).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div><h3>${t("todo")}</h3><ul>${loc(tr.t).map(x=>`<li>${x}</li>`).join("")}</ul></div></div></details>`:""}<details class="alert-related" data-alert-group="${esc(id)}" ${isOpen?"open":""}><summary>${group.stories.length} ${LANG==="en"&&group.stories.length===1?"related story":c.related}<span aria-hidden="true">↓</span></summary><div class="grid2">${group.stories.map(storyCard).join("")}</div></details></article>`;
}
V.alerts=()=>{
 const c=UScamCampus.copy(LANG),query=F.q.trim().toLowerCase();
 let stories=allStories().filter(s=>{
  const x=storyText(s),tr=TRENDS.find(tr=>tr.id===s.tr);
  const hay=[x.t,x.s,x.b,loc(CATS[s.cat]),tr?loc(tr.n):"",tr?loc(tr.d):"",...(s.tags||[]).map(key=>loc(TAGS[key]))].join(" ").toLowerCase();
  return (!query||hay.includes(query))&&(!F.tag||(s.tags||[]).includes(F.tag))&&(!F.pl||s.pl===F.pl)&&(!F.lg||s.lg===F.lg)&&(!F.cat||s.cat===F.cat)&&(!F.ar||s.ar===F.ar);
 }).sort((a,b)=>b.createdAt-a.createdAt);
 const groups=new Map();
 for(const story of stories){const tr=TRENDS.find(tr=>tr.id===story.tr),key=tr?tr.id:"category-"+story.cat;if(!groups.has(key))groups.set(key,{tr,cat:story.cat,stories:[]});groups.get(key).stories.push(story);}
 const filter=(key,label,options,format)=>`<label class="f"><span>${label}</span><select data-filter="${key}"><option value="">${c.all}</option>${Object.keys(options).map(value=>`<option value="${value}" ${F[key]===value?"selected":""}>${esc(format?format(value):loc(options[value]))}</option>`).join("")}</select></label>`;
 return `<section class="alerts-hero"><div class="stack" style="gap:14px"><span class="eyebrow">UTP · ${c.alerts}</span><h1>${c.headline}</h1><p class="muted">${c.description}</p><p class="hero-tagline"><strong>&ldquo;${c.tagline}&rdquo;</strong></p></div>${mascot("hi",130)}</section><section class="alerts-section-heading" aria-labelledby="campus-alerts-heading"><div class="stack" style="gap:8px"><h2 id="campus-alerts-heading">${c.alerts}</h2><p class="muted">${c.intro}</p></div><div class="row"><span class="alert-stat"><b>${groups.size}</b> ${LANG==="en"&&groups.size===1?"scam pattern":c.groups}</span><span class="alert-stat"><b>${stories.length}</b> ${c.stories}</span></div></section><div class="alerts-search card"><div class="search"><input id="teaQ" type="search" value="${esc(F.q)}" placeholder="${c.search}" aria-label="${c.search}"><button class="btn brand" id="teaGo">${t("search")}</button></div><div class="alerts-filter-grid">${filter("cat",t("fl_cat"),CATS)}${filter("pl",t("fl_plat"),PLATS,platName)}${filter("lg",t("fl_lang"),LANGN)}${filter("ar",t("fl_area"),AREAS)}</div><div class="row" style="justify-content:space-between"><p class="muted xs">${c.grouped}</p>${F.q||F.tag||F.cat||F.pl||F.lg||F.ar?`<button class="readmore" data-alert-reset>${c.reset}</button>`:""}</div></div><div class="campus-alerts">${groups.size?[...groups.values()].map(campusGroupHTML).join(""):`<p class="card muted" role="status">${t("tea_none")}</p>`}</div>`;
};
function renderChrome(){
 const c=UScamCampus.copy(LANG);
 document.documentElement.lang=LANG==="zh"?"zh-Hans":LANG;
 document.querySelectorAll("[data-i18n]").forEach(el=>el.innerHTML=t(el.dataset.i18n));
 document.querySelectorAll("[data-lang]").forEach(button=>button.setAttribute("aria-pressed",button.dataset.lang===LANG));
 $("logoMascot").innerHTML=mascot("hi",38);
 $("fgrid").innerHTML=`<div class="stack"><a class="logo" href="#alerts" data-go="alerts">${mascot("hi",38)}<span class="word"><b>U</b>-Scam</span></a><p class="muted sm">${t("quote")}</p></div><div class="footer-simple"><a href="#about" data-go="about">${c.about}</a><a href="#about" data-go="about" data-anchor="privacy">${c.privacy}</a><button class="readmore" data-guide-open>${c.guide}</button></div>`;
 $("disc").innerHTML=`<p>${t("disc1")}</p><p>${t("disc2")}</p>`;
 if(!$("askPanel").hidden)renderAsk();
}
function renderAsk(){
 const panel=$("askPanel");panel.innerHTML=UScamCampus.guide(LANG,guideChoice);
 panel.setAttribute("role","dialog");panel.setAttribute("aria-labelledby","guide-title");
}
function closeGuide(){
 $("askPanel").hidden=true;$("askBtn")?.setAttribute("aria-expanded","false");
 if(guideOpener&&document.contains(guideOpener))guideOpener.focus();
}
document.addEventListener("toggle",event=>{const element=event.target;if(element.matches?.("[data-alert-group]")){if(element.open)expandedAlertGroups.add(element.dataset.alertGroup);else expandedAlertGroups.delete(element.dataset.alertGroup);}},true);
