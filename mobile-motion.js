/* GLCA mobile choreography. Native scrolling; desktop stays unchanged. */
(() => {
  if (!matchMedia('(max-width:900px)').matches) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const hero = $('#hero'), stick = $('.hstick'), count = $('#cnt');
  if (!hero || !stick || !count) return;
  const css = document.createElement('style');
  css.textContent = `
  @media(max-width:900px) and (prefers-reduced-motion:no-preference){
    html,body{overflow-x:clip}
    #hero{height:calc(max(530px,min(840px,100svh)) + 220px);overflow:visible}
    #hero .hstick{position:sticky;top:0;overflow:hidden}
    #hero .hfb{transform-origin:50% 55%}
    #s2 .stats li i{display:block;height:2px;top:-1px;transform-origin:left center}
    #s3 .steps{border-left-color:#ffffff30}
    #s3 .steps::before{content:"";position:absolute;left:-2px;top:0;width:2px;height:100%;background:var(--red);transform:scaleY(var(--line-progress,0));transform-origin:top}
    #s6 .cy .ln{overflow:hidden;padding:.04em 0;margin:-.04em 0}
    #s4 .pn .in{transform-origin:50% 50%}
    #s4 .pn:focus-visible{outline:3px solid var(--red);outline-offset:2px}
  }`;
  document.head.append(css);
  const cap = (v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth = v => {v=cap(v);return v*v*(3-2*v)};
  const imp = (el,k,v)=>{if(el)el.style.setProperty(k,String(v),'important')};
  // Geometry is measured on the natural layout, compensating for our own previous translation.
  const offsets = new WeakMap();
  const top = el => el.getBoundingClientRect().top-(offsets.get(el)||0);
  const enter = (el,vh,start=.95,end=.52) => smooth((vh*start-top(el))/(vh*(start-end)));
  const move=(el,y)=>{if(!el)return;offsets.set(el,y);imp(el,'translate','0 '+y.toFixed(2)+'px')};
  const fade=(el,p)=>imp(el,'opacity',p.toFixed(3));
  const reveals = all('.nat,.rd,.intro,.step,.bt,.lt,.quote .cl,.day .br>span,.ivl,.btn,.fcrest,.f1,.f2,.wm');
  const pictures = all('.pB,.pC,.grad,.pF,.pB2,.pJ');
  const panels = all('.pn');
  const stats = all('.stats li');
  const steps = $('.steps');
  const cy = all('.cy .ln>span');
  const sports = panels.map(p=>({el:p,images:[...p.querySelectorAll('.in img')]}));
  const hfb=$('.hfb'),hl=$('.hl'),sub=$('.hsub'),dim=$('#hdim');
  let queued=false;
  function frame(){
    queued=false;
    const vh=window.innerHeight;
    const hp=cap(-hero.getBoundingClientRect().top/220);
    const revealProgress=reveals.map(el=>enter(el,vh));
    const picProgress=pictures.map(el=>enter(el,vh,.98,.44));
    const panelProgress=panels.map(el=>enter(el,vh,.98,.53));
    const statProgress=stats.map(el=>enter(el,vh,.95,.56));
    const cyProgress=cy.map(el=>enter(el,vh,.96,.55));
    const numberProgress=enter(count.closest('.n40')||count,vh,1,.38);
    const lineProgress=steps?cap((vh*.7-top(steps))/Math.max(1,steps.offsetHeight)):0;
    imp(hfb,'scale',(1+hp*.095).toFixed(4));
    move(hl,-hp*38);fade(hl,1-hp*.48);
    move(sub,-hp*22);fade(sub,1-hp*.65);
    fade(dim,.12+hp*.2);
    count.textContent=String(Math.round(40*numberProgress));
    reveals.forEach((el,i)=>{const p=revealProgress[i];move(el,28*(1-p));fade(el,.25+.75*p)});
    pictures.forEach((el,i)=>{
      const p=picProgress[i],img=el.querySelector('img');
      imp(el,'clip-path','inset(0 '+((1-p)*12).toFixed(2)+'% 0 0)');
      move(el,(1-p)*16);
      imp(img,'scale',(1+.12*(1-p)).toFixed(4));
      fade(el,.55+.45*p);
    });
    panels.forEach((el,i)=>{
      const p=panelProgress[i];move(el,24*(1-p));fade(el,.48+.52*p);
      imp(el,'clip-path','inset('+((1-p)*8).toFixed(2)+'% 0 0 0)');
      imp(el.querySelector('.in'),'scale',(1+.085*(1-p)).toFixed(4));
    });
    stats.forEach((el,i)=>{const p=statProgress[i];fade(el,.35+.65*p);imp(el.querySelector('i'),'transform','scaleX('+p.toFixed(3)+')')});
    if(steps)steps.style.setProperty('--line-progress',lineProgress.toFixed(3));
    cy.forEach((el,i)=>{const p=cyProgress[i];move(el,el.offsetHeight*.75*(1-p));fade(el,.15+.85*p)});
  }
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(schedule);
  window.addEventListener('load',schedule,{once:true});
  // Sports photos advance only while their panel is in view; taps retain manual control.
  if('IntersectionObserver' in window){
    const timers=new Map(),manualUntil=new WeakMap();
    const stop=p=>{if(timers.has(p)){clearInterval(timers.get(p));timers.delete(p)}};
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
      const p=e.target;stop(p);
      if(e.isIntersecting&&e.intersectionRatio>=.65){
        timers.set(p,setInterval(()=>{if(!document.hidden&&Date.now()>(manualUntil.get(p)||0))p.click()},5000));
      }
    }),{threshold:[0,.65]});
    sports.forEach(({el,images})=>{if(images.length<2)return;el.addEventListener('click',e=>{if(e.isTrusted)manualUntil.set(el,Date.now()+10000)});observer.observe(el)});
  }
  reduced.addEventListener?.('change',()=>location.reload());
  schedule();
})();
