/* HOSPICE: 지역별 호스피스·완화의료 모달 — 기관 명단은 각 지역 data/hospice.json에서 읽음 */
(function () {
  'use strict';
  const types = ['입원형', '가정형', '자문형'];
  const tagClasses = ['hp-in', 'hp-home', 'hp-con'];
  const regions = new Set(['seongbuk','gyeyang','jeonju','busan-seogu','jeju']);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function phone(p,label) {
    const digits=String(p ?? '').replace(/\D/g,'');
    return digits.length>=7 ? '<a href="tel:'+digits+'">'+esc(p)+'</a>'+(label?' <span class="hp-meta">('+esc(label)+')</span>':'') : '<span class="hp-meta">전화번호 확인 필요</span>';
  }
  function sourceLink(u) {
    try {
      const url=new URL(u);
      if (['https:','http:'].includes(url.protocol)&&['hospice.go.kr','www.hospice.go.kr'].includes(url.hostname)) return '<a href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer">기관 상세 정보 ↗</a>';
    } catch (_) {}
    return '';
  }
  function card(r) {
    const service=types.filter(t=>r.serviceTypes.includes(t));
    const tags=service.map(t=>'<span class="hp-tag '+tagClasses[types.indexOf(t)]+'">'+t+'</span>').join('');
    const tel=[phone(r.phone,r.phoneLabel),...(r.additionalPhones||[]).map(p=>phone(p.phone,p.label))].join(' · ');
    return '<article class="hp-card" data-types="'+esc(service.join(' '))+'"><div class="hp-head"><div><div class="hp-name">'+esc(r.name)+'</div><div class="hp-meta">'+esc(r.district)+' · '+esc(r.institutionType)+'</div></div></div><div class="hp-tags">'+tags+'</div><div class="hp-links">'+tel+sourceLink(r.sourceUrl)+'</div></article>';
  }
  function listMarkup(data) {
    if (!Array.isArray(data.records) || !data.records.every(r=>r.name&&Array.isArray(r.serviceTypes)&&typeof r.local==='boolean')) throw new Error('Invalid hospice list');
    const local=data.records.filter(r=>r.local),other=data.records.filter(r=>!r.local);
    let result='<h4>'+esc(data.localLabel)+' · '+local.length+'개 기관</h4>';
    result += local.length ? '<div class="hp-list">'+local.map(card).join('')+'</div>' : '<p class="hp-intro">제공된 명단에서 관내 소재 기관은 확인되지 않았습니다. 아래 같은 시·도 내 기관에 문의하세요.</p>';
    if(other.length) {
      const title=data.provinceLabel+(local.length?' 내 다른 지역':' 기관');
      result += '<details'+(!local.length?' open':'')+'><summary>'+esc(title)+' · '+other.length+'개 기관</summary><div class="hp-filter"><label>서비스 유형 <select aria-label="서비스 유형 선택"><option value="">전체 유형</option>'+types.map(t=>'<option value="'+t+'">'+t+'</option>').join('')+'</select></label><output aria-live="polite">'+other.length+'개 기관</output></div><div class="hp-list hp-other">'+other.map(card).join('')+'</div></details>';
    }
    return result;
  }
  function notesMarkup(data) {
    return '<p class="hp-note">자료 조회일: '+esc(String(data.sourceDate||'확인 필요').replace(/-/g,'.'))+' · 제공된 전문기관 명단 기준. 실제 신규 접수, 병상, 이용 대상 및 가정형 방문 가능 지역은 기관에 직접 확인하세요.</p>'+ (Array.isArray(data.notes)?data.notes.map(n=>'<p class="hp-note">'+esc(n)+'</p>').join(''):'');
  }
  function attachFilter(container) {
    const select=container.querySelector('select');
    if(!select) return;
    select.addEventListener('change',function(){
      const details=select.closest('details');
      let n=0;
      details.querySelectorAll('.hp-card').forEach(c=>{c.hidden=select.value!==''&&!c.dataset.types.split(' ').includes(select.value);if(!c.hidden)n++;});
      details.querySelector('output').textContent=n+'개 기관';
    });
  }
  function load() {
    const container=document.querySelector('#mBody [data-hospice-list]');
    if(!container||container.dataset.loading||!regions.has(container.dataset.hospiceList)) return;
    container.dataset.loading='1';
    fetch('/'+container.dataset.hospiceList+'/data/hospice.json',{cache:'no-cache'})
      .then(r=>{if(!r.ok)throw new Error('List unavailable');return r.json();})
      .then(data=>{
        if(!container.isConnected)return;
        container.innerHTML=listMarkup(data);
        const notes=container.closest('.hp').querySelector('[data-hospice-notes]');
        if(notes)notes.innerHTML=notesMarkup(data);
        attachFilter(container);
      })
      .catch(()=>{
        if(!container.isConnected)return;
        container.innerHTML='<p class="hp-note">기관 명단을 불러오지 못했습니다. 아래 중앙호스피스센터에서 확인해주세요. 창을 닫고 다시 열면 재시도합니다.</p>';
      });
  }
  const body=document.getElementById('mBody');
  if(body){new MutationObserver(load).observe(body,{childList:true});load();}
})();
