(() => {
  'use strict';
  const people = {dev1:'개발자 A (나)',dev2:'개발자 B',dev3:'개발자 C'};
  const states = {todo:'할 일',doing:'진행 중',review:'검증 대기',done:'완료'};
  const person = id => people[id] || '미배정';
  const key='lbm-demo-work-plan-v1';
  const $=q=>document.querySelector(q);
  const teamCalendar = new Intl.DateTimeFormat('en-CA', {
    timeZone:'Asia/Seoul', calendar:'gregory', numberingSystem:'latn',
    year:'numeric', month:'2-digit', day:'2-digit'
  });
  const teamDay = (instant, offset=0) => {
    const parts=Object.fromEntries(teamCalendar.formatToParts(instant).map(part=>[part.type,part.value]));
    // Shift the calendar date, not the browser's local clock.
    return new Date(Date.UTC(+parts.year,+parts.month-1,+parts.day+offset)).toISOString().slice(0,10);
  };
  const seededAt=new Date();
  const samples=[
    {id:'TASK-101',title:'NR 조건 변경 BT 근거 정리',assignee:'dev1',due:teamDay(seededAt),status:'doing',evidence:'tests'},
    {id:'TASK-102',title:'LTE 롤백 이슈의 관측 기록 분리',assignee:'',due:teamDay(seededAt,2),status:'todo',evidence:'issues'},
    {id:'TASK-103',title:'대상 서버의 설치 빌드 확인',assignee:'dev2',due:teamDay(seededAt,-1),status:'review',evidence:'servers'},
    {id:'TASK-104',title:'입력 누락 요구사항 검토',assignee:'dev1',due:teamDay(seededAt,5),status:'todo',evidence:'design'},
    {id:'TASK-105',title:'기존 회귀 결과 보존 확인',assignee:'dev3',due:'',status:'done',evidence:'tests'}
  ];
  const links={tests:'테스트 실행',issues:'이슈 조사',servers:'서버 검증',design:'설계·요구사항'};
  let items=samples, editing=null, view='team', original=null, refreshAfterClose=false, saving=false;
  const storageNote=$('#storage-note');
  function readSaved(){
    const raw=localStorage.getItem(key);
    if(raw===null)return samples;
    const rows=JSON.parse(raw);
    if(!Array.isArray(rows)||!rows.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&typeof r.due==='string'&&Object.hasOwn(states,r.status)))throw new Error('Invalid saved tasks');
    return rows;
  }
  try { items=readSaved(); } catch {storageNote.textContent='이전 기록을 읽지 못해 합성 예시를 표시합니다.';}
  function node(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
  const lookupForm=$('#task-lookup'), lookupInput=$('#task-key'), lookupResult=$('#task-lookup-result');
  const related=$('#task-lookup-related'), relatedLink=$('#task-lookup-link'), noLink=$('#task-lookup-no-link');
  const showSaved=$('#show-saved-task');
  let lookupId=null, hiddenSavedId=null, displayedDay;
  const dueBadge=(t,today)=>t.status==='done'||!t.due?'':t.due<today?'기한 초과':t.due===today?'오늘 마감':'';
  const relatedKey=t=>t&&Object.hasOwn(links,t.evidence)?t.evidence:null;
  const relatedHref=key=>'index.html#'+key;
  function renderLookup(today=teamDay(new Date())){
    const match=lookupId&&items.find(t=>t.id===lookupId);
    const badge=match?dueBadge(match,today):'';
    const message=lookupId===null?'':match
      ? match.id+' · '+match.title+' · '+person(match.assignee)+' · '+states[match.status]+' · '+(match.due||'기한 없음')+(badge?' ('+badge+')':'')
      : /^TASK-\d+$/.test(lookupId)?'해당 업무 ID를 찾지 못했습니다.':'TASK-101처럼 전체 업무 ID를 입력하세요.';
    if(lookupResult.textContent!==message)lookupResult.textContent=message;
    const key=relatedKey(match);
    if(!key&&document.activeElement===relatedLink)lookupInput.focus({preventScroll:true});
    related.hidden=!match;
    relatedLink.hidden=!key;
    noLink.hidden=!!key;
    if(key){
      const href=relatedHref(key);
      if(relatedLink.getAttribute('href')!==href)relatedLink.setAttribute('href',href);
      if(relatedLink.textContent!==links[key])relatedLink.textContent=links[key];
    }else if(relatedLink.hasAttribute('href')){
      relatedLink.removeAttribute('href');
      relatedLink.textContent='';
    }
  }
  function lookup(value){
    lookupId=value.trim().toUpperCase();
    renderLookup();
  }
  lookupForm.addEventListener('submit',e=>{
    e.preventDefault();
    lookup(lookupInput.value);
  });
  showSaved.addEventListener('click',()=>{
    if(hiddenSavedId===null)return;
    lookupInput.value=hiddenSavedId;
    lookup(hiddenSavedId);
    lookupInput.focus();
  });
  lookupInput.addEventListener('input',()=>{
    lookupId=null;
    renderLookup();
  });
  function render(instant=new Date()){
    const today=teamDay(instant), weekEnd=teamDay(instant,7);
    displayedDay=today;
    const period=$('#period').value, assignee=$('#person-filter').value, status=$('#status-filter').value;
    const live=items.filter(t=>t.status!=='done');
    $('#mine-count').textContent=live.filter(t=>t.assignee==='dev1'&&t.due&&t.due<=today).length;
    $('#unassigned-count').textContent=live.filter(t=>!t.assignee).length;
    $('#review-count').textContent=live.filter(t=>t.status==='review').length;
    $('#allocation').textContent='미완료: '+Object.keys(people).map(id=>person(id)+' '+live.filter(t=>t.assignee===id).length+'건').join(' · ');
    const rows=items.filter(t=>(view==='mine'?t.assignee==='dev1':assignee==='all'||t.assignee===assignee) &&
      (status==='all'||status===t.status) &&
      (period==='all'||(period==='none'?!t.due:t.due&&t.status!=='done'&&(period==='late'?t.due<today:t.due>=today&&t.due<=weekEnd))))
      .sort((a,b)=>(a.status==='done')-(b.status==='done')||(a.due||'9999').localeCompare(b.due||'9999')||a.id.localeCompare(b.id));
    $('#row-count').textContent=rows.length+'건';
    const tbody=$('#task-rows'); tbody.replaceChildren();
    for (const t of rows){
      const tr=document.createElement('tr'); tr.dataset.taskId=t.id;
      const name=node('th',t.title);name.scope='row';const detail=node('small',t.id);name.append(detail);
      const due=node('td',t.due||'기한 없음'), badge=dueBadge(t,today);
      if(badge)due.append(node('small',badge));
      const state=node('td',states[t.status]);state.dataset.status=t.status;
      const evidence=node('td',''); const key=relatedKey(t); if(key){const a=node('a',links[key]);a.href=relatedHref(key);evidence.append(a);}else evidence.textContent='연결 없음';
      const change=node('td','');const button=node('button','수정');button.type='button';button.dataset.edit=t.id;button.setAttribute('aria-label',t.title+' · '+t.id+' 수정');button.addEventListener('click',()=>open(t));change.append(button);
      tr.append(name,node('td',person(t.assignee)),due,state,evidence,change);tbody.append(tr);
    }
    $('#empty').hidden=rows.length!==0;
    renderLookup(today);
    return rows;
  }
  const modal=$('#task-dialog'), form=$('#task-form'), saveError=$('#task-save-error');
  let opener;
  function open(t){
    opener=document.activeElement; editing=t?.id||null; original=t||null; refreshAfterClose=false; form.reset();
    saveError.textContent=''; $('#toast').textContent='';
    hiddenSavedId=null; showSaved.hidden=true;
    $('#form-heading').textContent=t?'할 일 수정 · '+t.id:'할 일 등록';
    for(const name of ['title','assignee','due','status','evidence'])if(t)form.elements[name].value=t[name];
    modal.showModal();form.elements.title.focus();
  }
  const submit=form.querySelector('[type="submit"]'), cancel=$('#cancel-task');
  modal.addEventListener('cancel',e=>{if(saving)e.preventDefault();});
  modal.addEventListener('close',()=>{
    if(refreshAfterClose){
      try { items=readSaved(); render(); } catch { storageNote.textContent='최신 기록을 읽지 못했습니다. 새로고침 후 다시 확인하세요.'; }
    }
    const replacement=Array.from(document.querySelectorAll('[data-edit]')).find(b=>b.dataset.edit===editing);
    (opener?.isConnected?opener:replacement||$('#new-task')).focus();
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(saving)return;
    const payload=Object.fromEntries(new FormData(form)); payload.title=payload.title.trim();
    if(!payload.title){form.elements.title.focus();return;}
    const save=()=>{
      const latest=readSaved();
      const current=latest.find(t=>t.id===editing);
      if(editing&&JSON.stringify(current)!==JSON.stringify(original))return null;
      const id=editing||'TASK-'+(Math.max(105,...latest.map(t=>Number(t.id.slice(5))||0))+1);
      const nextItems=editing?latest.map(t=>t.id===id?{...t,...payload}:t):[...latest,{id,...payload}];
      localStorage.setItem(key,JSON.stringify(nextItems));
      return {id,nextItems};
    };
    saving=true; submit.disabled=true; cancel.disabled=true;
    let result, failed=false;
    try {
      // The hosted demo serializes cooperating tabs. Without Web Locks the check is best-effort.
      result=navigator.locks?await navigator.locks.request(key,{mode:'exclusive'},save):save();
    } catch { failed=true; }
    finally { saving=false; submit.disabled=false; cancel.disabled=false; }
    if(failed){
      saveError.textContent='브라우저에 저장하지 못했습니다. 입력한 내용은 이 창에 남아 있으니 다시 저장하거나 취소하세요.';
      submit.focus();
      return;
    }
    if(!result){
      refreshAfterClose=true;
      saveError.textContent='다른 탭에서 이 할 일을 변경했습니다. 입력값은 이 창에 남아 있습니다. 확인 후 취소하면 목록이 갱신됩니다. 최신 할 일을 열어 필요한 변경만 다시 입력하세요.';
      cancel.focus();
      return;
    }
    saveError.textContent='';
    items=result.nextItems;
    const visible=render().some(t=>t.id===result.id);
    const location=visible?'':view==='mine'&&payload.assignee!=='dev1'
      ?' · 저장할 때 내 할 일에 표시되지 않았습니다. ‘저장한 할 일 보기’로 확인하세요.'
      :' · 저장할 때 적용된 필터로는 표시되지 않았습니다. ‘저장한 할 일 보기’로 확인하세요.';
    hiddenSavedId=visible?null:result.id;
    showSaved.hidden=visible;
    modal.close();
    $('#toast').textContent=result.id+' 저장 완료 · '+person(payload.assignee)+location;
  });
  $('#new-task').addEventListener('click',()=>open());
  $('#cancel-task').addEventListener('click',()=>modal.close());
  document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
    view=button.dataset.view; document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    $('#person-filter').disabled=view==='mine';render();
  }));
  function refreshList(instant=new Date()){
    const active=document.activeElement;
    const row=active?.closest('#task-rows tr');
    const control=active?.matches('[data-edit]')?'[data-edit]':active?.matches('a')?'a':null;
    render(instant);
    // Only replace focus that the refreshed table removed. A dialog keeps its draft and edit baseline.
    if(row&&!active.isConnected){
      const replacement=Array.from($('#task-rows').rows).find(r=>r.dataset.taskId===row.dataset.taskId);
      const target=(control&&replacement?.querySelector(control))||$('.table-scroll');
      target.focus({preventScroll:true});
    }
  }
  window.addEventListener('storage',e=>{
    if(e.key!==key)return;
    try {
      if(e.storageArea!==localStorage)return;
      items=readSaved();
    } catch { return; }
    refreshList();
  });
  function refreshDay(){
    if(document.visibilityState==='hidden')return;
    const instant=new Date();
    if(teamDay(instant)!==displayedDay)refreshList(instant);
  }
  document.addEventListener('visibilitychange',refreshDay);
  window.addEventListener('pageshow',refreshDay);
  window.addEventListener('focus',refreshDay);
  window.setInterval(refreshDay,15000);
  $('#period').addEventListener('change',()=>render());
  $('#person-filter').addEventListener('change',()=>render());
  $('#status-filter').addEventListener('change',()=>render());
  $('#reset-filters').addEventListener('click',()=>{
    for(const selector of ['#period','#person-filter','#status-filter'])$(selector).value='all';
    render();
  });
  render();
})();
