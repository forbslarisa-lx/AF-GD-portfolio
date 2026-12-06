(() => {
  const el = id => document.getElementById(id);
  const node = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const image = (path, alt) => {
    if (typeof path !== 'string' || !path) return null;
    const relative = path.replace(/^\/?AF-GD-portfolio\//, '').replace(/^\//, '');
    if (!relative.startsWith('images/') || relative.split('/').includes('..')) return null;
    const img = node('img'); img.src = relative; img.alt = alt || ''; img.loading = 'lazy'; return img;
  };
  fetch('data/portfolio.json', {cache:'no-cache'}).then(r => {if(!r.ok) throw Error('Content unavailable');return r.json();}).then(data => {
    for (const [key,id] of Object.entries({artist:'artist',role:'role',location:'location',edition:'edition',period:'period',intro:'intro-text',work_text:'work-text',about:'about-text',contact:'contact-text'})) if(typeof data[key]==='string') el(id).textContent=data[key];
    const hero = image(data.hero_image,data.hero_alt); if(hero){hero.loading='eager';el('hero-art').className='graphic uploaded';el('hero-art').removeAttribute('role');el('hero-art').removeAttribute('aria-label');el('hero-art').replaceChildren(hero);}
    if(!Array.isArray(data.projects)) return;
    el('projects').replaceChildren();
    data.projects.forEach((p,i)=>{
      const article=node('article'); const cover=image(p.cover,p.cover_alt);article.append(cover||node('div',String(i+1).padStart(2,'0'),'placeholder'));article.append(node('h3',p.title));
      if(p.description)article.append(node('p',p.description,'project-description'));
      if(Array.isArray(p.sections)&&p.sections.length){const details=node('details');details.append(node('summary','View project ↘'));for(const block of p.sections){const section=node('div',null,'project-block');if(block.heading)section.append(node('h4',block.heading));if(block.text)section.append(node('p',block.text));const img=image(block.image,block.alt);if(img)section.append(img);details.append(section);}article.append(details);}
      el('projects').append(article);
    });
  }).catch(error=>console.warn('Using initial portfolio content:',error));
})();
