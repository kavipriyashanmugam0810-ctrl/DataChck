(function(){
const DC=window.DC=window.DC||{};
const S=DC.state={files:[],current:null,result:null,opts:Object.assign({},DC.validation.DEFAULTS,{dupCols:[]}),ui:{sample:25,q:'',type:'',page:1}};
const $=id=>document.getElementById(id);
DC.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
DC.store={load(k,d){try{const v=sessionStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},save(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
DC.log=m=>{const a=DC.store.load('dc_activity',[]);a.unshift({t:Date.now(),m});DC.store.save('dc_activity',a.slice(0,30))};
DC.toast=(m,type)=>{const t=document.createElement('div');t.className='toast '+(type||'');t.textContent=m;$('toasts').appendChild(t);setTimeout(()=>t.remove(),4200)};
DC.loading=(on,m)=>{$('loader').hidden=!on;if(m)$('loaderText').textContent=m};
DC.empty=(mark,title,text,btn,view)=>`<div class="empty"><div class="mark">${mark}</div><h3>${title}</h3><p>${text}</p>${btn?`<button class="btn" data-go="${view}">${btn}</button>`:''}</div>`;
const TITLES={dashboard:'Dashboard',upload:'Upload',preview:'Data preview',validate:'Validate',results:'Results',reports:'Reports'};
const T=DC.validation.TYPES,esc=DC.esc;
const table=(h,rows)=>`<div class="tablewrap"><table><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td title="${esc(c)}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const opt=(v,l,sel)=>`<option value="${esc(v)}"${sel?' selected':''}>${esc(l)}</option>`;
function fileBar(e){return `<div class="row">${S.files.length>1?`<label>File <select data-sel="file">${S.files.map(f=>opt(f.id,f.name,f===e)).join('')}</select></label>`:''}${e.sheets.length>1?`<label>Worksheet <select data-sel="sheet">${e.sheets.map(n=>opt(n,n,n===e.sheet)).join('')}</select></label>`:''}</div>`}
function preview(){const el=$('v-preview'),e=S.current;
  if(!e)return el.innerHTML=`<div class="card">${DC.empty('▦','No data to preview','Upload a CSV or Excel file to see its columns and rows.','Upload a file','upload')}</div>`;
  el.innerHTML=`<div class="card">${fileBar(e)}<div class="chips" style="margin:.8rem 0"><span class="chip"><b>${e.rows.length}</b> rows</span><span class="chip"><b>${e.headers.length}</b> columns</span><span class="chip">${e.kind} · ${DC.upload.fmtSize(e.size)}</span>${e.sheet?`<span class="chip">Sheet: ${esc(e.sheet)}</span>`:''}</div>
  <div class="row" style="margin-bottom:.7rem"><label>Show <select data-sel="sample">${[10,25,50,100].map(n=>opt(n,n+' rows',n===S.ui.sample)).join('')}</select></label><span class="grow"></span><button class="btn" data-go="validate">Continue to validation</button></div>
  ${table(['#'].concat(e.headers),e.rows.slice(0,S.ui.sample).map((r,i)=>[i+2].concat(r)))}
  <p class="muted small">Row numbers match the spreadsheet (row 1 is the header).</p></div>`}
function validate(){const el=$('v-validate'),e=S.current,o=S.opts;
  if(!e)return el.innerHTML=`<div class="card">${DC.empty('✓','Nothing to validate','Upload a file first.','Upload a file','upload')}</div>`;
  const rules=[['missing','Missing values'],['dupRows','Duplicate rows'],['email','Invalid emails'],['phone','Invalid phone numbers'],['date','Invalid dates'],['empty','Empty columns'],['format','Inconsistent formats']];
  el.innerHTML=`<div class="card"><h2>${esc(e.name)}${e.sheet?' / '+esc(e.sheet):''}</h2>${fileBar(e)}<p class="muted">${e.rows.length} rows, ${e.headers.length} columns.</p></div>
  <div class="card"><h2>Checks to run</h2><div class="checks">${rules.map(r=>`<label><input type="checkbox" data-rule="${r[0]}"${o[r[0]]?' checked':''}> ${r[1]}</label>`).join('')}</div></div>
  <div class="card"><h2>Find duplicate values in these columns</h2><p class="muted small">Useful for IDs and email addresses that should be unique.</p><div class="checks">${e.headers.map(h=>`<label><input type="checkbox" data-dup="${esc(h)}"${o.dupCols.includes(h)?' checked':''}> ${esc(h)}</label>`).join('')}</div></div>
  <div class="row"><button class="btn" data-act="run">Run validation</button>${S.result?'<button class="btn ghost" data-act="resetval">Reset validation</button>':''}</div>`}
function run(){const e=S.current;if(!e)return;DC.loading(true,'Validating…');
  setTimeout(()=>{try{const r=DC.validation.run(e.headers,e.rows,S.opts);
    S.result=Object.assign(r,{id:'v'+Date.now(),time:Date.now(),file:e.name,sheet:e.sheet,size:e.size});
    S.ui.q='';S.ui.type='';S.ui.page=1;DC.reports.record(S.result);DC.log('Validated '+e.name+': '+r.summary.total+' issues');
    DC.loading(false);DC.toast('Validation finished: '+r.summary.total+' issues');DC.go('results')}
  catch(err){DC.loading(false);DC.toast('Validation failed: '+err.message,'error')}},40)}
function filtered(){const q=S.ui.q.toLowerCase();
  return S.result.issues.filter(i=>(!S.ui.type||i.type===S.ui.type)&&(!q||[i.row,i.col,T[i.type],i.value,i.detail].join(' ').toLowerCase().includes(q)))}
function resTable(){const f=filtered(),per=50,pages=Math.max(1,Math.ceil(f.length/per));S.ui.page=Math.min(S.ui.page,pages);
  const rows=f.slice((S.ui.page-1)*per,S.ui.page*per);
  $('resTable').innerHTML=f.length?`${`<div class="tablewrap"><table><thead><tr><th>Row</th><th>Column</th><th>Issue</th><th>Value</th><th>Detail</th></tr></thead><tbody>${rows.map(i=>`<tr><td>${i.row||'—'}</td><td>${esc(i.col)}</td><td><span class="tag t-${i.type}">${T[i.type]}</span></td><td title="${esc(i.value)}">${esc(i.value)}</td><td title="${esc(i.detail)}">${esc(i.detail)}</td></tr>`).join('')}</tbody></table></div>`}
  <div class="pager"><span class="muted small">${f.length} issues</span><button class="btn ghost" data-act="page" data-d="-1"${S.ui.page<=1?' disabled':''}>Previous</button><span>Page ${S.ui.page} of ${pages}</span><button class="btn ghost" data-act="page" data-d="1"${S.ui.page>=pages?' disabled':''}>Next</button></div>`
  :(S.result.issues.length?DC.empty('⌕','No matching issues','Try a different search or category.'):DC.empty('✓','No issues found','Every record passed the selected checks.'))}
function results(){const el=$('v-results'),r=S.result;
  if(!r)return el.innerHTML=`<div class="card">${DC.empty('◎','No results yet','Run a validation to see issues here.','Go to validate','validate')}</div>`;
  const s=r.summary,card=(n,l,c)=>`<div class="stat ${c||''}"><div class="n">${n}</div><div class="l">${l}</div></div>`,max=Math.max(1,...Object.values(s.byType));
  el.innerHTML=`<p class="muted">${esc(r.file)}${r.sheet?' / '+esc(r.sheet):''} · ${new Date(r.time).toLocaleString()}</p>
  <div class="stats">${card(s.rows,'Records checked')}${card(s.valid,'Valid records','ok')}${card(s.invalid,'Invalid records','bad')}${card(s.total,'Total issues','warn')}</div>
  <div class="card"><h2>Issue categories</h2><div class="bars">${Object.keys(T).map(k=>`<div class="bar"><span>${T[k]}</span><div class="track"><div class="fill" style="width:${100*s.byType[k]/max}%"></div></div><b>${s.byType[k]}</b></div>`).join('')}</div></div>
  <div class="card"><div class="row" style="margin-bottom:.8rem"><h2 class="grow">Issue details</h2><button class="btn" data-act="dl-csv">CSV</button><button class="btn" data-act="dl-xlsx">Excel</button><button class="btn ghost" data-act="dl-sum">Summary</button><button class="btn ghost" data-act="resetval">Reset</button></div>
  <div class="row" style="margin-bottom:.8rem"><input type="search" id="q" class="grow" placeholder="Search row, column or value" value="${esc(S.ui.q)}" aria-label="Search issues"><select data-sel="type" aria-label="Filter by category">${opt('','All categories',!S.ui.type)}${Object.keys(T).map(k=>opt(k,T[k]+' ('+s.byType[k]+')',S.ui.type===k)).join('')}</select></div>
  <div id="resTable"></div></div>`;
  $('q').addEventListener('input',ev=>{S.ui.q=ev.target.value;S.ui.page=1;resTable()});resTable()}
const R={dashboard:()=>DC.dashboard.render(),upload:()=>DC.upload.render(),preview,validate,results,reports:()=>DC.reports.render()};
DC.go=v=>{if(!R[v])v='dashboard';
  document.querySelectorAll('.view').forEach(s=>s.classList.toggle('active',s.id==='v-'+v));
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.view===v?'page':'false'));
  $('viewTitle').textContent=TITLES[v];R[v]();$('side').classList.remove('open');$('scrim').classList.remove('show');
  if(location.hash!=='#'+v)history.replaceState(null,'','#'+v);window.scrollTo(0,0)};
const redraw=()=>{const v=(location.hash||'#dashboard').slice(1);DC.go(v)};
function act(a,d){
  if(a==='browse')$('fileInput').click();
  else if(a==='sample')DC.upload.sample();
  else if(a==='run')run();
  else if(a==='clearfiles'){S.files=[];S.current=null;S.result=null;DC.log('Cleared uploaded files');DC.toast('All files cleared');redraw()}
  else if(a==='use'){const f=S.files.find(x=>x.id===d.id);if(f){S.current=f;S.result=null;DC.go('preview')}}
  else if(a==='rm'){const f=S.files.find(x=>x.id===d.id);S.files=S.files.filter(x=>x!==f);if(S.current===f){S.current=null;S.result=null}DC.toast('File removed');redraw()}
  else if(a==='resetval'){S.result=null;S.ui.q='';S.ui.type='';DC.log('Reset validation');DC.toast('Validation reset');DC.go('validate')}
  else if(a==='page'){S.ui.page+=+d.d;resTable()}
  else if(a==='dl-csv')DC.reports.exportCSV();
  else if(a==='dl-xlsx')DC.reports.exportExcel();
  else if(a==='dl-sum')DC.reports.exportSummary();
  else if(a==='hist-sum'){const e=DC.reports.hist().find(x=>x.id===d.id);if(e)DC.reports.exportSummary(e)}
  else if(a==='clear-hist'){DC.store.save('dc_history',[]);DC.toast('History cleared');redraw()}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act],[data-go],[data-view]');if(!b)return;
  if(b.dataset.go)DC.go(b.dataset.go);else if(b.dataset.view)DC.go(b.dataset.view);else act(b.dataset.act,b.dataset)});
document.addEventListener('change',ev=>{const t=ev.target;
  if(t.dataset.sel==='file'){S.current=S.files.find(f=>f.id===t.value);S.result=null;redraw()}
  else if(t.dataset.sel==='sheet'){try{DC.upload.loadSheet(S.current,t.value);S.result=null;S.opts.dupCols=[];DC.log('Switched to worksheet '+t.value)}catch(e){DC.toast(e.message,'error')}redraw()}
  else if(t.dataset.sel==='sample'){S.ui.sample=+t.value;preview()}
  else if(t.dataset.sel==='type'){S.ui.type=t.value;S.ui.page=1;resTable()}
  else if(t.dataset.rule)S.opts[t.dataset.rule]=t.checked;
  else if(t.dataset.dup!==undefined){const l=S.opts.dupCols,h=t.dataset.dup;S.opts.dupCols=t.checked?l.concat(h):l.filter(x=>x!==h)}});
document.addEventListener('DOMContentLoaded',()=>{
  DC.theme.init();
  $('newBtn').addEventListener('click',()=>{S.current=null;S.result=null;S.opts.dupCols=[];DC.log('Started a new validation');DC.go('upload')});
  $('menuBtn').addEventListener('click',()=>{$('side').classList.add('open');$('scrim').classList.add('show')});
  $('scrim').addEventListener('click',()=>{$('side').classList.remove('open');$('scrim').classList.remove('show')});
  window.addEventListener('hashchange',redraw);redraw()});
})();
