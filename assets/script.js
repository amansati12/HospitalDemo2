/* =====================================================
   RIDDHI HOSPITAL — assets/script.js
   Shared JS — no component injection, works on file://
===================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ── AOS ─────────────────────────────────────────── */
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 680, easing: 'ease-out-cubic', once: true, offset: 50 });
  }

  /* ── NAVBAR SCROLL ───────────────────────────────── */
  const nav = document.getElementById('mainNav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 55);

    // Active nav link (same-page anchors)
    let cur = '';
    document.querySelectorAll('section[id]').forEach(s => {
      if (window.scrollY >= s.offsetTop - 110) cur = s.id;
    });
    document.querySelectorAll('#mainNav .nav-link').forEach(l => {
      l.classList.remove('active-link');
      const h = l.getAttribute('href') || '';
      if (h === `#${cur}`) l.classList.add('active-link');
    });

    // Scroll-top
    const st = document.getElementById('scrollTop');
    if (st) st.classList.toggle('show', window.scrollY > 380);

    // Floating buttons
    document.querySelector('.wa-float')?.classList.toggle('show', window.scrollY > 180);
    document.querySelector('.appt-float')?.classList.toggle('show', window.scrollY > 180);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Highlight current page link ─────────────────── */
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('#mainNav .nav-link').forEach(l => {
    const h = (l.getAttribute('href') || '').split('/').pop();
    if (h === page) l.classList.add('active-link');
  });

  /* ── Close mobile nav on link click ─────────────── */
  document.querySelectorAll('#mainNav .nav-link').forEach(l =>
    l.addEventListener('click', () => {
      const m = document.getElementById('navMenu');
      if (m?.classList.contains('show')) {
        document.querySelector('.navbar-toggler')?.click();
      }
    })
  );

  /* ── Scroll-to-top ───────────────────────────────── */
  document.getElementById('scrollTop')?.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' })
  );

  /* ── Smooth anchor scroll ────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      const off = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) + 14 || 90;
      window.scrollTo({ top: t.getBoundingClientRect().top + pageYOffset - off, behavior: 'smooth' });
    });
  });

  /* ── Dark / Light Mode ───────────────────────────── */
  const themeBtn  = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const applyTheme = t => {
    document.body.setAttribute('data-theme', t);
    localStorage.setItem('rh-theme', t);
    if (themeIcon) { themeIcon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon'; themeIcon.style.color = t === 'dark' ? '#f59e0b' : ''; }
  };
  applyTheme(localStorage.getItem('rh-theme') || 'light');
  themeBtn?.addEventListener('click', () =>
    applyTheme(document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light')
  );

  /* ── Animated Counters ───────────────────────────── */
  let countFired = false;
  const counterEls = document.querySelectorAll('.ctr');
  function runCounters() {
    if (countFired || !counterEls.length) return;
    countFired = true;
    counterEls.forEach(el => {
      const target = +el.dataset.target;
      let cur = 0; const step = 16;
      const inc = target / (1800 / step);
      const t = setInterval(() => {
        cur = Math.min(cur + inc, target);
        el.textContent = Math.floor(cur).toLocaleString('en-IN');
        if (cur >= target) clearInterval(t);
      }, step);
    });
  }
  const statsEl = document.querySelector('.stats-bar');
  if (statsEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => { if (entries[0].isIntersecting) runCounters(); }, { threshold: 0.2 }).observe(statsEl);
  } else runCounters();

  /* ── Ticker pause on hover ───────────────────────── */
  const ticker = document.querySelector('.ticker-scroll span');
  ticker?.addEventListener('mouseenter', () => ticker.style.animationPlayState = 'paused');
  ticker?.addEventListener('mouseleave', () => ticker.style.animationPlayState = 'running');

  /* ── Appointment Form (light) ────────────────────── */
  const apptForm = document.getElementById('apptForm');
  if (apptForm) {
    const dateEl = document.getElementById('apptDate');
    if (dateEl) dateEl.min = new Date().toISOString().split('T')[0];

    apptForm.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      ['apptName','apptPhone','apptDept','apptDate'].forEach(id => {
        const el = document.getElementById(id);
        if (!el?.value.trim()) {
          el.style.setProperty('border-color','#ef4444','important');
          el.style.boxShadow = '0 0 0 3px rgba(239,68,68,.15)';
          el.classList.add('shake'); setTimeout(()=>el.classList.remove('shake'),500);
          ok = false;
        } else {
          el.style.removeProperty('border-color'); el.style.boxShadow = '';
        }
      });
      if (!ok) return;
      const btn = document.getElementById('apptSubmitBtn');
      if (btn) {
        btn.querySelector('.btn-lbl')?.classList.add('d-none');
        btn.querySelector('.btn-spin')?.classList.remove('d-none');
        btn.disabled = true;
      }
      setTimeout(() => {
        apptForm.closest('.form-wrap')?.classList.add('d-none');
        document.getElementById('apptSuccess')?.classList.remove('d-none');
      }, 2000);
    });
    apptForm.querySelectorAll('.f-input').forEach(el =>
      el.addEventListener('input', () => { el.style.removeProperty('border-color'); el.style.boxShadow = ''; })
    );
  }

  /* ── Contact Form ────────────────────────────────── */
  const ctForm = document.getElementById('ctForm');
  if (ctForm) {
    ctForm.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      ['ctName','ctPhone','ctSubject','ctMsg'].forEach(id => {
        const el = document.getElementById(id);
        if (!el?.value.trim()) {
          el.style.setProperty('border-color','#ef4444','important');
          el.classList.add('shake'); setTimeout(()=>el.classList.remove('shake'),500);
          ok = false;
        } else { el.style.removeProperty('border-color'); }
      });
      if (!ok) return;
      const btn = document.getElementById('ctSubmitBtn');
      if (btn) { btn.querySelector('.btn-lbl')?.classList.add('d-none'); btn.querySelector('.btn-spin')?.classList.remove('d-none'); btn.disabled = true; }
      setTimeout(() => { ctForm.closest('.form-wrap')?.classList.add('d-none'); document.getElementById('ctSuccess')?.classList.remove('d-none'); }, 1800);
    });
  }

  /* ── Gallery Filter + Lightbox ───────────────────── */
  const galItems = document.querySelectorAll('.gal-item');
  document.querySelectorAll('.gf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gf-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      galItems.forEach(item => { item.style.display = (f==='all'||item.dataset.cat===f) ? '' : 'none'; });
    });
  });

  const lb = document.getElementById('lb');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  let lbIdx = 0;
  const galArr = [...galItems];
  function openLb(i) {
    lbIdx = i;
    const ph = galArr[i].querySelector('.gal-ph').cloneNode(true);
    ph.style.cssText = 'height:360px;border-radius:16px;width:100%';
    lbImg.innerHTML = ''; lbImg.appendChild(ph);
    if (lbCap) lbCap.textContent = galArr[i].dataset.title || '';
    lb?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  galItems.forEach((item, i) => item.addEventListener('click', () => openLb(i)));
  document.getElementById('lbClose')?.addEventListener('click', () => { lb?.classList.remove('open'); document.body.style.overflow=''; });
  document.getElementById('lbPrev')?.addEventListener('click', () => openLb((lbIdx-1+galArr.length)%galArr.length));
  document.getElementById('lbNext')?.addEventListener('click', () => openLb((lbIdx+1)%galArr.length));
  lb?.addEventListener('click', e => { if (e.target===lb){ lb.classList.remove('open'); document.body.style.overflow=''; } });
  document.addEventListener('keydown', e => {
    if (!lb?.classList.contains('open')) return;
    if (e.key==='Escape') { lb.classList.remove('open'); document.body.style.overflow=''; }
    if (e.key==='ArrowLeft') openLb((lbIdx-1+galArr.length)%galArr.length);
    if (e.key==='ArrowRight') openLb((lbIdx+1)%galArr.length);
  });

  /* ── Testimonial Carousel swipe ──────────────────── */
  const car = document.getElementById('testiCar');
  if (car) {
    let sx=0;
    car.addEventListener('touchstart', e=>{ sx=e.changedTouches[0].clientX; },{passive:true});
    car.addEventListener('touchend', e=>{
      const d=sx-e.changedTouches[0].clientX;
      const c=bootstrap.Carousel.getInstance(car);
      if(c){ if(d>50)c.next(); else if(d<-50)c.prev(); }
    },{passive:true});
  }

  /* ── Doctor selector (appointment page) ──────────── */
  window.selectDoc = function(idx) {
    const names=['Dr. Modi Jigneshkumar','Dr. Modi Pramodini A.','Any Available Doctor'];
    document.querySelectorAll('.doc-sel-card').forEach((c,i)=>c.classList.toggle('selected',i===idx));
    const el=document.getElementById('apptDoctor'); if(el) el.value=names[idx];
  };

  /* ── ESC closes mobile menu ──────────────────────── */
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape'&&document.querySelector('#navMenu.show'))
      document.querySelector('.navbar-toggler')?.click();
  });

  console.log('%c🏥 Riddhi Hospital%c Porbandar','color:#1a7dc4;font-size:16px;font-weight:800','color:#64748b;font-size:12px');
});
