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
  let items=samples, editing=null, view='team';
  const storageNote=$('#storage-note');
  try { const raw = JSON.parse(localStorage.getItem(key)); if(Array.isArray(raw) && raw.every(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&typeof r.due==='string'&&Object.hasOwn(states,r.status))) items=raw; } catch {storageNote.textContent='이전 기록을 읽지 못해 합성 예시를 표시합니다.';}
  function node(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
  function render(){
    const instant=new Date(), today=teamDay(instant), weekEnd=teamDay(instant,7);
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
      const tr=document.createElement('tr');
      const name=node('th',t.title);name.scope='row';const detail=node('small',t.id);name.append(detail);
      const due=node('td',t.due||'기한 없음'); if(t.status!=='done'&&t.due&&t.due<today)due.append(node('small','기한 초과'));else if(t.status!=='done'&&t.due===today)due.append(node('small','오늘 마감'));
      const state=node('td',states[t.status]);state.dataset.status=t.status;
      const evidence=node('td',''); if(Object.hasOwn(links,t.evidence)){const a=node('a',links[t.evidence]);a.href='index.html#'+t.evidence;evidence.append(a);}else evidence.textContent='연결 없음';
      const change=node('td','');const button=node('button','수정');button.type='button';button.dataset.edit=t.id;button.setAttribute('aria-label',t.title+' 수정');button.addEventListener('click',()=>open(t));change.append(button);
      tr.append(name,node('td',person(t.assignee)),due,state,evidence,change);tbody.append(tr);
    }
    $('#empty').hidden=rows.length!==0;
  }
  const modal=$('#task-dialog'), form=$('#task-form'), saveError=$('#task-save-error');
  let opener;
  function open(t){
    opener=document.activeElement; editing=t?.id||null; form.reset();
    saveError.textContent=''; $('#toast').textContent='';
    $('#form-heading').textContent=t?'할 일 수정':'할 일 등록';
    for(const name of ['title','assignee','due','status','evidence'])if(t)form.elements[name].value=t[name];
    modal.showModal();form.elements.title.focus();
  }
  modal.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();else if(editing){Array.from(document.querySelectorAll('[data-edit]')).find(b=>b.dataset.edit===editing)?.focus();if(document.activeElement===document.body)$('#new-task').focus();}});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const payload=Object.fromEntries(new FormData(form)); payload.title=payload.title.trim();
    if(!payload.title){form.elements.title.focus();return;}
    const id=editing||'TASK-'+(Math.max(105,...items.map(t=>Number(t.id.slice(5))||0))+1);
    const nextItems=editing?items.map(t=>t.id===id?{...t,...payload}:t):[...items,{id,...payload}];
    try {
      localStorage.setItem(key,JSON.stringify(nextItems));
    } catch {
      saveError.textContent='브라우저에 저장하지 못했습니다. 입력한 내용은 이 창에 남아 있으니 다시 저장하거나 취소하세요.';
      form.querySelector('[type="submit"]').focus();
      return;
    }
    saveError.textContent='';
    items=nextItems;
    render();modal.close();$('#toast').textContent=id+' 저장 완료 · '+person(payload.assignee);
  });
  $('#new-task').addEventListener('click',()=>open());
  $('#cancel-task').addEventListener('click',()=>modal.close());
  document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
    view=button.dataset.view; document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    $('#person-filter').disabled=view==='mine';render();
  }));
  $('#period').addEventListener('change',render);
  $('#person-filter').addEventListener('change',render);
  $('#status-filter').addEventListener('change',render);
  $('#reset-filters').addEventListener('click',()=>{
    for(const selector of ['#period','#person-filter','#status-filter'])$(selector).value='all';
    render();
  });
  render();
})();
