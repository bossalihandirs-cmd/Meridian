(function(){
  "use strict";

  /* ---------- PRELOADER ---------- */
  const preloader = document.getElementById('preloader');
  const preCount = document.getElementById('preCount');
  let pct = 0;
  const preInt = setInterval(()=>{
    pct += Math.floor(Math.random()*12)+4;
    if(pct>=100){ pct=100; clearInterval(preInt); }
    preCount.textContent = pct + '%';
  }, 160);
  window.addEventListener('load', ()=>{
    setTimeout(()=>{
      preCount.textContent='100%';
      preloader.classList.add('done');
      document.body.style.overflow='';
    }, 1300);
  });

  /* ---------- THEME TOGGLE ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('meridian-theme') || 'light';
  root.setAttribute('data-theme', savedTheme);
  themeToggle.addEventListener('click', ()=>{
    const cur = root.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('meridian-theme', next);
  });

  /* ---------- NAVBAR ---------- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.getElementById('navLinks');
  const burger = document.getElementById('burger');
  window.addEventListener('scroll', ()=>{
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
  burger.addEventListener('click', ()=> navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a=> a.addEventListener('click', ()=> navLinks.classList.remove('open')));

  /* ---------- HERO PARALLAX ---------- */
  const heroParallax = document.getElementById('heroParallax');
  const heroImg = heroParallax.querySelector('img');
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(y < window.innerHeight){
      heroImg.style.transform = `scale(1.08) translateY(${y*0.18}px)`;
    }
  }, {passive:true});

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold:0.15 });
  revealEls.forEach(el=> io.observe(el));

  /* ---------- COUNTERS ---------- */
  const counters = document.querySelectorAll('.stat-num');
  const countIO = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimal || 0);
        let cur = 0;
        const step = target / 60;
        const tick = ()=>{
          cur += step;
          if(cur >= target){ el.textContent = target.toLocaleString(undefined,{minimumFractionDigits:decimals,maximumFractionDigits:decimals}) + (target>=100 && decimals===0 ? '+' : ''); return; }
          el.textContent = cur.toLocaleString(undefined,{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
          requestAnimationFrame(tick);
        };
        tick();
        countIO.unobserve(el);
      }
    });
  }, { threshold:0.6 });
  counters.forEach(c=> countIO.observe(c));

  /* ---------- PACKAGE FILTER ---------- */
  const pkgTabs = document.querySelectorAll('.pkg-tab');
  const pkgCards = document.querySelectorAll('.pkg-card');
  pkgTabs.forEach(tab=>{
    tab.addEventListener('click', ()=>{
      pkgTabs.forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      pkgCards.forEach(card=>{
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---------- FLIGHT TABS ---------- */
  document.querySelectorAll('.flight-tab').forEach(tab=>{
    tab.addEventListener('click', ()=>{
      document.querySelectorAll('.flight-tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
  document.getElementById('swapBtn').addEventListener('click', ()=>{
    const from = document.getElementById('flyFrom');
    const to = document.getElementById('flyTo');
    const tmp = from.value; from.value = to.value; to.value = tmp;
  });
  document.getElementById('flightForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const from = document.getElementById('flyFrom').value || 'New York (JFK)';
    const to = document.getElementById('flyTo').value || 'Dubai (DXB)';
    const cls = document.getElementById('flyClass').value;
    const results = document.getElementById('flightResults');
    const airlines = [
      {name:'Meridian Air', price: 480+Math.floor(Math.random()*220), stops:'Nonstop', dur:'7h 40m'},
      {name:'Horizon Wings', price: 410+Math.floor(Math.random()*200), stops:'1 stop', dur:'9h 15m'},
      {name:'Atlas Carriers', price: 540+Math.floor(Math.random()*260), stops:'Nonstop', dur:'7h 55m'}
    ];
    results.innerHTML = `<div style="display:grid; gap:14px;">` + airlines.map(a=>`
      <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:14px; padding:18px 22px; flex-wrap:wrap; gap:12px;">
        <div><strong style="color:#fff;">${a.name}</strong><div style="font-size:13px; color:#9FACB5; margin-top:4px;">${from} → ${to} · ${a.stops} · ${a.dur} · ${cls}</div></div>
        <div style="display:flex; align-items:center; gap:16px;"><span style="font-family:var(--display); font-size:22px; color:var(--gold-light);">$${a.price}</span><a href="#contact" class="btn btn-primary" style="padding:10px 22px;">Select</a></div>
      </div>`).join('') + `</div>`;
    results.scrollIntoView({behavior:'smooth', block:'nearest'});
  });

  /* ---------- DEST SEARCH ---------- */
  document.getElementById('destSearchForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    document.getElementById('packages').scrollIntoView({behavior:'smooth'});
  });

  /* ---------- INTERACTIVE MAP ---------- */
  const mapWrap = document.getElementById('mapWrap');
  const tooltip = document.getElementById('mapTooltip');
  document.querySelectorAll('.map-pin').forEach(pin=>{
    pin.addEventListener('mouseenter', (e)=> showTip(pin, e));
    pin.addEventListener('mousemove', (e)=> showTip(pin, e));
    pin.addEventListener('mouseleave', ()=> tooltip.classList.remove('show'));
    pin.addEventListener('click', (e)=> showTip(pin, e));
  });
  function showTip(pin, e){
    const rect = mapWrap.getBoundingClientRect();
    const circ = pin.querySelector('.dot');
    const svg = mapWrap.querySelector('svg');
    const pt = svg.createSVGPoint();
    pt.x = circ.getAttribute('cx'); pt.y = circ.getAttribute('cy');
    const ctm = svg.getScreenCTM();
    const screenPt = pt.matrixTransform(ctm);
    const x = screenPt.x - rect.left;
    const y = screenPt.y - rect.top;
    tooltip.innerHTML = `<b>${pin.dataset.name}</b><br>${pin.dataset.info}`;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
    tooltip.classList.add('show');
  }

  /* ---------- TESTIMONIAL SLIDER ---------- */
  const slides = document.querySelectorAll('.testi-slide');
  const dotsWrap = document.getElementById('testiDots');
  slides.forEach((_, i)=>{
    const dot = document.createElement('div');
    dot.className = 'testi-dot' + (i===0?' active':'');
    dot.addEventListener('click', ()=> goSlide(i));
    dotsWrap.appendChild(dot);
  });
  let curSlide = 0;
  function goSlide(i){
    slides[curSlide].classList.remove('active');
    dotsWrap.children[curSlide].classList.remove('active');
    curSlide = i;
    slides[curSlide].classList.add('active');
    dotsWrap.children[curSlide].classList.add('active');
  }
  setInterval(()=> goSlide((curSlide+1) % slides.length), 5000);

  /* ---------- FAQ ACCORDION ---------- */
  document.querySelectorAll('.faq-item').forEach(item=>{
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    if(item.classList.contains('open')) a.style.maxHeight = a.scrollHeight + 'px';
    q.addEventListener('click', ()=>{
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(other=>{
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
      });
      if(!isOpen){
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- CONTACT FORM ---------- */
  document.getElementById('contactForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    document.getElementById('contactMsg').textContent = 'Thank you — your message has been sent. A travel designer will reach out within one business day.';
    e.target.reset();
  });

  /* ---------- NEWSLETTER ---------- */
  document.getElementById('nlForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    document.getElementById('nlMsg').textContent = "You're subscribed — welcome aboard!";
    e.target.reset();
  });

})();
