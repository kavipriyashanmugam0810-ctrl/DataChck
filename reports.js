(function(){
const DC=window.DC=window.DC||{};
const KEY='dc_history';
const hist=()=>DC.store.load(KEY,[]);
function record(res){const h=hist();h.unshift({id:res.id,time:res.time,file:res.file,sheet:res.sheet,size:res.size,summary:res.summary});DC.store.save(KEY,h.slice(0,50))}
const safe=v=>/^[=+\-@\t\r]/.test(v)?"'"+v:v;
const cell=v=>{v=String(v==null?'':v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=a=>a.map(r=>r.map(cell).join(',')).join('\r\n');
function download(name,content,mime){
  const b=new Blob([content],{type:mime}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
const base=n=>String(n).replace(/\.[^.]+$/,'').replace(/[^\w.-]+/g,'_');
const stamp=()=>new Date().toISOString().slice(0,10);
function summaryRows(e){const s=e.summary,T=DC.validation.TYPES;
  return[['Metric','Value'],['File',e.file],['Worksheet',e.sheet||'n/a'],['Validated at',new Date(e.time).toLocaleString()],
   ['Records checked',s.rows],['Columns',s.cols],['Valid records',s.valid],['Invalid records',s.invalid],['Total issues',s.total]]
   .concat(Object.keys(T).map(k=>[T[k],s.byType[k]]))}
function issueRows(r){const T=DC.validation.TYPES;
  return[['Row','Column','Issue','Value','Detail']].concat(r.issues.map(i=>[i.row||'',i.col,T[i.type],safe(i.value),i.detail]))}
function needResult(){if(!DC.state.result){DC.toast('Run a validation first.','warn');return false}return true}
function exportCSV(){if(!needResult())return;const r=DC.state.result;
  download(base(r.file)+'_issues_'+stamp()+'.csv','\uFEFF'+toCSV(issueRows(r)),'text/csv;charset=utf-8');DC.log('Exported issues CSV for '+r.file);DC.toast('Issues CSV downloaded')}
function exportSummary(e){e=e||DC.state.result;if(!e)return needResult();
  download(base(e.file)+'_summary_'+stamp()+'.csv','\uFEFF'+toCSV(summaryRows(e)),'text/csv;charset=utf-8');DC.log('Exported summary for '+e.file);DC.toast('Summary CSV downloaded')}
function exportExcel(){if(!needResult())return;const r=DC.state.result;
  if(!window.XLSX)return DC.toast('The Excel library did not load. Check your internet connection and reload.','error');
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(summaryRows(r)),'Summary');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(issueRows(r)),'Issues');
  XLSX.writeFile(wb,base(r.file)+'_validation_'+stamp()+'.xlsx');DC.log('Exported Excel report for '+r.file);DC.toast('Excel report downloaded')}
function render(){
  const el=document.getElementById('v-reports'),h=hist(),r=DC.state.result,esc=DC.esc;
  el.innerHTML=`<div class="card"><h2>Download the current report</h2>
  ${r?`<p class="muted">Latest validation: <b>${esc(r.file)}</b>${r.sheet?' / '+esc(r.sheet):''} – ${r.summary.total} issues.</p>
  <div class="row"><button class="btn" data-act="dl-csv">Issues (CSV)</button><button class="btn" data-act="dl-xlsx">Full report (Excel)</button><button class="btn ghost" data-act="dl-sum">Summary (CSV)</button></div>`
  :DC.empty('⎙','No report to download','Validate a file first, then download the results here.','Go to upload','upload')}</div>
  <div class="card"><div class="row"><h2 class="grow">Validation history (this session)</h2>${h.length?'<button class="btn danger" data-act="clear-hist">Clear history</button>':''}</div>
  ${h.length?`<div class="tablewrap"><table><thead><tr><th>When</th><th>File</th><th>Records</th><th>Invalid</th><th>Issues</th><th></th></tr></thead><tbody>${h.map(e=>`<tr><td>${new Date(e.time).toLocaleTimeString()}</td><td>${esc(e.file)}${e.sheet?' / '+esc(e.sheet):''}</td><td>${e.summary.rows}</td><td>${e.summary.invalid}</td><td>${e.summary.total}</td><td><button class="btn ghost" data-act="hist-sum" data-id="${e.id}">Summary CSV</button></td></tr>`).join('')}</tbody></table></div>`
  :DC.empty('◷','History is empty','Each validation you run appears here until you close the browser tab.')}</div>`}
DC.reports={hist,record,exportCSV,exportExcel,exportSummary,render,toCSV,summaryRows,issueRows};
})();
