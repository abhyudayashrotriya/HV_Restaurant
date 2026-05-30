// Foody Moody — script.js
(function(){
  'use strict';

  // Utilities
  const q = s => document.querySelector(s);
  const qa = s => Array.from(document.querySelectorAll(s));

  // Preloader
  const preloader = q('#preloader');
  window.addEventListener('load', ()=>{
    setTimeout(()=>{preloader.style.opacity='0';preloader.style.pointerEvents='none';setTimeout(()=>preloader.remove(),600)},600);
  });

  // Year
  q('#year').textContent = new Date().getFullYear();

  // Hamburger
  const ham = q('.hamburger'), navLinks = q('.nav-links');
  ham.addEventListener('click', ()=>{const open = ham.getAttribute('aria-expanded') === 'true';ham.setAttribute('aria-expanded', String(!open));navLinks.classList.toggle('show');});

  // Smooth scroll offset for sticky nav
  qa('a[href^="#"]').forEach(a=>{a.addEventListener('click', e=>{const href=a.getAttribute('href');if(href.startsWith('#')){e.preventDefault();const el = document.querySelector(href);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});navLinks.classList.remove('show');ham.setAttribute('aria-expanded','false');}})});

  // Parallax hero subtle movement
  const hero = q('.hero');
  window.addEventListener('mousemove', e=>{const x= (e.clientX/window.innerWidth - .5)*6; const y=(e.clientY/window.innerHeight - .5)*6; if(hero) hero.style.transform = `translate3d(${x}px,${y}px,0)`});

  // 3D tilt cards
  qa('[data-tilt]').forEach(card=>{
    card.addEventListener('mousemove', (e)=>{
      const r = card.getBoundingClientRect();
      const cx = r.left + r.width/2; const cy = r.top + r.height/2;
      const dx = e.clientX - cx; const dy = e.clientY - cy; const tiltX = (dy / r.height) * -8; const tiltY = (dx / r.width) * 8;
      card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', ()=>{card.style.transform='none'})
  });

  // Intersection Observer for reveal and counters
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('reveal');
        if(e.target.classList.contains('stat')){
          const num = e.target.querySelector('.num');
          if(num && !num.dataset.started){animateCount(num); num.dataset.started = '1'}
        }
      }
    })
  },{threshold:0.2});
  qa('.food-card, .menu-item, .special-card, .why-card, .stat, .about-inner, .slide, .masonry img').forEach(el=>observer.observe(el));

  // Counters
  function animateCount(el){const target = parseInt(el.dataset.target,10)||0;let cur=0;const step=Math.ceil(target/120);const t=setInterval(()=>{cur+=step;if(cur>=target){el.textContent=target;clearInterval(t)}else el.textContent=cur},16)}

  // Testimonials carousel
  (function carousel(){
    const slides = qa('.carousel .slide'); let idx=0; setInterval(()=>{slides[idx].classList.remove('active'); idx=(idx+1)%slides.length; slides[idx].classList.add('active')},5000);
  })();

  // Gallery lightbox
  const lightbox = q('#lightbox'), lbImg = lightbox.querySelector('img'), lbClose = lightbox.querySelector('.close');
  qa('.masonry img').forEach(img=>{img.addEventListener('click', ()=>{lbImg.src = img.src; lbImg.alt = img.alt; lightbox.classList.add('show'); lightbox.setAttribute('aria-hidden','false')})});
  lbClose.addEventListener('click', closeLB); lightbox.addEventListener('click', e=>{if(e.target===lightbox)closeLB()});
  function closeLB(){lightbox.classList.remove('show'); lightbox.setAttribute('aria-hidden','true'); lbImg.src=''}

  // Welcome text: split into spans and emit particles per-letter
  (function welcomeParticles(){
    const welcome = q('#welcome-text'); if(!welcome) return;
    const text = welcome.textContent.trim(); welcome.textContent='';
    const chars = Array.from(text);
    chars.forEach((ch,i)=>{
      const span = document.createElement('span'); span.className='char'; span.textContent = ch === ' ' ? '\u00A0' : ch; welcome.appendChild(span);
    });

    function spawnParticleFrom(span){
      const p = document.createElement('span'); p.className='particle';
      // position particle at center of character
      const rect = span.getBoundingClientRect(); const parentRect = welcome.getBoundingClientRect();
      const left = rect.left - parentRect.left + rect.width/2; const top = rect.top - parentRect.top + rect.height/2;
      p.style.left = left + 'px'; p.style.top = top + 'px';
      // random direction, small spread to avoid background filling
      const angle = Math.random()*Math.PI*2; const dist = 18 + Math.random()*28; const dx = Math.cos(angle)*dist + 'px'; const dy = Math.sin(angle)*dist + 'px';
      p.style.setProperty('--dx', dx); p.style.setProperty('--dy', dy);
      welcome.appendChild(p);
      // trigger animation via CSS
      p.style.animation = 'particle-move 900ms cubic-bezier(.2,.8,.2,1) forwards';
      setTimeout(()=>{p.remove()},1000);
    }

    // Emit particles from random letters at a steady but moderate rate
    const spans = qa('#welcome-text .char');
    const emitInterval = setInterval(()=>{
      const idx = Math.floor(Math.random()*spans.length);
      const span = spans[idx]; if(span && span.textContent.trim()!=='') spawnParticleFrom(span);
    }, 200);

    // stop emitting when page hidden to save CPU
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) clearInterval(emitInterval) });
  })();

  // Menu filtering
  qa('.filter').forEach(btn=>btn.addEventListener('click', ()=>{
    qa('.filter').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); const cat = btn.dataset.cat;
    qa('.menu-item').forEach(item=>{ if(cat==='all' || item.dataset.cat===cat) item.style.display='flex'; else item.style.display='none'});
  }));

  // Light cursor & particles
  (function cursorParticles(){
    const cursor = q('#cursor'), canvas = q('#cursor-canvas'); const ctx = canvas.getContext('2d'); let w=canvas.width, h=canvas.height; function resize(){const d=window.devicePixelRatio||1; canvas.width = innerWidth*d; canvas.height = innerHeight*d; canvas.style.width = innerWidth+'px'; canvas.style.height = innerHeight+'px'; ctx.scale(d,d)}; resize(); window.addEventListener('resize', resize);
    let particles=[];
    function spawn(x,y){for(let i=0;i<3;i++){particles.push({x,y,vx:(Math.random()-0.5)*2,vy:(Math.random()-1.5)*2,life:60,size:Math.random()*3+1,color:`rgba(255,176,0,${Math.random()})`})}}
    window.addEventListener('mousemove', e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'; spawn(e.clientX,e.clientY)});
    function render(){ctx.clearRect(0,0,canvas.width,canvas.height); for(let i=particles.length-1;i>=0;i--){const p=particles[i]; ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill(); p.x+=p.vx; p.y+=p.vy; p.vy+=0.05; p.life--; p.size*=0.995; if(p.life<=0||p.size<0.2)particles.splice(i,1)} requestAnimationFrame(render)}; render();
  })();

  // Audio controls
  const audioToggle = q('#audio-toggle'), audio = q('#bg-audio');
  audioToggle.addEventListener('click', ()=>{
    if(audio.paused){audio.play().catch(()=>{}); audioToggle.classList.add('playing'); audioToggle.setAttribute('aria-pressed','true')}else{audio.pause(); audioToggle.classList.remove('playing'); audioToggle.setAttribute('aria-pressed','false')}});

  // Reservation form validation & success animation
  const form = q('#reservation-form'), resSuccess = q('#res-success');
  form.addEventListener('submit', e=>{e.preventDefault(); const fd = new FormData(form); const name = fd.get('name').trim(); const phone = fd.get('phone').trim(); const email = fd.get('email').trim(); const date = fd.get('date'); const time = fd.get('time'); const guests = Number(fd.get('guests'))||0;
    if(!name||!phone||!email||!date||!time||guests<1){alert('Please complete all fields correctly.'); return}
    // simulate success
    form.reset(); resSuccess.classList.add('show'); resSuccess.setAttribute('aria-hidden','false'); setTimeout(()=>{resSuccess.classList.remove('show'); resSuccess.setAttribute('aria-hidden','true')},4200);
  });

  // Lazy-load images with loading attribute already used; enhance with IntersectionObserver for srcset if needed.

  // Prevent accidental horizontal scroll
  document.documentElement.style.overflowX='hidden';

  // Scratch card implementation
  (function scratchCard(){
    const hero = q('.hero');
    const canvas = q('#scratch-canvas');
    if(!hero || !canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing=false; let last = {x:0,y:0};

    function resize(){
      const d = window.devicePixelRatio || 1;
      canvas.width = Math.floor(hero.clientWidth * d);
      canvas.height = Math.floor(hero.clientHeight * d);
      canvas.style.width = hero.clientWidth + 'px';
      canvas.style.height = hero.clientHeight + 'px';
      ctx.scale(d,d);
      // fill with deep black and subtle texture
      ctx.globalCompositeOperation='source-over';
      ctx.fillStyle = '#0A0A0A';
      ctx.fillRect(0,0,hero.clientWidth,hero.clientHeight);
      // subtle text hint
      ctx.font = '600 20px Poppins, sans-serif';
      ctx.fillStyle = 'rgba(255,176,0,0.9)';
      ctx.textAlign='center';
      ctx.fillText('Scratch here to reveal tasty offers', hero.clientWidth/2, hero.clientHeight*0.12);
      ctx.globalCompositeOperation = 'destination-out';
    }

    function getPos(e){
      const rect = canvas.getBoundingClientRect();
      if(e.touches && e.touches[0]) return {x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top};
      return {x: e.clientX - rect.left, y: e.clientY - rect.top}
    }

    function drawDot(x,y,r=28){
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }

    function down(e){
      // left click only (button 0) or touch
      if(e.type==='mousedown' && e.button !== 0) return;
      e.preventDefault(); drawing=true; last=getPos(e); drawDot(last.x,last.y,36);
    }
    function move(e){ if(!drawing) return; e.preventDefault(); const p=getPos(e); const dx=p.x-last.x; const dy=p.y-last.y; const dist=Math.hypot(dx,dy); const steps=Math.max(1,Math.floor(dist/8)); for(let i=0;i<steps;i++){ const nx = last.x + dx*(i/steps); const ny = last.y + dy*(i/steps); drawDot(nx,ny,30); } last=p; }
    function up(e){ if(!drawing) return; drawing=false; checkReveal(); }

    // calculate erased percentage using downscaled canvas for performance
    function checkReveal(){
      try{
        const w = canvas.width; const h = canvas.height; const sampleW = 120; const sampleH = Math.max(60, Math.floor(sampleW * (hero.clientHeight/hero.clientWidth)));
        const tmp = document.createElement('canvas'); tmp.width = sampleW; tmp.height = sampleH; const tctx = tmp.getContext('2d');
        // draw current canvas into tmp scaled down
        tctx.drawImage(canvas, 0, 0, sampleW, sampleH);
        const data = tctx.getImageData(0,0,sampleW,sampleH).data; let transparent=0; for(let i=3;i<data.length;i+=4){ if(data[i] < 128) transparent++; }
        const pct = (transparent / (sampleW*sampleH)) * 100;
        if(pct > 40){ // reveal
          canvas.classList.add('hidden'); setTimeout(()=>{canvas.remove();},800);
        }
      }catch(err){ console.warn('scratch check failed', err); }
    }

    // events
    canvas.addEventListener('mousedown', down); window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    canvas.addEventListener('touchstart', down, {passive:false}); window.addEventListener('touchmove', move, {passive:false}); window.addEventListener('touchend', up);
    // ensure sizing
    resize(); window.addEventListener('resize', resize);

    // hint: on first click start small particle of reveal (optional)
    canvas.addEventListener('click', ()=>{ /* reserved for click actions if needed */ });
  })();

})();
