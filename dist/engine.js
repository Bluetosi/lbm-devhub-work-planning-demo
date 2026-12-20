(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function create(){const items=[['DEMO-142','NR 조건 변경','26B','사업자 A','NR SA',3,true],['DEMO-138','LTE 복구 로그 보강','26B','사업자 B','LTE',2,false],['DEMO-129','입력 데이터 누락 처리','26A','공통','NR / LTE',1,false]].map(([id,title,release,customer,mode,rev,approved],i)=>({id,title,release,customer,mode,rev,approved,source:8-i,build:17-i,config:1,online:true,docs:[{name:'알고리즘 예시',version:1,status:'검토됨'},{name:'SW 상세 설계',version:rev,status:approved?'확정':'초안'}],runs:[],checks:[],deployments:[],events:[],issues:[],targets:[{name:release==='26A'?'26B · 공통':'26A · 공통',assessment:'정보 부족',reason:'',fix:'',verified:false},{name:customer==='사업자 B'?'26B · 사업자 A':'26B · 사업자 B',assessment:'정보 부족',reason:'',fix:'',verified:false}]}));let s={schema:2,selected:items[0].id,seq:100,items};let c=items[0];run(s,c,'UT','pass');run(s,c,'BT','fail');return s}
function context(c){return {rev:c.rev,source:c.source,build:c.build,config:c.config}}
function same(c,r){return !!r&&r.rev===c.rev&&r.source===c.source&&r.build===c.build&&r.config===c.config}
function audit(s,c,text){c.events.push({id:++s.seq,text,at:new Date().toISOString()})}
function run(s,c,suite,outcome){if(!['UT','BT'].includes(suite)||!['pass','fail','error','skipped'].includes(outcome))throw Error('지원하지 않는 실행');const r={id:'RUN-'+(++s.seq),suite,outcome,...context(c),at:new Date().toISOString(),total:suite==='UT'?128:24};c.runs.push(r);audit(s,c,suite+' '+outcome.toUpperCase()+' 결과 수집');return r}
function latest(c,suite){return [...c.runs].reverse().find(r=>r.suite===suite)}
function testStatus(c,suite){const r=latest(c,suite);return !r?'missing':!same(c,r)?'stale':r.outcome}
function serverStatus(c){if(!c.online)return 'offline';const r=c.checks.at(-1);return !r?'missing':!same(c,r)?'stale':r.outcome}
function gates(c){return [{key:'design',label:'설계 기준본 확정',status:c.approved?'pass':'draft',page:'design'}, {key:'UT',label:'현재 대상 UT',status:testStatus(c,'UT'),page:'tests'}, {key:'BT',label:'현재 대상 BT',status:testStatus(c,'BT'),page:'tests'}, {key:'server',label:'동일 빌드 · 설정 서버 검증',status:serverStatus(c),page:'servers'}]}
function ready(c){return gates(c).every(g=>g.status==='pass')}
function promote(s,c){if(!ready(c))throw Error('검증 조건 미충족');if(c.deployments.some(d=>same(c,d)))return false;c.deployments.push({id:'REL-'+(++s.seq),...context(c),at:new Date().toISOString(),ut:latest(c,'UT').id,bt:latest(c,'BT').id,check:c.checks.at(-1).id});audit(s,c,'현장 승격 기록 생성 · 시뮬레이션');return true}
function revise(s,c){c.rev++;c.approved=false;c.docs[1].version=c.rev;c.docs[1].status='초안';audit(s,c,'SW v'+c.rev+' 개정 · 재검토 필요')}
function approve(s,c){c.approved=true;c.docs[1].status='확정';audit(s,c,'SW v'+c.rev+' 검토 후 확정')}
function sourceChange(s,c){c.source++;c.build++;audit(s,c,'소스 변경 · 새 빌드 b'+c.build+' 생성')}
function check(s,c,mode){if(!c.online)throw Error('서버 연결 끊김');if(!['pass','mismatch','error'].includes(mode))throw Error('점검 결과 오류');const r={id:'CHK-'+(++s.seq),...context(c),outcome:mode==='error'?'error':'pass',at:new Date().toISOString()};if(mode==='mismatch')r.build--;c.checks.push(r);audit(s,c,mode==='mismatch'?'다른 빌드 서버 결과 수집':'서버 '+r.outcome.toUpperCase()+' 결과 수집');return r}
function setOnline(s,c,online){c.online=online;if(online)c.checks.push({id:'CHK-'+(++s.seq),...context(c),outcome:'missing',at:new Date().toISOString()});audit(s,c,online?'연결 복구 · 새 기능 검증 필요':'서버 연결 끊김')}
function targetDone(t){return t.assessment==='미적용'?!!t.reason.trim():t.assessment==='적용 대상'?!!t.fix.trim()&&t.verified:false}
function addIssue(s,c,title,text){if(!title.trim()||!text.trim())throw Error('제목과 관측 사실이 필요합니다');c.issues.push({id:'ISSUE-'+(++s.seq),title:title.trim(),text:text.trim(),...context(c),at:new Date().toISOString(),confirmed:false});audit(s,c,'현장 이슈 등록')}

const issueOutcomes=['reproduced','not_reproduced','inconclusive'];
function issueInvestigation(c,i){
  if(!c.issues.includes(i))throw Error('다른 개발 건의 이슈입니다.');
  const checks=Array.isArray(i.investigation?.checks)?i.investigation.checks:[];
  const check=checks.at(-1)??null;
  return {hypothesis:i.investigation?.hypothesis??'',check,status:!check?'missing':same(c,check)?'current':'stale'};
}
function saveIssueInvestigation(s,c,issueId,{hypothesis='',outcome='',reference=''}){
  const i=c.issues.find(x=>x.id===issueId);
  if(!i)throw Error('이슈를 찾을 수 없습니다.');
  const existing=issueInvestigation(c,i);
  hypothesis=hypothesis.trim();reference=reference.trim();
  if(hypothesis.length>500||reference.length>500)throw Error('가설과 근거는 각각 500자 이내로 입력하세요.');
  if(outcome&&!issueOutcomes.includes(outcome))throw Error('지원하지 않는 확인 결과입니다.');
  if(Boolean(outcome)!==Boolean(reference))throw Error('확인 결과와 근거를 함께 입력하세요.');
  if(!outcome&&hypothesis===existing.hypothesis)return false;
  const checks=Array.isArray(i.investigation?.checks)?i.investigation.checks.slice():[];
  if(outcome)checks.push({id:'IV-'+(++s.seq),issueId,outcome,reference,hypothesis,...context(c),at:new Date().toISOString()});
  i.investigation={hypothesis,checks};
  audit(s,c,issueId+(outcome?' 조사 결과 기록':' 미검증 가설 변경'));
  return true;
}
function migrate(raw){if(!raw||raw.schema!==2||!Array.isArray(raw.items)||raw.items.length<1||!Number.isFinite(raw.seq))return create();for(const c of raw.items){if(!c.id||!Number.isFinite(c.rev)||!Number.isFinite(c.source)||!Number.isFinite(c.build)||!Number.isFinite(c.config)||!Array.isArray(c.runs)||!Array.isArray(c.docs)||c.docs.length<2||!Array.isArray(c.targets)||!Array.isArray(c.events)||!Array.isArray(c.issues)||!Array.isArray(c.checks)||!Array.isArray(c.deployments))return create()}if(!raw.items.some(c=>c.id===raw.selected))raw.selected=raw.items[0].id;return raw}
const api={create,clone,context,same,audit,run,latest,testStatus,serverStatus,gates,ready,promote,revise,approve,sourceChange,check,setOnline,targetDone,addIssue,issueInvestigation,saveIssueInvestigation,migrate};if(typeof module!=='undefined')module.exports=api;root.Hub=api;
})(typeof window!=='undefined'?window:globalThis);
