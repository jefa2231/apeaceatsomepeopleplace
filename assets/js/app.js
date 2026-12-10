/* Untuk Naila — halaman utama, statis (GitHub Pages), v4 */
(() => {
  'use strict';

  // Kemana reaksi dikirim. Halaman ini statis, jadi lewat ntfy.sh (tanpa akun).
  // Ganti isi URL ini kalau mau pindah ke email/Formspree.
  const RATING_URL = 'https://ntfy.sh/apeace-fm9br8nzh1';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = matchMedia('(max-width: 620px)').matches;

  /* ------------------------------------------------------------- data ---- */
  const esc = (s) => String(s ?? '');

  const renderHero = (list) => {
    const cover = list.find((p) => p.cover) || null;
    if (!cover) return;
    const hero = document.getElementById('top');
    if (!hero) return;
    hero.classList.add('hero--media');
    let node;
    if ((cover.type || 'photo') === 'video') {
      node = document.createElement('video');
      node.className = 'hero__media';
      node.src = 'uploads/' + cover.file;
      node.muted = true;
      node.loop = true;
      node.autoplay = true;
      node.playsInline = true;
      node.preload = 'metadata';
      node.setAttribute('aria-hidden', 'true');
    } else {
      node = document.createElement('div');
      node.className = 'hero__media';
      node.style.backgroundImage = `url('uploads/${cover.file}')`;
      node.setAttribute('role', 'img');
      node.setAttribute('aria-label', esc(cover.caption));
    }
    hero.insertBefore(node, hero.firstChild);
  };

  const letters = (el) => {
    const text = el.textContent;
    el.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.style.setProperty('--c', i);
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      el.appendChild(s);
    });
  };

  const renderGrid = (list) => {
    const grid = document.getElementById('grid');
    const empty = document.getElementById('empty');
    if (!grid) return;
    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }

    list.forEach((p, i) => {
      const isVid = (p.type || 'photo') === 'video';
      const fig = document.createElement('figure');
      fig.className = 'tile reveal';
      fig.dataset.delay = String(i % 5);

      const btn = document.createElement('button');
      btn.className = 'tile__btn';
      btn.type = 'button';
      btn.dataset.type = isVid ? 'video' : 'photo';
      btn.dataset.full = 'uploads/' + p.file;
      btn.dataset.caption = p.caption || '';
      btn.setAttribute('aria-label', p.caption || 'Buka momen ' + (i + 1));

      if (isVid) {
        const v = document.createElement('video');
        v.src = 'uploads/' + p.file;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = 'metadata';
        v.setAttribute('aria-hidden', 'true');
        const play = document.createElement('span');
        play.className = 'tile__play';
        play.setAttribute('aria-hidden', 'true');
        play.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>';
        btn.append(v, play);
      } else {
        const img = document.createElement('img');
        img.src = 'uploads/' + (p.thumb || p.file);
        img.alt = p.caption || '';
        img.loading = 'lazy';
        img.decoding = 'async';
        if (p.w) img.width = p.w;
        if (p.h) img.height = p.h;
        btn.append(img);
      }

      const wash = document.createElement('span');
      wash.className = 'tile__wash';
      wash.setAttribute('aria-hidden', 'true');
      btn.append(wash);

      if (p.caption) {
        const cap = document.createElement('span');
        cap.className = 'tile__cap';
        cap.textContent = p.caption;
        btn.append(cap);
      }

      fig.append(btn);
      grid.append(fig);
    });
  };

  /* ------------------------------------------------------------- veil ---- */
  const veil = document.getElementById('veil');
  let opened = false;
  const openCurtain = () => {
    if (opened) return;
    opened = true;
    document.body.classList.remove('preload');
    requestAnimationFrame(() => document.body.classList.add('is-ready'));
    if (!veil) return;
    setTimeout(() => {
      veil.classList.add('is-gone');
      veil.addEventListener('transitionend', () => veil.remove(), { once: true });
    }, 620);
  };

  if (document.readyState === 'complete') openCurtain();
  else window.addEventListener('load', openCurtain, { once: true });
  setTimeout(openCurtain, 2200);

  /* --------------------------------------------------------- progress ---- */
  const bar = document.querySelector('#progress i');
  const heroInner = document.querySelector('.hero__inner');
  let raf = 0;
  const onScroll = () => {
    raf = 0;
    const y = scrollY;
    if (bar) {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : '0%';
    }
    if (heroInner && !reduce && y < innerHeight) {
      heroInner.style.transform = `translate3d(0, ${y * 0.22}px, 0)`;
      heroInner.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.62)));
    }
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  /* ------------------------------------------------------------ petals --- */
  const canvas = document.getElementById('petals');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const COUNT = isPhone ? 12 : 24;
    const petals = [];

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      petals.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2.5 + Math.random() * 5,
        vy: 0.12 + Math.random() * 0.3,
        vx: -0.12 + Math.random() * 0.24,
        sway: Math.random() * Math.PI * 2,
        swaySpd: 0.004 + Math.random() * 0.009,
        rot: Math.random() * Math.PI,
        rotSpd: -0.004 + Math.random() * 0.008,
        alpha: 0.12 + Math.random() * 0.28,
        tone: Math.random() > 0.62 ? '231,165,161' : '217,181,135'
      });
    }

    const heart = (r) => {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.62);
      ctx.bezierCurveTo(-r * 1.5, -r * 0.42, -r * 0.55, -r * 1.35, 0, -r * 0.42);
      ctx.bezierCurveTo(r * 0.55, -r * 1.35, r * 1.5, -r * 0.42, 0, r * 0.62);
      ctx.closePath();
    };

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(now - last, 42) / 16.667;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.sway += p.swaySpd * dt;
        p.x += (p.vx + Math.sin(p.sway) * 0.42) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpd * dt;
        if (p.y - p.r > h + 20) { p.y = -20; p.x = Math.random() * w; }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${p.tone},${p.alpha})`;
        heart(p.r);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------- bootstrap --- */
  (async () => {
    let list = [];
    try {
      const res = await fetch('data/photos.json', { cache: 'no-cache' });
      list = await res.json();
      if (!Array.isArray(list)) list = [];
    } catch (err) {
      list = [];
    }
    list.sort((a, b) => (b.created || 0) - (a.created || 0));

    renderHero(list);
    renderGrid(list);

    const countEl = document.getElementById('count');
    if (countEl) countEl.textContent = String(list.length);

    document.querySelectorAll('.hero__line').forEach(letters);

    /* --------------------------------------------------------- reveal --- */
    const items = [...document.querySelectorAll('.reveal')];
    items.forEach((el) => {
      const d = el.dataset.delay;
      if (d) el.style.setProperty('--d', d);
    });

    if (reduce || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
      items.forEach((el) => io.observe(el));
    }

    onScroll();

    /* --------------------------------------- video tile: main otomatis -- */
    const vidTiles = [...document.querySelectorAll('.tile__btn video')];
    if (vidTiles.length && 'IntersectionObserver' in window && !reduce) {
      const vio = new IntersectionObserver((entries) => {
        for (const en of entries) {
          const v = en.target;
          if (en.isIntersecting) {
            const p = v.play();
            if (p && p.catch) p.catch(() => {});
          } else if (!v.paused) {
            v.pause();
          }
        }
      }, { threshold: 0.25 });
      vidTiles.forEach((v) => vio.observe(v));
    }

    /* ------------------------------------------------------- lightbox --- */
    const lb    = document.getElementById('lightbox');
    const lbImg = document.getElementById('lbImg');
    const lbVid = document.getElementById('lbVid');
    const lbCap = document.getElementById('lbCap');
    const lbNum = document.getElementById('lbCount');
    const tiles = [...document.querySelectorAll('.tile__btn')];
    let idx = -1;
    let lastFocus = null;

    const stopVid = () => {
      if (!lbVid) return;
      lbVid.pause();
      lbVid.removeAttribute('src');
      lbVid.load();
    };

    const show = (i) => {
      if (!tiles.length) return;
      idx = (i + tiles.length) % tiles.length;
      const b = tiles[idx];
      const type = b.dataset.type || 'photo';
      const cap = b.dataset.caption || '';

      stopVid();
      if (type === 'video') {
        lbImg.hidden = true;
        lbImg.removeAttribute('src');
        lbVid.hidden = false;
        lbVid.loop = true;
        lbVid.src = b.dataset.full;
        const p = lbVid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        lbVid.hidden = true;
        lbImg.hidden = false;
        lbImg.src = b.dataset.full;
        lbImg.alt = cap || `Momen ${idx + 1}`;
      }
      lbCap.textContent = cap;
      lbNum.textContent = `${idx + 1} / ${tiles.length}`;
    };

    const openLb = (i) => {
      if (!lb) return;
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb__close')?.focus({ preventScroll: true });
    };

    const closeLb = () => {
      if (!lb) return;
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      stopVid();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    tiles.forEach((b, i) => b.addEventListener('click', () => openLb(i)));
    lb?.querySelector('.lb__close')?.addEventListener('click', closeLb);
    lb?.querySelector('.lb__nav--prev')?.addEventListener('click', () => show(idx - 1));
    lb?.querySelector('.lb__nav--next')?.addEventListener('click', () => show(idx + 1));
    lb?.addEventListener('click', (ev) => { if (ev.target === lb) closeLb(); });

    addEventListener('keydown', (ev) => {
      if (!lb?.classList.contains('is-open')) return;
      if (ev.key === 'Escape') closeLb();
      if (ev.key === 'ArrowLeft') show(idx - 1);
      if (ev.key === 'ArrowRight') show(idx + 1);
    });

    let touchX = null, touchY = null;
    lb?.addEventListener('touchstart', (ev) => {
      touchX = ev.touches[0].clientX;
      touchY = ev.touches[0].clientY;
    }, { passive: true });
    lb?.addEventListener('touchend', (ev) => {
      if (touchX === null) return;
      const dx = ev.changedTouches[0].clientX - touchX;
      const dy = ev.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      touchX = touchY = null;
    }, { passive: true });

    /* --------------------------------------------------------- rating --- */
    const box = document.getElementById('hearts');
    if (!box) return;

    const hearts   = [...box.querySelectorAll('.hati__btn')];
    const valueLbl = document.getElementById('ratingValue');
    const form     = document.getElementById('ratingForm');
    const note     = document.getElementById('note');
    const done     = document.getElementById('ratingDone');
    const again    = document.getElementById('ratingAgain');
    const STORE    = 'naila:reaction';
    let chosen = 0;
    let sent = false;

    const paint = (n) => {
      hearts.forEach((h, i) => {
        h.classList.toggle('is-on', i < n);
        h.setAttribute('aria-checked', String(i + 1 === n));
      });
      valueLbl.textContent = `${n} / 5`;
    };

    const pop = (i) => {
      const h = hearts[i];
      if (!h || reduce) return;
      h.classList.remove('is-pop');
      void h.offsetWidth;
      h.classList.add('is-pop');
      setTimeout(() => h.classList.remove('is-pop'), 620);
    };

    /** Simpan di perangkat dulu, supaya tidak pernah hilang. */
    const keep = (data) => {
      try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (err) { /* mode privat */ }
    };

    /** Kirim ke pemilik situs. false = belum sampai, nanti dicoba lagi. */
    const deliver = async (data) => {
      if (!RATING_URL) return false;
      try {
        const when = new Date(data.at || Date.now())
          .toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
        const res = await fetch(RATING_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain',
            Title: 'Reaksi dari halaman Naila',
            Tags: 'heart'
          },
          body: `Hati: ${data.hats}/5\nPesan: ${data.pesan || '(tanpa pesan)'}\nWaktu: ${when}`
        });
        if (!res.ok) return false;
        return true;
      } catch (err) {
        return false;
      }
    };

    // Reaksi lama: hanya dikirim ulang kalau dulu belum sampai. Tampilan tidak
    // dikunci — tiap kali halaman dibuka, dia bisa memilih hati lagi dari awal.
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (err) { /* rusak, abaikan */ }
    if (saved && saved.hats && !saved.sent && RATING_URL) {
      deliver(saved).then((ok) => { if (ok) keep({ ...saved, sent: true }); });
    }

    hearts.forEach((h, i) => {
      h.addEventListener('click', () => {
        if (sent) return;
        if (done) done.hidden = true;
        chosen = i + 1;
        paint(chosen);
        pop(i);
        form.hidden = false;
        if (!isPhone) setTimeout(() => note?.focus({ preventScroll: true }), 240);
      });
    });

    form?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (sent || chosen < 1) return;

      const data = {
        hats: chosen,
        pesan: note?.value.trim() || '',
        at: new Date().toISOString(),
        sent: false
      };

      keep(data);
      sent = true;
      form.hidden = true;
      if (done) done.hidden = false;
      if (note) note.value = '';
      burst();

      // Dikirim di latar belakang; kalau gagal, otomatis dicoba lagi saat dia buka halaman ini.
      deliver(data).then((ok) => { if (ok) keep({ ...data, sent: true }); });
    });

    // Tombol "Kirim lagi": bersihkan pilihan, siap untuk pesan berikutnya.
    again?.addEventListener('click', () => {
      chosen = 0;
      sent = false;
      paint(0);
      if (note) note.value = '';
      if (form) form.hidden = true;
      if (done) done.hidden = true;
      document.getElementById('hearts')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    /* Hati naik saat terkirim. */
    const burst = () => {
      if (reduce) return;
      const n = isPhone ? 12 : 20;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        s.textContent = '♥';
        Object.assign(s.style, {
          position: 'fixed',
          left: `${50 + (Math.random() - 0.5) * 26}%`,
          top: '58%',
          color: Math.random() > 0.5 ? '#e7a5a1' : '#d9b587',
          fontSize: `${12 + Math.random() * 16}px`,
          pointerEvents: 'none',
          zIndex: 130,
          opacity: '0',
          transform: 'translate(-50%, 0) scale(.6)',
          transition: `transform ${1.2 + Math.random() * 1.1}s cubic-bezier(.2,.7,.3,1), opacity ${1.3 + Math.random()}s ease-out`
        });
        document.body.appendChild(s);
        requestAnimationFrame(() => {
          s.style.transform = `translate(-50%, ${-120 - Math.random() * 200}px) scale(1) rotate(${(Math.random() - 0.5) * 90}deg)`;
          s.style.opacity = '1';
          setTimeout(() => { s.style.opacity = '0'; }, 900 + Math.random() * 500);
          setTimeout(() => s.remove(), 3000);
        });
      }
    };
  })();
})();
