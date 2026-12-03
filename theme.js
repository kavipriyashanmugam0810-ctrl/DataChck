(function(){
const DC=window.DC=window.DC||{};
DC.theme={
  get(){try{const s=localStorage.getItem('dc_theme');if(s)return s}catch(e){}
    return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'},
  set(t){document.documentElement.setAttribute('data-theme',t);
    try{localStorage.setItem('dc_theme',t)}catch(e){}
    const b=document.getElementById('themeBtn');if(b)b.textContent=t==='dark'?'Day theme':'Dark theme'},
  toggle(){this.set(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark')},
  init(){this.set(this.get());document.getElementById('themeBtn').addEventListener('click',()=>this.toggle())}
};
})();
