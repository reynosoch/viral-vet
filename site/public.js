'use strict';
(() => {
  const paths = {
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon:'<path d="M20 15a8.5 8.5 0 0 1-11-11A8.6 8.6 0 1 0 20 15Z"/>',
    'arrow-right':'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    'arrow-left':'<path d="M20 12H5m6-6-6 6 6 6"/>',
    'arrow-up-right':'<path d="M6 18 18 6M7 6h11v11"/>',
    'arrow-down':'<path d="M12 4v15m-6-6 6 6 6-6"/>',
    'chevron-right':'<path d="m9 18 6-6-6-6"/>',
    'chevron-left':'<path d="m15 18-6-6 6-6"/>',
    check:'<path d="m4 12 5 5L20 6"/>', x:'<path d="m6 6 12 12M18 6 6 18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    folder:'<path d="M3 8V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8Z"/>',
    paw:'<ellipse cx="5.5" cy="10" rx="2" ry="2.6"/><ellipse cx="10" cy="6" rx="2" ry="2.6"/><ellipse cx="16" cy="6.8" rx="2" ry="2.6"/><ellipse cx="20" cy="11.5" rx="1.8" ry="2.4"/><path d="M7 16c1.4-1.1 2.2-4.4 5-4.4 2.5 0 3.5 2.8 5 4.4 2.4 2.8.3 5.3-2.4 4.4-1.4-.6-3.5-.8-5.2 0C6.5 21.5 4.8 18.5 7 16Z"/>',
    syringe:'<path d="m17 3 4 4m-1.5-1.5-4 4M14 6l4 4M4 20l3-3m1-5 4 4m-7-.5L15 6l3 3-9.5 10H5z"/>',
    stethoscope:'<path d="M4 3v5a5 5 0 0 0 10 0V3m-12 0h4m6 0h4M9 13v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="10" r="2.5"/>',
    'heart-pulse':'<path d="M3 11c-2-6 5-11 9-5 5-6 12-1 9 5m-1 4-8 7-8-7m-2-2h5l2-4 4 8 2-4h7"/>',
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-3 9h18c-1-2-3-3-3-9Zm-8 12a2.3 2.3 0 0 0 4 0"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13m-18-12h.01M3 12h.01M3 18h.01"/>',
    refresh:'<path d="M3 11a9 9 0 0 1 15-6l3 3m0-5v5h-5m5 5a9 9 0 0 1-15 6l-3-3m0 5v-5h5"/>',
    'circle-check':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    message:'<path d="M4 4h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-6 4V5a1 1 0 0 1 1-1Z"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1.5"/><path d="M9 12h6m-6 4h4"/>',
    navigation:'<path d="m21 3-7 18-3-8-8-3Z"/>',
    pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    phone:'<path d="m7 3 3 5-2.4 2.3a16 16 0 0 0 6.1 6.1L16 14l5 3c.3 2.1-1.4 4.2-3.7 4C10.5 20.2 3.8 13.5 3 6.8 2.8 4.4 4.8 2.7 7 3Z"/>',
    star:'<path d="m12 2 3 6.1 6.7 1-4.8 4.7 1.1 6.7-6-3.2-6 3.2 1.1-6.7-4.8-4.7 6.7-1Z"/>',
    edit:'<path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15Z"/>',
    filter:'<path d="M3 6h18M6 12h12m-9 6h6"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    cat:'<path d="M4 11 3 3l7 4a10 10 0 0 1 4 0l7-4-1 8c2 7-3 10-8 10s-10-3-8-10Z"/><path d="M7 12h1m8 0h1m-7 3 2 2 2-2"/>',
    history:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v5.8l3.8 2.3"/>',
    external:'<path d="M13 3h8v8M21 3 10 14M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>'
  };
  paths['check-circle'] = paths['circle-check'];
  function icon(name, className='') {
    if(!Object.hasOwn(paths,name)) return '';
    return '<svg class="ui-icon '+className+'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[name]+'</svg>';
  }
  window.alphaIcon = icon;
  function expandIcons(root) {
    for(const slot of root.querySelectorAll('[data-icon]')) slot.innerHTML=icon(slot.dataset.icon);
  }
  const archive = 'https://www.findhealthclinics.org/MX/Chihuahua/269801533034821/Alpha-Hospital-Veterinario%3A-el-trato-humano-para-su-mascota';
  const reviewsSource='https://clubmascotahospital.com/lugares/alpha-clinica-veterinaria/#opiniones';
  const history = [
    {date:'1994',label:'4 de octubre de 1994',title:'Alpha abre sus puertas',body:'En una publicación de aniversario, Alpha sitúa su apertura formal el 4 de octubre de 1994. Su historia en Chihuahua reúne medicina y cirugía para perros y gatos.',brand:true},
    {date:'2024',label:'Marzo de 2024',title:'Prevención en comunidad',body:'El archivo de Alpha conserva la difusión de una jornada de vacunación antirrábica. Esta publicación documenta una campaña pasada.',symbol:'syringe'},
    {date:'2024',label:'5 de octubre de 2024',title:'Plantas por alimento',body:'Alpha difundió un trueque de plantas por alimento para mascotas en Ocampo 806, una actividad comunitaria por el bienestar animal.',symbol:'paw'},
    {date:'2025',label:'Octubre de 2025',title:'31 años de atención',body:'La clínica conmemoró 31 años de trayectoria en octubre de 2025. La publicación de aniversario forma parte de su archivo público.',symbol:'history'}
  ];
  const reviews = [
    {title:'La reputación en cifras',label:'Corte del 1 de septiembre de 2026',body:'Club Mascota Hospital registró 4.6 de 5 con 210 opiniones. Es una referencia histórica de la ficha de Ocampo.',score:true},
    {title:'Paciencia en consulta',label:'Julio de 2026',body:'Una persona destaca la paciencia con la que atendieron a su mascota durante la visita.'},
    {title:'Cirugía y atención dental',label:'Junio de 2026',body:'Una familia relata la cirugía y limpieza dental de su perrita de 13 años y agradece el trato que recibió.'},
    {title:'Atención a gatos',label:'Mayo de 2026',body:'Una persona cuenta que lleva a todos sus gatos a la clínica y valora positivamente la atención.'}
  ];
  function sourceLink(url,label) {
    return '<a class="text-link" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+icon('external')+'</a>';
  }
  function historySlide(item) {
    const identity=item.brand?'<div class="identity-seal media-frame" data-loading><img src="alpha-avatar.webp" width="96" height="96" loading="lazy" alt="Logotipo de referencia de Alpha"></div>':icon(item.symbol,'milestone-icon');
    return '<div class="history-art" aria-hidden="true">'+identity+'<strong>'+item.date+'</strong></div><div class="slide-copy"><p class="slide-label">'+item.label+'</p><h3>'+item.title+'</h3><p>'+item.body+'</p>'+sourceLink(archive,'Consultar archivo de Alpha')+'</div>';
  }
  function reviewSlide(item) {
    const visual=item.score?'<div class="review-score"><strong>4.6</strong><span> / 5</span>'+icon('star')+'</div>':'<div class="review-symbol">'+icon('message')+'</div>';
    return '<div class="review-content">'+visual+'<div class="slide-copy"><p class="slide-label">'+item.label+'</p><h3>'+item.title+'</h3><p>'+item.body+'</p>'+sourceLink(reviewsSource,item.score?'Consultar el corte histórico':'Leer opinión en la fuente')+'</div></div>';
  }
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stopRotation;
  function setupCarousel(root) {
    const isHistory=root.dataset.carousel==='history';
    const data=isHistory?history:reviews;
    const type=isHistory?'historias':'opiniones';
    const markup=data.map((item,i)=>'<div class="carousel-slide" role="group" aria-roledescription="diapositiva" aria-label="'+(i+1)+' de '+data.length+'">'+(isHistory?historySlide(item):reviewSlide(item))+'</div>').join('');
    const dots=data.map((item,i)=>'<button class="position-dot" type="button" aria-label="Ver '+item.title+'" data-index="'+i+'"></button>').join('');
    root.innerHTML='<div class="carousel-track" tabindex="0" aria-label="Recorrer '+type+'">'+markup+'</div><div class="carousel-foot"><div class="positions" role="group" aria-label="Elegir diapositiva">'+dots+'</div><span class="sr-only" role="status"></span><div class="carousel-arrows"><button type="button" class="icon-btn" data-step="-1" aria-label="Anterior">'+icon('chevron-left')+'</button><button type="button" class="icon-btn" data-step="1" aria-label="Siguiente">'+icon('chevron-right')+'</button></div></div>';
    root.setAttribute('role','region');root.setAttribute('aria-roledescription','carrusel');root.setAttribute('aria-label',type);
    const track=root.querySelector('.carousel-track');
    const slides=[...track.children];
    const buttons=[...root.querySelectorAll('[data-index]')];
    const prev=root.querySelector('[data-step="-1"]'), next=root.querySelector('[data-step="1"]');
    let active=-1, pendingFrame=0;
    function current() { return Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth)))); }
    function update() {
      pendingFrame=0;
      const n=current();
      if(active===n)return;
      active=n;prev.disabled=n===0;next.disabled=n===slides.length-1;
      slides.forEach((slide,i)=>{
        const selected=i===n;
        slide.setAttribute('aria-hidden',String(!selected));
        slide.querySelectorAll('a,button').forEach(a=>{a.tabIndex=selected?0:-1;});
        buttons[i].setAttribute('aria-current',selected?'true':'false');
      });
      root.querySelector('[role=status]').textContent=data[n].title+', '+(n+1)+' de '+data.length;
    }
    function go(index) {
      index=Math.max(0,Math.min(slides.length-1,index));
      const left=track.clientWidth*index;
      try{track.scrollTo({left,behavior:reduced()?'auto':'smooth'});}catch{track.scrollLeft=left;}
    }
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-step'))go(current()+Number(button.dataset.step));
      else if(button.hasAttribute('data-index'))go(Number(button.dataset.index));
    });
    root.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      if(event.key==='Home')go(0);
      else if(event.key==='End')go(slides.length-1);
      else go(current()+(event.key==='ArrowRight'?1:-1));
    });
    track.addEventListener('scroll',()=>{if(!pendingFrame) pendingFrame=requestAnimationFrame(update);},{passive:true});
    update();
    if (!isHistory || !('IntersectionObserver' in window)) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'rotation-toggle';
    root.querySelector('.carousel-arrows').prepend(toggle);
    let enabled = true, visible = false, timer;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function schedule() {
      clearTimeout(timer);
      root.querySelector('[role=status]').setAttribute('aria-live', enabled && !motion.matches ? 'off' : 'polite');
      toggle.hidden = motion.matches;
      toggle.textContent = enabled ? 'Pausar' : 'Reanudar';
      toggle.setAttribute('aria-label', toggle.textContent + ' avance automático');
      if (!enabled || !visible || motion.matches || document.hidden) return;
      timer = setTimeout(() => {
        go((current() + 1) % slides.length);
        schedule();
      }, 6000);
    }
    function pause() { enabled = false; schedule(); }
    root.addEventListener('focusin', event => { if (event.target !== toggle) pause(); });
    root.addEventListener('pointerdown', event => { if (!toggle.contains(event.target)) pause(); });
    toggle.addEventListener('click', () => { enabled = !enabled; schedule(); });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .4;
      schedule();
    }, {threshold:[0,.4]});
    visibility.observe(root);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    stopRotation = () => {
      clearTimeout(timer);
      visibility.disconnect();
      motion.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
    schedule();
  }
  function setupMedia(root) {
    for(const frame of root.querySelectorAll('[data-loading]')) {
      const img=frame.querySelector('img');
      if(!img)continue;
      const finish=()=>{frame.removeAttribute('data-loading');};
      if(img.complete)finish();
      else {img.addEventListener('load',finish,{once:true});img.addEventListener('error',finish,{once:true});}
    }
  }
  // Scroll position, not GPS or device-motion sensors. iPadOS can advertise
  // a desktop UA, so detect its touch capability even with a paired trackpad.
  function isTouchMotionDevice(nav,coarse) {
    return /iPhone|iPad|iPod|Android/i.test(nav.userAgent||'') ||
      (/Mac/i.test(nav.platform||'') && nav.maxTouchPoints>1) ||
      (coarse && nav.maxTouchPoints>0);
  }
  function scrollFocus(top,height,viewportHeight) {
    const middle=top+height/2;
    if(top>=viewportHeight||top+height<=0)return 0;
    const distance=Math.abs(middle-viewportHeight*.52);
    const focus=Math.max(0,1-distance/Math.max(1,viewportHeight*.47));
    return Math.round(focus*20)/20;
  }
  function setupTouchScroll(root) {
    const coarse=window.matchMedia('(pointer: coarse)');
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const items=[...root.querySelectorAll('.service-grid article,.flow-cards article,.clinic-facts > div,.location address p,.history-carousel,.review-carousel,.hero-note,.hero .actions')];
    let frame=0,enabled=false,previousScroll=window.scrollY,dir=1;
    const cache=new Map();
    const viewport=window.visualViewport;
    function clear(){
      root.classList.remove('touch-scroll-motion');
      for(const item of items){
        item.classList.remove('scroll-reactive','scroll-near');
        for(const name of ['--scroll-lift','--scroll-turn','--scroll-scale','--scroll-arrow','--scroll-copy'])item.style.removeProperty(name);
      }
      cache.clear();
    }
    function paint(){
      frame=0;if(!enabled||document.hidden)return;
      const height=viewport?.height||window.innerHeight;
      const offset=viewport?.offsetTop||0;
      const y=window.scrollY;
      if(Math.abs(y-previousScroll)>1)dir=y>previousScroll?1:-1;
      previousScroll=y;
      // Read all geometry before writing any styles. Quantization reduces
      // CSS updates during momentum scroll on Safari.
      const values=items.map(item=>{
        const rect=item.getBoundingClientRect();
        return [item,scrollFocus(rect.top-offset,rect.height,height)];
      });
      for(const [item,f] of values){
        const signature=f+':'+(f?dir:0);
        if(cache.get(item)===signature)continue;
        cache.set(item,signature);
        item.style.setProperty('--scroll-lift',(-12*f).toFixed(2)+'px');
        item.style.setProperty('--scroll-turn',(dir*15*f).toFixed(2)+'deg');
        item.style.setProperty('--scroll-scale',(1+.20*f).toFixed(3));
        item.style.setProperty('--scroll-arrow',(11*f).toFixed(2)+'px');
        item.style.setProperty('--scroll-copy',(-3*f).toFixed(2)+'px');
        // Hysteresis avoids repeatedly restarting animations at the boundary.
        if(f>=.56)item.classList.add('scroll-near');
        else if(f<.22)item.classList.remove('scroll-near');
      }
    }
    function schedule(){if(enabled&&!frame&&!document.hidden)frame=window.requestAnimationFrame(paint)}
    function configure(){
      const next=!motion.matches&&isTouchMotionDevice(navigator,coarse.matches);
      if(next===enabled)return;
      enabled=next;
      if(!enabled){if(frame)window.cancelAnimationFrame(frame);frame=0;clear();return}
      root.classList.add('touch-scroll-motion');
      for(const item of items)item.classList.add('scroll-reactive');
      schedule();
    }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    viewport?.addEventListener('resize',schedule,{passive:true});
    viewport?.addEventListener('scroll',schedule,{passive:true});
    document.addEventListener('visibilitychange',schedule);
    function listen(q){if(q.addEventListener)q.addEventListener('change',configure);else q.addListener?.(configure)}
    function unlisten(q){if(q.removeEventListener)q.removeEventListener('change',configure);else q.removeListener?.(configure)}
    listen(coarse);listen(motion);configure();
    return ()=>{
      enabled=false;if(frame)window.cancelAnimationFrame(frame);frame=0;
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      viewport?.removeEventListener('resize',schedule);
      viewport?.removeEventListener('scroll',schedule);
      document.removeEventListener('visibilitychange',schedule);
      unlisten(coarse);unlisten(motion);clear();
    };
  }
  let observer, stopTouchScroll;
  function dispose() {
    stopTouchScroll?.();
    stopTouchScroll=undefined;
    observer?.disconnect();
    stopRotation?.();
    stopRotation = undefined;
  }
  function init(root) {
    expandIcons(root);
    const portrait=root.querySelector('.pet-portrait');
    portrait?.addEventListener('click', () => {
      portrait.setAttribute('aria-pressed', String(portrait.getAttribute('aria-pressed') !== 'true'));
    });
    const cta=root.querySelector('.booking-cta');
    cta?.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || reduced() || !cta.animate || !cta.getAnimations) return;
      for (const animation of cta.getAnimations()) {
        if (animation.animationName === 'booking-shake') animation.cancel();
      }
      cta.animate([
        {transform:'none'}, {transform:'translateX(-4px) rotate(-1.5deg)'},
        {transform:'translateX(4px) rotate(1.5deg)'}, {transform:'translateX(-2px)'}, {transform:'none'}
      ], {duration:430, easing:'ease-in-out'});
    });
    root.querySelectorAll('[data-carousel]').forEach(setupCarousel);
    setupMedia(root);
    stopTouchScroll=setupTouchScroll(root);
    if(!reduced() && 'IntersectionObserver' in window) {
      observer=new IntersectionObserver(entries=>{
        for(const entry of entries) if(entry.isIntersecting){
          const node=entry.target;
          if(node.classList.contains('map-image')){
            const center=entry.boundingClientRect.top+entry.boundingClientRect.height/2;
            if(center<entry.intersectionRect.top||center>entry.intersectionRect.bottom)continue;
          }
          node.classList.add('is-visible');
          observer.unobserve(node);
        }
      },{threshold:[0,.05,.15,.3,.5,.55,.7,.85,1]});
      root.querySelectorAll('.reveal, .history-carousel, .map-card figcaption, .trust').forEach(node=>{
        node.classList.add('will-reveal');observer.observe(node);
      });
      const map=root.querySelector('.map-image');
      if(map) { map.classList.add('awaiting-marker'); observer.observe(map); }
    }
  }
  document.querySelector('.skip').addEventListener('click',event=>{
    event.preventDefault();
    const content=document.querySelector('main');
    content.focus({preventScroll:true});
    content.scrollIntoView({block:'start',behavior:'auto'});
  });
  expandIcons(document.querySelector('header'));
  const themeButton=document.querySelector('.theme-toggle');
  const syncThemeButton=()=>{
    const dark=document.documentElement.dataset.theme==='dark';
    themeButton.setAttribute('aria-pressed',String(dark));
    themeButton.title=dark?'Cambiar a modo día':'Cambiar a modo noche';
  };
  syncThemeButton();
  window.addEventListener('alpha-theme',syncThemeButton);
  themeButton.addEventListener('click',()=>window.AlphaTheme.toggle());
  expandIcons(document.querySelector('footer'));
  const toggle=document.querySelector('.nav-toggle'), mobile=document.querySelector('#mobile-links');
  function menu(open) {
    mobile.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Cerrar navegación':'Abrir navegación');
    toggle.innerHTML=icon(open?'x':'menu');
  }
  toggle.addEventListener('click',()=>menu(mobile.hidden));
  mobile.addEventListener('click',()=>menu(false));
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!mobile.hidden){menu(false);toggle.focus();}});
  window.addEventListener('hashchange',()=>menu(false));
  window.AlphaPublic={init,dispose};
})();
