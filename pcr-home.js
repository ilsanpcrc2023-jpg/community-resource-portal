


/* 환자 욕구별 탐색: 원본 포털 모달, 민간 자원, 기관 목록을 연결합니다. */
const PCR_CATS = [["meal","🍚","식사·영양","도시락, 무료급식, 영양지원",["meal","ic_nutrition","ic_ondol_kkureomi"],["고양시 푸드뱅크","고양시 푸드마켓","노인 무료급식소","도시락 배달","일산종합사회복지관"]],["medical","🩺","의료·방문진료","왕진, 방문간호, 재택의료",["visit_health","bath","polypharmacy","ic_homecare","hospice"],[],["homecare","visiting-nursing"]],["daily","🤝","가사·일상생활","방문요양, 긴급돌봄, 가사지원",["visiting","daycare","emergency_care","care_sos","ic_caregiver","ic_ondol_saenghwal"],["고양시 방문요양 기관 목록"]],["mobility","🚐","이동·병원동행","이동지원, 병원 동행",["transport","ic_ondol_donghaeng"],["고양시자원봉사센터"]],["finance","💳","의료비·경제지원","생계지원, 의료급여, 후원",["energy","ic_casemanage"],["사랑의열매","고양시사회복지협의회","한국사회복지공동모금회","굿네이버스"]],["rehab","💪","재활·운동","노쇠 예방, 보장구, 운동",["ic_ondol_nosoe","ic_ondol_naegungang","equip_rental","welfare_tool"]],["cognition","🧩","치매·인지","치매관리, 주야간보호",["dementia","daycare","visit_health"]],["housing","🏡","주거·안전","낙상예방, 주거 개선, 안전확인",["housing","ic_housing","elderly_check","ic_ondol_gonggan","ic_ondol_ansim","ic_ondol_onbell","ic_ondol_house"]],["social","💬","정서·사회참여","정신건강, 말벗, 사회활동",["mental","ic_mental","ic_ondol_seoro","ic_ondol_friends"],["고양시자원봉사센터","일산종합사회복지관","고양시원당종합사회복지관","고양YMCA"]]];
const PCR_TAB_NAMES = {'homecare':['재택의료·방문진료 기관','재택의료센터와 방문진료 참여의원','왕진 재택 의료 방문진료'], 'visiting-nursing':['방문간호 기관','노인장기요양보험 방문간호기관','방문간호 간호센터 상처 간호'], 'apply':['서비스 신청','장기요양 및 복지서비스 신청 안내','장기요양 등급 신청 복지로 정부24'], 'pilot':['일차의료 혁신 시범사업','운영지침 및 참여의원','일차의료 사업 참여의원']};
let pcrShown = 12, pcrMatches = [];
const pcrNorm=(s)=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[·・\-–/]/g,'');
function pcrGoTab(tab){
  if(!document.getElementById('tab-'+tab)) return;
  switchTab(tab,document.querySelector('.tab-btn[data-tab="'+tab+'"]'));
}
function pcrGoSection(tab,id){pcrGoTab(tab);setTimeout(()=>{const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:"smooth",block:"center"});}},320);}
function pcrGoPrivate(node){
  pcrGoTab('private');
  setTimeout(()=>{node.scrollIntoView({behavior:'smooth',block:'center'});node.classList.add('pcr-highlight');setTimeout(()=>node.classList.remove('pcr-highlight'),3000)},300);
}
function pcrGoHome(name){
  pcrGoTab('homecare');
  const el=document.getElementById('hc-search-input');
  if(el){el.value=name;hcSearch(name);}
}

