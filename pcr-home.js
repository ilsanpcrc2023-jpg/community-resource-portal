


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
document.getElementById('pcr-clear').addEventListener('click',pcrReset);
document.getElementById('pcr-more').addEventListener('click',()=>{pcrShown+=12;pcrRenderResults();});



