// Masthead with the Title reveal. Deep links open directly at their section.
(() => {
  const body = document.body;
  const hero = document.querySelector('.mf-hero');
  if (!hero) return;
  const picture = hero.querySelector('picture');
  const image = picture.querySelector('img');
  const title = hero.querySelector('.mf-name');
  const eyebrow = hero.querySelector('.mf-eyebrow');
  const copy = hero.querySelector('.mf-identity p');
  const actions = hero.querySelector('.mf-actions');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dispose = () => {};
  const root = document.documentElement;
  const release = () => root.removeAttribute('data-mf-loading');

  function play() {
    dispose();
    if (reduced.matches || !hero.animate) {
      release();
      return;
    }
    const events = new AbortController();
    const cleanups = [];
    const animations = [];
    const layers = [];
    const ease = 'cubic-bezier(.2,.76,.21,1)';
    const smooth = 'cubic-bezier(.65,0,.19,1)';
    const animate = (node,frames,duration,delay=0,easing=ease) => {
      const animation = node.animate(frames,{duration,delay,easing,fill:'backwards'});
      animations.push(animation);
      return animation;
    };
    const layer = cls => {
      const el = document.createElement('div');
      el.className = 'mf-motion-layer ' + cls;
      el.setAttribute('aria-hidden','true');
      body.append(el);
      layers.push(el);
      return el;
    };
    const rise = (node,delay,distance=17) => animate(node,[
      {opacity:0,transform:'translateY('+ distance +'px)'},{opacity:1,transform:'none'}
    ],740,delay);
    const on = (node,type,fn) => node.addEventListener(type,fn,{signal:events.signal,passive:true});
    let finished = false;
    const endIntro = () => {
      finished = true;
      release();
      for (const a of animations) a.cancel();
      for (const el of layers) el.remove();
    };
    dispose = () => {
      events.abort();
      endIntro();
      for (const reset of cleanups) reset();
    };
    on(hero,'focusin',endIntro);
    on(window,'keydown',e=>{ if (e.key === 'Escape') endIntro(); });
    const identity = hero.querySelector('.mf-identity');
    function fitPhoto() {
      const gap = parseFloat(getComputedStyle(picture).marginBottom);
      const available = innerHeight - (hero.getBoundingClientRect().top + scrollY) - identity.offsetHeight - gap;
      const minHeight = innerWidth <= 790 ? 168 : Math.max(180,innerWidth*.125);
      hero.style.setProperty('--mf-room', Math.max(minHeight, Math.floor(available))+'px');
    }
    fitPhoto();
    const sizes = new ResizeObserver(fitPhoto);
    sizes.observe(identity);
    cleanups.push(()=>{sizes.disconnect();hero.style.removeProperty('--mf-room');});
    const startWidth = hero.offsetWidth;
    on(window,'resize',()=>{
      if (Math.abs(hero.offsetWidth - startWidth)>2) endIntro();
      fitPhoto();
    });
    const skip = hero.getBoundingClientRect().bottom < 0 || (location.hash && location.hash !== '#top');
    function reveal() {
      if (finished || !root.hasAttribute('data-mf-loading')) return;
      fitPhoto();
      const a = title.getBoundingClientRect();
      const style = getComputedStyle(title);
      // Keep the moving name above the header until it reaches the real heading.
      const sheet = layer('mf-title-sheet');
      const flight = layer('mf-title-flight');
      flight.append(...Array.from(title.childNodes,n=>n.cloneNode(true)));
      Object.assign(flight.style,{
        left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',
        fontFamily:style.fontFamily,fontSize:style.fontSize,fontWeight:style.fontWeight,
        lineHeight:style.lineHeight,letterSpacing:style.letterSpacing,wordSpacing:style.wordSpacing,
        color:style.color
      });
      const dx = (root.clientWidth-a.width)/2-a.left;
      const dy = (innerHeight-a.height)/2-a.top;
      const scale = Math.min(1.38,root.clientWidth*.87/a.width);
      const start = 'translate('+dx+'px,'+dy+'px) scale('+scale+')';
      animate(title,[{opacity:0},{opacity:0}],1620);
      animate(flight,[
        {transform:start,opacity:0,easing:'ease-in-out'},
        {transform:start,opacity:1,offset:.32},
        {transform:start,opacity:1,offset:.40,easing:smooth},
        {transform:'none',opacity:1}
      ],1620,0,'linear').onfinish = () => flight.remove();
      // Keep the seam in the margin. Meeting at 50vh can split the photo in two.
      const seam = Math.max(0,Math.min(innerHeight / 2,picture.getBoundingClientRect().top - 20));
      const closed = 'inset('+seam+'px 0 calc(100% - '+seam+'px) 0)';
      sheet.style.clipPath=closed;
      animate(sheet,[
        {clipPath:'inset(0px 0 0px 0)',backgroundColor:'#fff'},
        {clipPath:closed,backgroundColor:getComputedStyle(hero).backgroundColor}
      ],980,640,smooth)
        .onfinish = () => sheet.remove();
      animate(picture,[{clipPath:'inset(0 50%)'},{clipPath:'inset(0 0%)'}],1060,560,smooth);
      rise(eyebrow,1190,9);
      rise(copy,1140);
      rise(actions,1270);
      release();
    }
    if (!skip && root.hasAttribute('data-mf-loading')) {
      if (location.hash === '#top' && scrollY) window.scrollTo({top:0,behavior:'instant'});
      const originalY = scrollY;
      on(window,'scroll',()=>{if (Math.abs(scrollY-originalY)>6) endIntro();});
      on(window,'pagehide',endIntro);
      on(window,'keydown',e=>{if (e.key === 'Tab') endIntro();});
      const mark = document.querySelector('#mf-loader > div');
      // Only the first screen needs to be ready. Do not wait for lower-page assets.
      const minimum = new Promise(resolve=>setTimeout(resolve,Math.max(0,500-performance.now())));
      const timeout = setTimeout(endIntro,3500);
      cleanups.push(()=>clearTimeout(timeout));
      Promise.allSettled([minimum,document.fonts.ready,image.decode()]).then(()=>{
        requestAnimationFrame(()=>{
          clearTimeout(timeout);
          if (finished) return;
          if (scrollY > 6) { endIntro(); return; }
          if (!mark || !root.hasAttribute('data-mf-loading')) { endIntro(); return; }
          const exit = animate(mark,[{opacity:1},{opacity:0}],240,0,'ease-in-out');
          exit.effect.updateTiming({fill:'both'});
          exit.onfinish = () => { reveal(); exit.cancel(); };
        });
      });
    } else release();
    image.style.transition='transform 1.3s cubic-bezier(.16,.75,.26,1)';
    on(picture,'pointermove',e=>{
      const box=picture.getBoundingClientRect();
      const x=(e.clientX-box.left)/box.width-.5;
      image.style.transform='translateX('+(-x*3.6)+'%) scale(1.045)';
    });
    on(picture,'pointerleave',()=>image.style.removeProperty('transform'));
    cleanups.push(()=>{image.style.removeProperty('transition');image.style.removeProperty('transform');});
  }

  reduced.addEventListener('change',play);
  play();
})();
