(()=>{'use strict';
const $=id=>document.getElementById(id), D=$('dialog');
const n=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
const safe=src=>{if(typeof src!=='string')return '';const p=src.replace(/^\/?AF-GD-portfolio\//,'').replace(/^\//,'');return /^images\//.test(p)&&!p.split('/').includes('..')&&!/[\\?#]/.test(p)?p:'';};
function picture(src,alt,loading='lazy'){const i=n('img');i.alt=alt||'';i.loading=loading;i.decoding='async';if(safe(src))i.src=safe(src);else i.hidden=true;i.addEventListener('error',()=>{i.hidden=true;const parent=i.parentElement;if(parent&&!parent.querySelector('.empty-image'))parent.append(n('span','Image unavailable','empty-image'));},{once:true});return i;}
const text=(id,v)=>$(id).textContent=v||'';
let data,cats=[],all=[],active=null,slides=[],index=0,focusBefore=null;
function card(title,desc,src,number,fn){const b=n('button',null,'tile');b.type='button';const h=n('div',null,'tile-head');h.append(n('span',number),n('span','↗'));const t=n('div',null,'thumb');t.append(picture(src,title,'eager'));b.append(h,t,n('h3',title));if(desc)b.append(n('p',desc));b.onclick=fn;return b;}
// Measure the full card, including its natural-ratio image and title. No CMS fields needed.
const masonryStates=new WeakMap();
function masonry(grid){
  if(!('ResizeObserver' in window))return;
  let state=masonryStates.get(grid);
  if(!state){
    let frame=0;
    const layout=()=>{
      frame=0;if(!grid.getClientRects().length)return;
      const style=getComputedStyle(grid),unit=parseFloat(style.getPropertyValue('--gallery-row'))||4;
      const gap=parseFloat(style.columnGap)||24;
      for(const tile of grid.children){
        const span=Math.max(1,Math.ceil((tile.getBoundingClientRect().height+gap)/unit));
        const value=String(span);if(tile.style.getPropertyValue('--masonry-span')!==value)tile.style.setProperty('--masonry-span',value);
      }
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(layout);};
    state={observer:new ResizeObserver(schedule),schedule};masonryStates.set(grid,state);
  }
  state.observer.disconnect();grid.classList.add('masonry');
  state.observer.observe(grid);
  for(const tile of grid.children)state.observer.observe(tile);
  state.schedule();
}
function gallery(c){location.hash='category='+encodeURIComponent(c.title);}
function route(){const h=location.hash;let c;try{if(h.startsWith('#category='))c=cats.find(x=>x.title===decodeURIComponent(h.slice(10)));}catch{}if(D.open)D.close();const was=!$('gallery').hidden;$('home').hidden=!!c;$('gallery').hidden=!c;if(c){text('gallery-label','/ '+String(cats.indexOf(c)+1).padStart(2,'0')+'  COLLECTION');text('gallery-title',c.title);text('gallery-desc',c.description);const g=$('gallery-projects');for(const wall of g.querySelectorAll('.project-wall'))masonryStates.get(wall)?.observer.disconnect();g.replaceChildren();g.classList.remove('tiles','masonry');g.classList.add('project-groups');c.projects.forEach((p,i)=>{
  const images=projectSlides(p),group=n('section',null,'project-group');
  const head=n('div',null,'project-group-head'),titleBox=n('div',null,'project-group-title');
  const heading=n('h3',p.title);heading.id='group-title-'+i;group.setAttribute('aria-labelledby',heading.id);
  titleBox.append(n('p','/ '+String(i+1).padStart(2,'0'),'label'),heading);
  const info=[p.year,p.status,p.recognition?'Published work':''].filter(Boolean).join(' · ');
  if(info)titleBox.append(n('p',info,'muted group-meta'));
  head.append(titleBox,n('span',images.length+(images.length===1?' image':' images'),'group-count'));group.append(head);
  const wall=n('div',null,'tiles project-wall');group.append(wall);g.append(group);
  images.forEach((slide,j)=>{
    const title=j===0?(p.cover_caption||'Image 01'):(slide.heading||slide.caption||'Image '+String(j+1).padStart(2,'0'));
    const tile=card(title,'',slide.image,String(j+1).padStart(2,'0')+' / '+String(images.length).padStart(2,'0'),()=>viewer(p,j));
    tile.querySelector('img').alt=slide.alt||p.title+' — '+title;
    tile.setAttribute('aria-label',p.title+' — '+(j===0?'Cover image':(slide.heading||slide.caption||'Image '+(j+1)))+' ('+(j+1)+' of '+images.length+')');
    wall.append(tile);
  });masonry(wall);
});document.title=c.title+' | '+data.artist;window.scrollTo(0,0);}else{masonry($('categories'));document.title=data.artist+' | Graphic Design';if(was||h)requestAnimationFrame(()=>{const t=$(h.slice(1));if(t&&!t.hidden)t.scrollIntoView();else if(was)window.scrollTo(0,0);});}}
function projectSlides(p){return [{image:p.cover,alt:p.cover_alt||p.title,caption:p.cover_caption},...(Array.isArray(p.sections)?p.sections:[]).filter(b=>safe(b.image))];}
function viewer(p,start=0){active=p;slides=projectSlides(p);index=Math.max(0,Math.min(slides.length-1,Number.isInteger(start)?start:0));focusBefore=document.activeElement;draw();if(!D.open)D.showModal();document.body.classList.add('modal-open');D.scrollTop=0;$('close').focus();}
// Fit the actual image, not a fixed landscape frame. The information panel is independent.
function fitViewer(){
  const im=D.querySelector('.viewer-img img');if(!im||!active)return;
  const ratio=im.naturalWidth&&im.naturalHeight?im.naturalWidth/im.naturalHeight:1;
  const w=document.documentElement.clientWidth,h=window.visualViewport?.height||window.innerHeight;
  const stacked=w<=760;
  const side=stacked?0:Math.min(330,Math.max(245,Math.round(w*.22)));
  const chrome=stacked?32:48;
  const gap=stacked?0:24;
  const maxW=Math.max(1,Math.min(1300,w-(stacked?24:48)-chrome-side-gap));
  const maxH=Math.max(100,stacked?Math.min(h*.48,600):Math.min(h-156,1100));
  const imgW=Math.floor(Math.min(maxW,maxH*ratio));
  const imgH=Math.floor(imgW/ratio);
  D.style.setProperty('--view-w',imgW+'px');D.style.setProperty('--view-h',imgH+'px');
  D.style.setProperty('--view-side',side+'px');
  D.style.setProperty('--view-panel-h',Math.max(140,Math.floor(h-156))+'px');
  D.style.setProperty('--view-dialog-w',(stacked?Math.min(w-24,Math.max(imgW+chrome,Math.min(440,w-24))):imgW+side+gap+chrome)+'px');
}
window.addEventListener('resize',fitViewer);window.visualViewport?.addEventListener('resize',fitViewer);
function draw(){
  const out=$('content'),s=slides[index];out.replaceChildren();
  const layout=n('div',null,'adaptive-viewer'),box=n('div',null,'viewer-img'),panel=n('div',null,'viewer-panel');
  const im=picture(s.image,s.alt||s.heading||active.title,'eager');box.append(im);
  im.addEventListener('load',()=>{if(im.isConnected)fitViewer();},{once:true});
  const heading=n('h2',active.title,'dialog-title');heading.id='viewer-title';panel.append(heading);
  const meta=[active.kind,active.year,active.status,active.tools].filter(Boolean).join(' · ');if(meta)panel.append(n('p',meta,'label'));
  if(slides.length>1){
    const row=n('div',null,'viewer-controls'),prev=n('button','←'),next=n('button','→'),count=n('span',`${index+1} / ${slides.length}`);
    prev.type=next.type='button';prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');count.setAttribute('aria-live','polite');prev.onclick=()=>move(-1,'Previous image');next.onclick=()=>move(1,'Next image');row.append(prev,count,next);panel.append(row);
    const strip=n('div',null,'thumbnail-strip');strip.setAttribute('aria-label','Project images');slides.forEach((slide,i)=>{const b=n('button');b.type='button';b.setAttribute('aria-label',`Image ${i+1}`);b.setAttribute('aria-current',String(i===index));const preview=n('div',null,'preview-image');preview.append(picture(slide.image,slide.alt||slide.heading||active.title));b.append(preview,n('span',String(i+1).padStart(2,'0')+' · '+(slide.heading||slide.caption||(i===0?'Cover image':'Image '+(i+1))),'preview-label'));b.onclick=()=>{const y=panel.scrollTop;index=i;draw();const nextPanel=out.querySelector('.viewer-panel');if(nextPanel)nextPanel.scrollTop=y;const selected=out.querySelector(`[aria-label="Image ${i+1}"]`);selected?.focus({preventScroll:true});};strip.append(b);});panel.append(n('p','Project images','preview-heading'),strip);
  }
  if(s.heading||s.caption||s.text)panel.append(n('p',[s.heading,s.caption,s.text].filter(Boolean).join('\n'),'slide-caption'));
  if(active.description)panel.append(n('p',active.description,'muted project-desc'));
  for(const b of active.sections||[])if(!safe(b.image)&&(b.heading||b.text))panel.append(n('p',[b.heading,b.text].filter(Boolean).join('\n'),'project-desc'));
  if(active.recognition)panel.append(n('p',active.recognition,'muted'));
  layout.append(box,panel);out.append(layout);fitViewer();
}
function move(dir,label){if(!active||slides.length<2)return;index=(index+dir+slides.length)%slides.length;draw();if(label)$('content').querySelector(`[aria-label="${label}"]`)?.focus({preventScroll:true});}
$('close').onclick=()=>D.close();D.addEventListener('close',()=>{document.body.classList.remove('modal-open');active=null;if(focusBefore?.isConnected)focusBefore.focus();});D.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}});
D.addEventListener('click',e=>{if(e.target===D){const r=D.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)D.close();}});
function render(d){data=d;for(const [key,id] of Object.entries({artist:'artist',role:'role',location:'location',edition:'edition',intro:'intro-text',hero_caption:'hero-caption',work_text:'work-text',about:'about-text',contact:'contact-text'}))text(id,d[key]);text('footer-name',d.artist+' / PORTFOLIO');const hero=$('hero-image');if(safe(d.hero_image))hero.src=safe(d.hero_image);hero.alt=d.hero_alt||'';$('hero-caption').hidden=!d.hero_caption;$('contact').hidden=!d.contact?.trim();$('nav-contact').hidden=$('contact').hidden;
// Read legacy data as a fallback, so a staged upload does not blank the site.
let raw=Array.isArray(d.categories)?d.categories:[];if(!raw.length&&Array.isArray(d.projects)){const grouped=new Map();for(const p of d.projects){const name=p.category||p.title;if(!grouped.has(name))grouped.set(name,{title:name,projects:[]});grouped.get(name).projects.push(p);}raw=[...grouped.values()];}
cats=raw.filter(c=>c.title&&!c.hidden).map(c=>({...c,projects:(Array.isArray(c.projects)?c.projects:[]).filter(p=>p.title&&safe(p.cover))})).filter(c=>c.projects.length);all=cats.flatMap(c=>c.projects);const grid=$('categories');grid.replaceChildren();cats.forEach((c,i)=>grid.append(card(c.title,c.description,safe(c.cover)?c.cover:c.projects[0].cover,String(i+1).padStart(2,'0')+' / '+c.projects.length+(c.projects.length===1?' PROJECT':' PROJECTS'),()=>gallery(c))));masonry(grid);const f=all.find(p=>p.featured&&p.recognition);$('recognition').hidden=!f;document.querySelector('nav a[href="#recognition"]').hidden=!f;if(f){$('feature-image').src=safe(f.cover);$('feature-image').alt=f.cover_alt||f.title;text('feature-label','PUBLISHED WORK'+(f.year?' / '+f.year:''));text('feature-title','Selected for publication.');text('feature-text',f.recognition);$('feature-open').onclick=()=>viewer(f);}const cred=$('credentials');cred.replaceChildren();if(d.training)cred.append(n('p',d.training));for(const p of all.filter(p=>p.recognition)){const entry=n('div',null,'recognition-entry'),b=n('button',p.title+' ↗');b.type='button';b.onclick=()=>viewer(p);entry.append(b,n('p',p.recognition,'muted'));cred.append(entry);}text('load-status',cats.length?'':'No projects yet.');$('load-status').hidden=!!cats.length;window.addEventListener('hashchange',route);route();}
fetch('data/portfolio.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Portfolio unavailable');return r.json();}).then(render).catch(e=>{text('load-status','Portfolio could not be loaded. Please refresh.');console.error(e);});
})();
