(function(){
const DC=window.DC=window.DC||{};
const MAX=25*1024*1024;
function parseCSV(text){
  if(text.charCodeAt(0)===0xFEFF)text=text.slice(1);
  const first=text.split(/\r?\n/,1)[0]||'';
  const d=[',',';','\t','|'].map(x=>[x,first.split(x).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const out=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;
    else if(c===d){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);out.push(row);row=[];f=''}
    else f+=c}
  if(f!==''||row.length){row.push(f);out.push(row)}
  return out}
function toTable(aoa){
  const rows=aoa.filter(r=>r.some(v=>String(v==null?'':v).trim()!==''));
  if(rows.length<2)throw new Error('No data rows found. A file needs a header row and at least one data row.');
  const n=Math.max.apply(null,rows.map(r=>r.length)),seen={};
  const headers=Array.from({length:n},(_,i)=>{let h=String(rows[0][i]==null?'':rows[0][i]).trim()||'Column '+(i+1);
    if(seen[h]){seen[h]++;h+=' ('+seen[h]+')'}else seen[h]=1;return h});
  return{headers,rows:rows.slice(1).map(r=>headers.map((_,i)=>r[i]==null?'':String(r[i])))}}
function loadSheet(e,name){
  const aoa=XLSX.utils.sheet_to_json(e.wb.Sheets[name],{header:1,raw:false,defval:''});
  const t=toTable(aoa);e.headers=t.headers;e.rows=t.rows;e.sheet=name}
async function readFile(file){
  if(!/\.(csv|xlsx|xls)$/i.test(file.name))throw new Error('Unsupported file type. Use .csv or .xlsx.');
  if(file.size===0)throw new Error('The file is empty.');
  if(file.size>MAX)throw new Error('The file is larger than 25 MB.');
  const e={id:'f'+Date.now()+Math.random().toString(36).slice(2,6),name:file.name,size:file.size,sheets:[],sheet:''};
  if(/\.csv$/i.test(file.name)){e.kind='CSV';Object.assign(e,toTable(parseCSV(await file.text())))}
  else{
    if(!window.XLSX)throw new Error('The Excel library did not load. Check your internet connection and reload the page.');
    e.kind='Excel';e.wb=XLSX.read(await file.arrayBuffer(),{type:'array'});e.sheets=e.wb.SheetNames.slice();
    if(!e.sheets.length)throw new Error('No worksheets found in this workbook.');
    loadSheet(e,e.sheets.find(n=>{try{loadSheet(e,n);return true}catch(x){return false}})||(()=>{throw new Error('Every worksheet is empty.')})())}
  return e}
async function handle(list){
  DC.loading(true,'Reading file…');let last;
  for(const f of Array.from(list)){
    try{const e=await readFile(f);DC.state.files.push(e);last=e;DC.log('Uploaded '+e.name+' ('+e.rows.length+' rows)');DC.toast('Loaded '+e.name)}
    catch(err){DC.toast(f.name+': '+err.message,'error')}}
  DC.loading(false);
  if(last){DC.state.current=last;DC.state.result=null;DC.go('preview')}else render()}
const SAMPLE='id,name,email,phone,join_date,city,notes\n1,Aisha Rahman,aisha@example.com,+60 12-345 6789,2024-01-15,Kuala Lumpur,\n2,Ben Tan,ben.tan@example,012-3456789,2024-02-30,Penang,\n3,Carla Gomez,carla@example.com,555-0100,2024-03-12,Ipoh,\n4,Dev Patel,,+91 98765 43210,15/03/2024,Johor Bahru,\n5,Eva Lim,eva@example.com,abc123,2024-04-01,Melaka,\n6,Aisha Rahman,aisha@example.com,+60 12-345 6789,2024-01-15,Kuala Lumpur,\n7,Farid Ali,farid@example.com,+60 11 2222 3333,2024-05-09,Kuching,\n8,Grace Wong,grace@example.com,,2024-06-21,Kota Kinabalu,\n9,Hana Yusof,hana@example.com,013-4455667,2024-07-04,Shah Alam,\n10,Ivan Chen,ivan@example.com,0164455667,2024-08-19,Petaling Jaya,\n11,Jia Wei,jia@example.com,+60 17 889 0011,not a date,Seremban,\n12,Ben Tan,ben2@example.com,012-3456789,2024-09-02,Penang,';
function sample(){const t=toTable(parseCSV(SAMPLE));
  const e=Object.assign({id:'f'+Date.now(),name:'sample_customers.csv',size:SAMPLE.length,kind:'CSV',sheets:[],sheet:''},t);
  DC.state.files.push(e);DC.state.current=e;DC.state.result=null;DC.log('Loaded sample data');DC.go('preview')}
const fmtSize=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
function render(){
  const el=document.getElementById('v-upload'),fs=DC.state.files,esc=DC.esc;
  el.innerHTML=`<div class="drop" id="drop"><h3>Drop a CSV or Excel file here</h3>
  <p class="muted">Up to 25 MB. .csv, .xlsx and .xls are supported.</p>
  <div class="row" style="justify-content:center"><button class="btn" data-act="browse">Browse files</button><button class="btn ghost" data-act="sample">Try sample data</button></div>
  <input type="file" id="fileInput" accept=".csv,.xlsx,.xls" multiple hidden></div>
  <div class="card"><div class="row"><h2 class="grow">Uploaded files</h2>${fs.length?'<button class="btn danger" data-act="clearfiles">Clear all files</button>':''}</div>
  ${fs.length?`<div class="tablewrap"><table><thead><tr><th>File</th><th>Type</th><th>Size</th><th>Rows × columns</th><th>Worksheets</th><th></th></tr></thead><tbody>${fs.map(f=>`<tr><td>${esc(f.name)}${DC.state.current===f?' <span class="tag t-empty">in use</span>':''}</td><td>${f.kind}</td><td>${fmtSize(f.size)}</td><td>${f.rows.length} × ${f.headers.length}</td><td>${f.sheets.length||'—'}</td><td><button class="btn ghost" data-act="use" data-id="${f.id}">Use</button> <button class="btn danger" data-act="rm" data-id="${f.id}">Remove</button></td></tr>`).join('')}</tbody></table></div>`
  :DC.empty('↑','No files yet','Upload a file to preview it and check it for problems.')}</div>`;
  const drop=document.getElementById('drop'),inp=document.getElementById('fileInput');
  ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,ev=>{ev.preventDefault();drop.classList.add('over')}));
  ['dragleave','drop'].forEach(n=>drop.addEventListener(n,ev=>{ev.preventDefault();drop.classList.remove('over')}));
  drop.addEventListener('drop',ev=>{if(ev.dataTransfer.files.length)handle(ev.dataTransfer.files)});
  inp.addEventListener('change',()=>{if(inp.files.length)handle(inp.files);inp.value=''})}
DC.upload={parseCSV,toTable,loadSheet,handle,sample,render,fmtSize};
})();
