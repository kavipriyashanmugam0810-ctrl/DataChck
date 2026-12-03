(function(){
const DC=window.DC=window.DC||{};
function render(){
  const el=document.getElementById('v-dashboard'),h=DC.reports.hist(),T=DC.validation.TYPES;
  const sum=f=>h.reduce((a,e)=>a+f(e.summary),0);
  const files=new Set(h.map(e=>e.file)).size,rec=sum(s=>s.rows),ok=sum(s=>s.valid),bad=sum(s=>s.invalid);
  const types={};Object.keys(T).forEach(k=>types[k]=sum(s=>s.byType[k]||0));
  const card=(n,l,c)=>`<div class="stat ${c||''}"><div class="n">${n.toLocaleString()}</div><div class="l">${l}</div></div>`;
  const C=2*Math.PI*42,okLen=rec?C*ok/rec:0,max=Math.max(1,...Object.values(types));
  const act=DC.store.load('dc_activity',[]);
  el.innerHTML=`<div class="stats">${card(files,'Files processed')}${card(rec,'Records checked')}${card(ok,'Valid records','ok')}${card(bad,'Invalid records','bad')}${card(types.missing,'Missing values','warn')}${card(types.dupRow,'Duplicate records','warn')}</div>
  <div class="grid2"><div class="card"><h2>Record quality</h2>${rec?`<div class="donutbox"><svg width="130" height="130" viewBox="0 0 100 100" role="img" aria-label="${ok} valid, ${bad} invalid"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--bad)" stroke-width="14"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--ok)" stroke-width="14" stroke-dasharray="${okLen} ${C}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-size="17" fill="var(--ink)" font-family="var(--serif)">${Math.round(100*ok/rec)}%</text></svg>
  <div class="legend"><span><i style="background:var(--ok)"></i>${ok} valid</span><span><i style="background:var(--bad)"></i>${bad} invalid</span></div></div>`
  :DC.empty('%','No data yet','Run a validation to see how clean your records are.','Upload a file','upload')}</div>
  <div class="card"><h2>Issues by category</h2>${rec?`<div class="bars">${Object.keys(T).map(k=>`<div class="bar"><span>${T[k]}</span><div class="track"><div class="fill" style="width:${100*types[k]/max}%"></div></div><b>${types[k]}</b></div>`).join('')}</div>`
  :DC.empty('≡','Nothing to chart','Issue counts by category appear after your first validation.')}</div></div>
  <div class="card"><h2>Recent activity</h2>${act.length?`<ul class="activity">${act.slice(0,8).map(a=>`<li><time>${new Date(a.t).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time><span>${DC.esc(a.m)}</span></li>`).join('')}</ul>`
  :DC.empty('·','No activity yet','Uploads, validations and downloads are listed here during your session.')}</div>`}
DC.dashboard={render};
})();
