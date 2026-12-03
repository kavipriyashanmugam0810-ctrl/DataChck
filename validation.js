(function(){
const DC=window.DC=window.DC||{};
const EMAIL=/^[^\s@,;]+@[^\s@,;]+\.[A-Za-z]{2,}$/;
const TYPES={missing:'Missing value',dupRow:'Duplicate row',dupVal:'Duplicate value',email:'Invalid email',phone:'Invalid phone',date:'Invalid date',empty:'Empty column',format:'Inconsistent format'};
const blank=v=>v==null||String(v).trim()==='';
const phoneOk=v=>{const s=String(v).trim();if(!/^\+?[\d\s().-]+$/.test(s))return false;const n=s.replace(/\D/g,'').length;return n>=7&&n<=15};
const dim=(y,m,d)=>m>=1&&m<=12&&d>=1&&d<=new Date(y,m,0).getDate();
function dateInfo(v){const s=String(v).trim();let m;
  if(m=s.match(/^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/))return{ok:dim(+m[1],+m[3],+m[4]),fmt:'YYYY'+m[2]+'MM'+m[2]+'DD'};
  if(m=s.match(/^(\d{1,2})([-/.])(\d{1,2})\2(\d{2}|\d{4})$/)){const y=m[4].length===2?2000+ +m[4]:+m[4],a=+m[1],b=+m[3];
    return{ok:dim(y,b,a)||dim(y,a,b),fmt:'nn'+m[2]+'nn'+m[2]+(m[4].length===2?'yy':'yyyy')}}
  return{ok:false,fmt:'?'}}
function sig(v){return String(v).trim().replace(/[A-Za-z]/g,'A').replace(/\d/g,'9').replace(/(.)\1+/g,'$1')}
function kind(name,vals){const n=name.toLowerCase(),nb=vals.filter(v=>!blank(v));
  const share=f=>nb.length?nb.filter(f).length/nb.length:0;
  if(/e-?mail/.test(n)||share(v=>EMAIL.test(String(v).trim()))>=.6)return'email';
  if(/phone|mobile|\btel\b|cell|contact.?(no|num)/.test(n))return'phone';
  if(/date|dob|birth|created|updated|\btime\b/.test(n)||share(v=>dateInfo(v).ok)>=.6)return'date';
  return'text'}
const DEFAULTS={missing:true,dupRows:true,email:true,phone:true,date:true,empty:true,format:true,dupCols:[]};
function run(headers,rows,opts){
  const o=Object.assign({},DEFAULTS,opts||{}),issues=[],bad=new Set(),cellBad=new Set();
  const add=(r,c,t,v,d)=>{issues.push({row:r,col:c,type:t,value:v==null?'':String(v),detail:d});if(r)bad.add(r);if(r&&c)cellBad.add(r+'|'+c)};
  headers.forEach((h,ci)=>{
    const vals=rows.map(r=>r[ci]),nb=vals.filter(v=>!blank(v));
    if(!nb.length){if(o.empty)add(0,h,'empty','','Every cell in this column is empty');return}
    if(o.missing)vals.forEach((v,i)=>{if(blank(v))add(i+2,h,'missing','','Cell is empty')});
    const k=kind(h,vals);
    if(k==='email'&&o.email)vals.forEach((v,i)=>{if(!blank(v)&&!EMAIL.test(String(v).trim()))add(i+2,h,'email',v,'Expected name@domain.tld')});
    if(k==='phone'&&o.phone)vals.forEach((v,i)=>{if(!blank(v)&&!phoneOk(v))add(i+2,h,'phone',v,'Expected 7-15 digits; only + ( ) - . and spaces allowed')});
    if(k==='date'&&o.date)vals.forEach((v,i)=>{if(!blank(v)&&!dateInfo(v).ok)add(i+2,h,'date',v,'Not a recognised or real calendar date')});
    if(o.format&&nb.length>=5){
      const f=k==='date'?v=>{const d=dateInfo(v);return d.ok?d.fmt:null}:k==='phone'?v=>phoneOk(v)?sig(v):null:k==='email'?null:
        (nb.filter(v=>/\d/.test(v)).length/nb.length>=.7?v=>sig(v):null);
      if(f){const cnt={};let tot=0;vals.forEach(v=>{if(blank(v))return;const s=f(v);if(s){cnt[s]=(cnt[s]||0)+1;tot++}});
        const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
        if(top&&top[1]/tot>=.7&&top[1]<tot)vals.forEach((v,i)=>{if(blank(v))return;const s=f(v);
          if(s&&s!==top[0]&&!cellBad.has((i+2)+'|'+h))add(i+2,h,'format',v,'Most values use pattern '+top[0]+'; this one uses '+s)})}}
  });
  if(o.dupRows){const seen=new Map();rows.forEach((r,i)=>{const key=r.map(v=>String(v).trim().toLowerCase()).join('\u0001'),first=seen.get(key);
    if(first===undefined)seen.set(key,i+2);else add(i+2,'(entire row)','dupRow',r.join(' | ').slice(0,120),'Same as row '+first)})}
  (o.dupCols||[]).forEach(h=>{const ci=headers.indexOf(h);if(ci<0)return;const seen=new Map();
    rows.forEach((r,i)=>{const v=String(r[ci]).trim().toLowerCase();if(!v)return;
      if(seen.has(v))add(i+2,h,'dupVal',r[ci],'Already used in row '+seen.get(v));else seen.set(v,i+2)})});
  issues.sort((a,b)=>a.row-b.row);
  const byType={};Object.keys(TYPES).forEach(t=>byType[t]=0);issues.forEach(i=>byType[i.type]++);
  return{issues,summary:{rows:rows.length,cols:headers.length,invalid:bad.size,valid:rows.length-bad.size,total:issues.length,byType,
    missing:byType.missing,duplicates:byType.dupRow,emptyCols:byType.empty}}}
DC.validation={run,TYPES,DEFAULTS,kind,dateInfo,phoneOk,EMAIL};
})();
