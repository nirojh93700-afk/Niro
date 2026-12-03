const { chromium } = require('playwright'); const fs=require('fs');
const S=process.argv[2]; const pieces=JSON.parse(fs.readFileSync(S+'/pieces.json','utf8')); const vue=fs.readFileSync(S+'/vue.js','utf8');
(async()=>{const b=await chromium.launch(); const K=process.env.K;
 const ctx=await b.newContext({viewport:{width:1280,height:900}});
 await ctx.addInitScript(k=>{try{sessionStorage.setItem('niv-admin-key',k)}catch(e){}},K);
 const p=await ctx.newPage(); await p.goto('https://nivcreation.fr/gestion/commandes',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(3000);
 await p.addScriptTag({content:vue});
 const out=await p.evaluate(async(pieces)=>{
  const st=document.createElement('style'); st.textContent=window.__stylePP; document.head.appendChild(st);
  // sous-onglet « Par produit » actif
  const subs=[...document.querySelectorAll('a.ash-subtab')]; const act=subs.find(a=>/File de production/.test(a.textContent)); const autre=subs.find(a=>a!==act);
  const n=act.cloneNode(true); n.removeAttribute('href'); n.innerHTML='Par produit <span style="display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:#c9a24b;color:#221a12;font-size:12px;font-weight:700">Nouveau</span>';
  act.className=autre.className; for(const at of ['aria-current','data-active']) act.removeAttribute(at); act.after(n);
  // fil d'Ariane
  for(const e of document.querySelectorAll('*')) if(e.children.length===0 && e.textContent.trim()==='File de production' && !e.closest('a') && !e.closest('h1')) e.textContent='Par produit';
  const fq=document.querySelector('.fq'); fq.innerHTML=window.__vuePP(pieces,'verres');
  // figer : feuilles de style + images en data:
  const toData=async(u)=>{try{const r=await fetch(u);const bl=await r.blob();return await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.readAsDataURL(bl)})}catch(e){return u}};
  let css='';for(const l of [...document.querySelectorAll('link[rel=stylesheet]')]){try{css+=await (await fetch(l.href)).text()+'\n'}catch(e){}}
  for(const s of [...document.querySelectorAll('style')]) css+=s.textContent+'\n';
  css=css.replace(/url\((['"]?)\/(?!\/)/g,'url($1https://nivcreation.fr/');
  const doc=document.documentElement.cloneNode(true); doc.querySelectorAll('script,link,noscript,iframe').forEach(x=>x.remove());
  for(const im of [...doc.querySelectorAll('img')]){const src=im.getAttribute('src');im.removeAttribute('srcset');im.removeAttribute('sizes');if(src&&!src.startsWith('data:'))im.setAttribute('src',await toData(new URL(src,location.href).href));}
  return {css, body:doc.querySelector('body').innerHTML, cls:document.documentElement.className+' | '+document.body.className};
 },pieces);
 fs.writeFileSync(S+'/fige.json',JSON.stringify(out)); await b.close(); console.log('ok',out.cls);})();
