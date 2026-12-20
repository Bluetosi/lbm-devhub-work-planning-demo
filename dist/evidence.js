(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Evidence=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
const same=(a,b)=>['rev','source','build','config'].every(k=>a[k]===b[k]);
function filter(c,f){const q=(f.query||'').trim().toLowerCase();return c.runs.slice().reverse().filter(r=>(!q||[r.id,r.suite,'v'+r.rev,'s'+r.source,'b'+r.build,'cfg-'+r.config].join(' ').toLowerCase().includes(q))&&(f.suite==='all'||r.suite===f.suite)&&(f.outcome==='all'||r.outcome===f.outcome)&&(f.basis==='all'||same(c,r)===(f.basis==='current')))}

const requirements=[["DEMO-FR-01","입력 유효성","알고리즘 예시 p.4","UT","UT-input-01"],["DEMO-FR-02","조건 경계와 보류","알고리즘 예시 p.6 · SW §3.2","BT","BT-boundary-03"],["DEMO-FR-03","출력 스키마","output 시트","BT","BT-output-01"]];
function trace(c){
  return requirements.map(([id,title,source,suite,testCase])=>{
    const run=c.runs.slice().reverse().find(r=>r.suite===suite);
    return {id,title,source,suite,testCase,revision:c.rev,approved:c.approved,
      suiteStatus:!run?'missing':same(c,run)?run.outcome:'stale',runId:run?.id??null};
  });
}
return {same,filter,trace};
});