function pcrPlain(markup){const n=document.createElement('div');n.innerHTML=markup||'';return n.textContent||'';}
function pcrEsc(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function pcrOpenOfficial(r){
  const row=(k,v)=>'<div class="info-row"><div class="info-label">'+pcrEsc(k)+'</div><div class="info-val">'+v+'</div></div>';
  const tel=r.tel.map(x=>'<a href="tel:'+pcrEsc(x)+'">'+pcrEsc(x)+'</a>').join(' · ');
  const sources='<div class="pcr-source-list">'+r.sources.map(x=>'<a href="'+pcrEsc(x.url)+'" target="_blank" rel="noopener">'+pcrEsc(x.name)+' ↗</a>').join('')+'</div>';
  document.getElementById('mTitle').textContent=r.title;
  document.getElementById('mSub').textContent=r.scope+' · 공식 웹자료 확인 '+r.verifiedAt;
  document.getElementById('mBody').innerHTML=row('지원 내용',pcrEsc(r.desc))+row('대상/조건',pcrEsc(r.target))+row('신청·상담',pcrEsc(r.apply))+(tel?row('공식 문의',tel):'')+(r.note?row('확인 필요',pcrEsc(r.note)):'')+row('공식 출처',sources)+row('확인 상태',pcrEsc(r.verifiedBy)+'<br>실제 제공기관, 신규 신청 가능 여부, 비용 및 개인별 지원 자격은 현장 문의 후 확정');
  document.getElementById('modalOverlay').classList.add('open');document.body.style.overflow='hidden';
}
const pcrOfficial=PCR_OFFICIAL.map((r,i)=>({id:'official-'+i,title:r.title,desc:r.desc,kind:r.scope==='전국 공통'?'전국 공통 공식 안내':'공식자료 확인',official:true,common:r.scope==='전국 공통',cats:r.cats,needle:r.title+' '+r.desc+' '+r.keywords,action:()=>pcrOpenOfficial(r)}));
function pcrPrivateCats(title){
  const ids=[];
  if(/푸드|급식|도시락|식사/.test(title))ids.push('meal');
  if(/복지관|자원봉사|YMCA/.test(title))ids.push('social','daily');
  if(/모금회|사랑의열매|사회복지협의회|후원|굿네이버스/.test(title))ids.push('finance');
  if(/보장구|복지용구/.test(title))ids.push('rehab');
  if(/장기요양기관|방문요양 기관/.test(title))ids.push('daily');
  return ids;
}
const pcrPrivate=[...document.querySelectorAll('#tab-private .priv-item, #tab-private .info-row')].map((node,i)=>{
  const title=(node.querySelector('.priv-item-name')||node.querySelector('.info-label'))?.textContent.trim();
  const desc=(node.querySelector('.priv-item-desc')||node.querySelector('.info-val'))?.textContent.trim();
  if(!title||/전국 공통|현재 상태|확인 필요/.test(title)||(!desc))return null;
  return {id:'private-'+i,title,desc:'기존 민간 자원 정보 · 실제 지원 항목 확인 필요',kind:'기존 등록',cats:pcrPrivateCats(title),needle:title,action:()=>pcrGoPrivate(node)};
}).filter(Boolean);
const pcrModalAliases={meal:'식사 배달 도시락 무료급식 결식',ic_nutrition:'식사 도시락 영양',transport:'이동 병원 동행 교통',ic_ondol_donghaeng:'병원 동행 이동',ic_ondol_saenghwal:'가사 식사 이동 동행 일상',equip_rental:'보장구 휠체어 보행기 목발 지팡이 대여',welfare_tool:'복지용구 휠체어 보행기 대여',dementia:'치매검사 기억력',bath:'방문간호 방문목욕',visiting:'방문요양 가사 지원',housing:'안전 낙상 주거환경 손잡이'};
const pcrModalKeys=[...new Set(PCR_CATS.flatMap(c=>c[4]))];
const pcrResource=pcrModalKeys.filter(key=>modals[key]).map(key=>{
  const d=modals[key],plain=pcrPlain(d.body);
  return {id:key,title:d.title,desc:d.sub+(plain.includes('확인 필요')?' · 일부 확인 필요':''),kind:'기존 서비스 안내',needle:d.title+' '+d.sub+' '+(pcrModalAliases[key]||''),action:()=>openModal(key)};
});
const pcrGetTabs=()=>Object.entries(PCR_TAB_NAMES).map(([id,a])=>({id:'tab-'+id,title:a[0],desc:a[1]+((id==='visiting-nursing'&&!VN_DATA?.centers?.length)||(id==='homecare'&&HC_DATA.clinics.length===0)?' · 지역 기관 명단 확인 중':''),kind:'기관·업무 메뉴',needle:a.join(' '),action:()=>pcrGoTab(id)}));
const pcrGetInstitutions=()=>[
  ...HC_DATA.clinics.filter(c=>c.visit==='verified').map(c=>({id:'hc-'+c.id,title:c.name,desc:c.district+' · '+(c.program==='ltc'?'재택의료센터':'방문진료 시범사업')+' · 기존 등록',kind:'재택의료 기관',needle:c.name+' '+c.district+' '+c.address+' '+c.specialty,action:()=>pcrGoHome(c.name)})),
  ...(PC_DATA?.clinics||[]).filter(c=>!['미개시','미운영','중단'].includes(c.status)).map(c=>({id:'pc-'+c.id,title:c.name,desc:(c.district||'')+' · 일차의료 혁신 참여의원 (방문진료 여부 별도 확인)',kind:'참여의원',needle:c.name+' '+c.district+' '+c.address+' '+c.specialty,action:()=>{pcrGoTab('pilot');pcOpenDetail(c.id)}})),
  ...(VN_DATA?.centers||[]).map(c=>({id:'vn-'+c.id,title:c.name,desc:c.district+' · 방문간호 · 기존 등록',kind:'방문간호 기관',needle:c.name+' '+c.district+' '+c.address+' 방문간호',action:()=>{pcrGoTab('visiting-nursing');vnOpenDetail(c.id)}}))
];
const pcrGetAll=()=>[...pcrOfficial,...pcrResource,...pcrPrivate,...pcrGetTabs(),...pcrGetInstitutions()];
const pcrDedupe=(items)=>[...new Map(items.map(x=>[x.id,x])).values()];
function pcrForCat(c){
  return pcrDedupe([...pcrOfficial.filter(x=>x.cats.includes(c[0])),...(c[6]||[]).flatMap(tab=>pcrGetTabs().filter(x=>x.id==='tab-'+tab)), ...c[4].flatMap(id=>pcrResource.filter(x=>x.id===id)), ...pcrPrivate.filter(x=>x.cats.includes(c[0]))]);
}
function pcrOfficialList(){
  document.getElementById('pcr-query').value='';
  document.querySelectorAll('[data-pcr-cat]').forEach(b=>b.setAttribute('aria-pressed','false'));
  pcrDisplay('공식자료 확인 자원',pcrOfficial);document.getElementById('pcr-results').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function pcrSelectCat(id){
  const c=PCR_CATS.find(x=>x[0]===id);if(!c)return;
  document.getElementById('pcr-query').value='';
  document.querySelectorAll('[data-pcr-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pcrCat===id)));
  pcrDisplay(c[2],pcrForCat(c));
}
const pcrAliases={meal:'식사 도시락 급식 밥 영양 식품 식사배달 푸드뱅크',medical:'왕진 방문진료 방문간호 병원 의료 재택의료 상처 욕창 약물 건강관리',daily:'가사 청소 일상생활 요양 돌봄 목욕 집안일 장기요양 간병',mobility:'이동 병원동행 동행 교통 택시 외출',finance:'의료비 병원비 돈 비용 경제 생계 긴급복지 후원 의료급여 에너지',rehab:'재활 운동 보행 노쇠 휠체어 보장구 복지용구 지팡이 워커',cognition:'치매 인지 기억력 치매검사 주야간보호',housing:'주거 집 안전 낙상 고독사 독거 안전확인 손잡이 안심벨',social:'우울 정서 마음 정신건강 말벗 외로움 사회활동 친구'};
function pcrSearch(q){
  const cleaned=q.trim();if(!cleaned){pcrReset();return;}
  document.querySelectorAll('[data-pcr-cat]').forEach(b=>b.setAttribute('aria-pressed','false'));
  const terms=cleaned.split(/\s+/).map(pcrNorm).filter(Boolean),whole=pcrNorm(cleaned);
  const match=(s)=>terms.every(t=>pcrNorm(s).includes(t))||pcrNorm(s).includes(whole);
  const all=pcrGetAll();
  const exact=all.filter(x=>match(x.title));
  const groups= PCR_CATS.filter(c=>match(c[2]+' '+c[3]+' '+(pcrAliases[c[0]]||''))).flatMap(pcrForCat);
  const other=all.filter(x=>match(x.needle));
  const direct=pcrDedupe([...exact.filter(x=>x.official),...other.filter(x=>x.official),...exact.filter(x=>!x.official),...other.filter(x=>!x.official)]);pcrDisplay('“'+cleaned+'” '+(direct.length?'검색':'관련 분야 참고'),direct.length?direct:pcrDedupe(groups));
}
function pcrDisplay(label,items){
  pcrMatches=items;pcrShown=12;
  const box=document.getElementById('pcr-results');box.hidden=false;
  document.getElementById('pcr-result-label').textContent=label+' · '+items.length+'건';
  pcrRenderResults();
}
function pcrRenderResults(){
  const list=document.getElementById('pcr-result-list');list.replaceChildren();
  if(!pcrMatches.length){const p=document.createElement('p');p.className='pcr-empty';p.textContent='일치하는 자원이 없습니다. 다른 검색어 또는 욕구별 분야를 선택해 주세요.';list.append(p);}
  for(const r of pcrMatches.slice(0,pcrShown)){
    const el=document.createElement('div');el.className='pcr-result'+(r.official?' is-official':'');
    const content=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('small'),btn=document.createElement('button');
    title.textContent=r.title;desc.textContent=r.kind+(r.desc?' · '+r.desc:'');const status=document.createElement('span');status.className='pcr-result-status'+(r.official?(r.common?' common':''):' old');status.textContent=r.official?(r.common?'전국 공통 · 공식':'지역 · 공식 웹 확인'):'기존 자료 · 연계 전 확인';content.append(status,title,desc);
    btn.type='button';btn.textContent='상세 보기 ›';btn.setAttribute('aria-label',r.title+' 상세 보기');btn.addEventListener('click',r.action);el.append(content,btn);list.append(el);
  }
  document.getElementById('pcr-more').hidden=pcrMatches.length<=pcrShown;
}
function pcrReset(){
  document.getElementById('pcr-query').value='';
  document.getElementById('pcr-results').hidden=true;
  document.querySelectorAll('[data-pcr-cat]').forEach(b=>b.setAttribute('aria-pressed','false'));
}
document.querySelectorAll('[data-pcr-cat]').forEach(b=>b.addEventListener('click',()=>pcrSelectCat(b.dataset.pcrCat)));
document.getElementById('pcr-search-form').addEventListener('submit',e=>{e.preventDefault();pcrSearch(document.getElementById('pcr-query').value);});
const pcrClearButton=document.getElementById('pcr-clear');
pcrClearButton.textContent='검색 초기화';
pcrClearButton.setAttribute('aria-label','검색 초기화');
pcrClearButton.addEventListener('click',()=>{pcrReset();document.getElementById('pcr-query').focus();});
document.getElementById('pcr-more').addEventListener('click',()=>{pcrShown+=12;pcrRenderResults();});





/* ── 나에게 맞는 서비스 찾기: 브라우저 내 규칙 기반 추천 (8개 지역 공통) ── */
(function () {
  'use strict';
  const main = document.querySelector('.main'), tabs = document.querySelector('.tabs-inner'),
    layout = document.querySelector('.pcr-layout');
  if (!main || !tabs || !layout || document.getElementById('tab-care-finder')) return;
  const categories = [
    ['meal','식사·영양','식사 준비, 도시락'],
    ['medical','의료·방문진료','방문진료, 방문간호'],
    ['daily','가사·일상생활','청소, 일상돌봄'],
    ['mobility','이동·병원동행','외출, 병원 이동'],
    ['finance','의료비·경제지원','병원비, 생활비'],
    ['rehab','재활·운동','보행, 보장구'],
    ['cognition','치매·인지','기억력, 인지지원'],
    ['housing','주거·안전','낙상 예방, 안전확인'],
    ['social','정서·사회참여','말벗, 사회활동']
  ];
  const names = Object.fromEntries(categories.map(c => [c[0],c[1]]));
  const region = () => document.querySelector('.rid-name')?.textContent.trim() || '현재 지역';
  const records = () => typeof PCR_OFFICIAL !== 'undefined' && Array.isArray(PCR_OFFICIAL) ? PCR_OFFICIAL : [];
  const el = (tag, cls, content) => {
    const node = document.createElement(tag); if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content; return node;
  };
  const link = (label,url) => {
    const a=el('a','cf-link',label);
    try { const u = new URL(url); if (u.protocol !== 'https:') return null; a.href=u.href; }
    catch { return null; }
    a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';return a;
  };
  const panel = el('section','tab-panel cf-panel');panel.id='tab-care-finder';
  const tab = el('button','tab-btn','나에게 맞는 서비스 찾기');tab.type='button';tab.dataset.tab='care-finder';
  function openFinder(){
    switchTab('care-finder',tab);
    panel.querySelector('h2').focus({preventScroll:true});
    panel.scrollIntoView({behavior:'smooth',block:'start'});
  }
  tab.addEventListener('click',openFinder);tabs.prepend(tab);
  const entry=el('button','cf-entry');entry.type='button';
  entry.innerHTML='<span class="cf-entry-icon" aria-hidden="true">♥</span><span class="cf-entry-text"><strong>나에게 맞는 서비스 찾기</strong><small>생활 상황과 필요한 도움을 선택하고 맞춤형 돌봄서비스를 확인하세요.</small></span><span class="cf-entry-cta">시작하기 <span aria-hidden="true">›</span></span>';
  entry.addEventListener('click',openFinder);
  layout.before(entry);main.prepend(panel);
  panel.innerHTML='<div class="cf-intro"><div><h2 tabindex="-1">나에게 맞는 서비스 찾기</h2><p>몇 가지 상황을 선택하면 지역과 전국의 공식 안내 중 관련 서비스를 찾아드립니다.</p></div><span class="cf-region"></span></div>'+
    '<p class="cf-privacy"><strong>개인정보 입력 없이 이용하세요.</strong> 선택 내용은 현재 화면에서만 사용하며 서버에 저장하거나 통계로 전송하지 않습니다. AI 검색이 아닌 선택 조건 기반 추천입니다.</p>'+
    '<form class="cf-form" autocomplete="off"></form><section class="cf-results" hidden aria-live="polite" aria-labelledby="cf-result-title"></section>';
  const form=panel.querySelector('.cf-form'), result=panel.querySelector('.cf-results');
  const selectedRegion=panel.querySelector('.cf-region');
  const updateRegion=()=>{selectedRegion.textContent='이용 지역: '+region();};
  updateRegion();
  const questions=[
    ['age','연령대 (선택)',[['','선택하지 않음'],['under65','65세 미만'],['over65','65세 이상']]],
    ['living','함께 지내는 사람 (선택)',[['','선택하지 않음'],['alone','혼자 거주'],['family','가족·동거인 있음'],['nohelp','도와줄 사람이 부족함']]],
    ['mobility','이동 및 외출 (선택)',[['','선택하지 않음'],['independent','혼자 이동 가능'],['assisted','외출에 도움이 필요'],['home','외출이 매우 어려움']]],
    ['discharge','현재 돌봄 상황 (선택)',[['','선택하지 않음'],['discharged','퇴원 예정 또는 최근 퇴원'],['caregiver','가족 돌봄 부담'],['cost','의료비·생활비 부담'],['other','그 외 상황']]]
  ];
  const fields={};const grid=el('div','cf-question-grid');
  for(const [id,label,options] of questions){
    const box=el('label','cf-field'); box.append(el('span','cf-field-label',label)); const sel=el('select');
    sel.id='cf-'+id;sel.autocomplete='off';
    for(const [value,display] of options){const o=el('option','',display);o.value=value;sel.append(o);}
    fields[id]=sel;box.append(sel);grid.append(box);
  }
  form.append(grid);
  const field=el('fieldset','cf-needs');field.append(el('legend','','어떤 도움이 필요하신가요? (여러 개 선택 가능)'));
  const needs=el('div','cf-needs-grid');
  for(const [key,title,sub] of categories){
    const label=el('label','cf-need'), input=el('input');input.type='checkbox';input.value=key;input.autocomplete='off';
    const copy=el('span');copy.append(el('strong','',title),el('small','',sub));label.append(input,copy);needs.append(label);
  }
  field.append(needs);form.append(field);
  const controls=el('div','cf-controls'),reset=el('button','cf-secondary','처음부터 다시'),submit=el('button','cf-primary','맞춤 서비스 찾아보기');
  reset.type='button';submit.type='submit';controls.append(reset,submit);form.append(controls);
  const error=el('p','cf-error');error.setAttribute('role','alert');error.hidden=true;form.append(error);
  function clear(){form.reset();result.replaceChildren();result.hidden=true;error.textContent='';error.hidden=true;updateRegion();}
  reset.addEventListener('click',clear);
  form.addEventListener('change',()=>{result.replaceChildren();result.hidden=true;error.textContent='';error.hidden=true;});
  window.addEventListener('pagehide',clear);
  function matching(){
    const chosen=new Set([...needs.querySelectorAll('input:checked')].map(n=>n.value));
    const reason=new Map();
    const add=(keys,why)=>keys.forEach(k=>{ if(!chosen.has(k)){if(!reason.has(k))reason.set(k,new Set());reason.get(k).add(why);} });
    if(fields.living.value==='alone')add(['housing','social'],'혼자 거주');
    if(fields.living.value==='nohelp')add(['daily','housing','social'],'도와줄 사람 부족');
    if(fields.mobility.value==='assisted')add(['mobility','rehab'],'외출에 도움 필요');
    if(fields.mobility.value==='home')add(['mobility','daily','medical'],'외출 어려움');
    if(fields.discharge.value==='discharged')add(['medical','daily','rehab'],'퇴원 전후');
    if(fields.discharge.value==='caregiver')add(['daily','social'],'가족 돌봄 부담');
    if(fields.discharge.value==='cost')add(['finance'],'비용 부담');
    const all=new Set([...chosen,...reason.keys()]);
    const valid=records().filter(r=>r.title&&r.verifiedAt&&r.verifiedBy&&Array.isArray(r.sources)&&r.sources.length>0&&Array.isArray(r.cats)&&(r.scope==='전국 공통'||r.scope==='지역'));
    const related=valid.map(r=>{
      const direct=r.cats.filter(k=>chosen.has(k)), other=r.cats.filter(k=>reason.has(k));
      return {r,direct,other,score:direct.length*100+other.length};
    }).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.r.cats.length-b.r.cats.length);
    return {chosen,reason,all,related};
  }
  function addRow(container,title,body){
    if(!body)return;const row=el('div','cf-detail-row');row.append(el('dt','',title),el('dd','',body));container.append(row);
  }
  function card(item,context){
    const {r,direct,other}=item, c=el('article','cf-card');
    c.append(el('span','cf-status',r.scope==='지역'?'지역 공식 웹자료':'전국 공통 공식 웹자료'),el('h4','',r.title),el('p','cf-description',r.desc));
    const why=direct.length?'선택한 도움 분야 — '+direct.map(k=>names[k]).join(' · '):other.map(k=>names[k]+' ('+[...context.reason.get(k)].join(', ')+')').join(' · ')+' 관련 참고';
    c.append(el('p','cf-reason','추천 이유: '+why));
    const dl=el('dl','cf-details');
    addRow(dl,'대상·조건',r.target);addRow(dl,'신청·상담',r.apply);addRow(dl,'유의사항',r.note);c.append(dl);
    const contacts=el('div','cf-contact');
    for(const t of (Array.isArray(r.tel)?r.tel:[])){
      if(!/^[0-9\s-]{3,20}$/.test(t))continue;
      const a=el('a','cf-phone',t);a.href='tel:'+t.replace(/[^0-9]/g,'');contacts.append(a);
    }
    if(contacts.childNodes.length)c.append(contacts);
    const sources=el('div','cf-sources');for(const s of r.sources){const a=link(s.name+' ↗',s.url);if(a)sources.append(a);}
    c.append(el('p','cf-verified','확인일 '+r.verifiedAt+' · '+r.verifiedBy),sources);return c;
  }
  function addGroup(title,items,context){
    const group=el('section','cf-group');group.append(el('h3','',title+' ('+items.length+'건)'));
    if(!items.length)group.append(el('p','cf-muted','선택 조건에 맞는 공식 확인 자료가 아직 없습니다.'));
    else {const list=el('div','cf-card-grid');for(const item of items)list.append(card(item,context));group.append(list);}
    result.append(group);
  }
  function showResults(){
    updateRegion();const context=matching();
    if(!context.all.size){
      error.textContent='필요한 도움을 하나 이상 선택해 주세요. 돌봄이 필요한 생활 상황을 선택해도 추천받을 수 있습니다.';error.hidden=false;result.replaceChildren();result.hidden=true;return;
    }
    error.hidden=true;result.replaceChildren();
    const head=el('div','cf-result-head');const heading=el('h3','','맞춤 서비스 추천');heading.id='cf-result-title';heading.tabIndex=-1;head.append(heading,el('span','cf-result-count',context.related.length+'건'));
    result.append(head);
    if(context.chosen.size)result.append(el('p','cf-summary','선택한 도움: '+[...context.chosen].map(k=>names[k]).join(' · ')));
    if(context.reason.size)result.append(el('p','cf-summary','생활 상황에 따라 함께 확인할 분야: '+[...context.reason.keys()].map(k=>names[k]).join(' · ')));
    const age=fields.age.value;
    if(age)result.append(el('p','cf-muted',age==='over65'?'65세 이상: 노인 대상 서비스의 세부 연령·소득·장기요양 조건을 확인하세요.':'65세 미만: 청·중장년 및 장애 등 해당 서비스의 대상 연령·조건을 확인하세요.'));
    result.append(el('p','cf-notice','관련 분야를 추천한 결과로, 개인별 수급 자격·비용·접수 가능 여부는 해당 기관의 상담을 통해 확인해야 합니다.'));
    addGroup(region()+' 공식 확인 자료',context.related.filter(x=>x.r.scope==='지역'),context);
    addGroup('전국 공통 공식 확인 자료',context.related.filter(x=>x.r.scope==='전국 공통'),context);
    const missing=[...context.all].filter(k=>!context.related.some(x=>x.r.cats.includes(k)));
    if(missing.length)result.append(el('p','cf-notice','현재 포털의 공식 확인 자료에서 찾지 못한 분야: '+missing.map(k=>names[k]).join(' · ')+'. 아래 기관별 검색 및 공식 사이트에서 추가로 확인하세요.'));
    const extra=el('section','cf-external');extra.append(el('h3','','포털 밖의 복지 정보도 찾아보기'),el('p','','아래 공식 사이트에서 추가 서비스와 신청 조건을 직접 확인할 수 있습니다. 선택한 상황은 외부 사이트로 전송하지 않습니다.'));
    const external=el('div','cf-official-links');
    for(const [title,url] of [['복지로','https://www.bokjiro.go.kr/'],['정부24','https://www.gov.kr/'],['국민건강보험공단 장기요양보험','https://www.longtermcare.or.kr/']]){const a=link(title+' ↗',url);if(a)external.append(a);}
    extra.append(external);
    if(typeof pcrSelectCat==='function'){
      extra.append(el('h4','','포털에 등록된 다른 관련 자원'));
      const row=el('div','cf-official-links');
      for(const k of context.all){const b=el('button','cf-secondary',names[k]+' ›');b.type='button';b.addEventListener('click',()=>{pcrSelectCat(k);document.getElementById('pcr-results')?.scrollIntoView({behavior:'smooth',block:'start'});});row.append(b);}
      extra.append(row);
    }
    result.append(extra);result.hidden=false;heading.focus({preventScroll:true});result.scrollIntoView({behavior:'smooth',block:'start'});
  }
  form.addEventListener('submit',e=>{e.preventDefault();showResults();});
  /* Preview can reselect region without retaining any answers. Actual portal changes region via its existing navigation. */
  document.addEventListener('cf-region-change',clear);
})();

/* Present the current region in two lines without changing the existing dialog or click handler. */
(function(){
  function formatRegionButton(){
    document.querySelectorAll('.pcr-heading>.pcr-region').forEach(function(button){
      if(button.querySelector('.pcr-place'))return;
      const label=Array.from(button.childNodes).find(node=>node.nodeType===Node.TEXT_NODE && node.textContent.trim());
      if(!label)return;
      const place=document.createElement('span');
      place.className='pcr-place';
      const current=document.createElement('small');
      current.textContent='현재 지역';
      const name=document.createElement('strong');
      name.textContent=label.textContent.trim();
      place.append(current,name);
      label.replaceWith(place);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',formatRegionButton,{once:true});
  else formatRegionButton();
})();
