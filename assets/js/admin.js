/* Admin statis — unggah lewat GitHub API, tanpa server. */
(() => {
  'use strict';

  const OWNER  = 'jefa2231';
  const REPO   = 'myworldinsamarinda.github.io';
  const BRANCH = 'main';

  const PASS_SHA  = '3e059ad2fac6c362c1a95c61e842fef4fd203f57012cf9a3995efabf92fbac06';
  const KEY_TOKEN = 'naila:gh';
  const KEY_OK    = 'naila:gate';

  const MAX_VIDEO = 40 * 1024 * 1024;
  const BIG_EDGE   = 1600;
  const THUMB_EDGE = 900;
  const QUALITY    = 0.85;

  const $ = (id) => document.getElementById(id);
  const gate = $('gate');
  const panel = $('panel');

  let token = localStorage.getItem(KEY_TOKEN) || '';

  /* ------------------------------------------------------------- utils --- */
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

  const sha256 = async (text) =>
    hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

  const api = async (path, opts = {}) => {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`, {
      ...opts,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + token,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(opts.headers || {})
      }
    });
    if (!res.ok) {
      let msg = 'HTTP ' + res.status;
      try { const j = await res.json(); if (j.message) msg = j.message; } catch (err) { /* bukan JSON */ }
      if (res.status === 401) msg = 'Token ditolak.';
      if (res.status === 403) msg = 'Token tidak punya izin menulis.';
      if (res.status === 404) msg = 'Repo atau file tidak ditemukan.';
      throw new Error(msg);
    }
    return res.status === 204 ? null : res.json();
  };

  const toBase64 = (blob) => new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] || '');
    fr.onerror = () => reject(new Error('gagal membaca file'));
    fr.readAsDataURL(blob);
  });

  const putFile = async (path, blob, message) => {
    const content = await toBase64(blob);
    return api('/contents/' + path, {
      method: 'PUT',
      body: JSON.stringify({ message, content, branch: BRANCH })
    });
  };

  const utf8ToB64 = (text) => {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin);
  };

  const b64ToUtf8 = (b64) =>
    new TextDecoder().decode(Uint8Array.from(atob(String(b64).replace(/\s/g, '')), (c) => c.charCodeAt(0)));

  const rid = () => hex(crypto.getRandomValues(new Uint8Array(6)));

  const loadImg = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('gambar tidak bisa dibaca')); };
    img.src = url;
  });

  /** Kecilkan gambar ke maxEdge; orientasi EXIF sudah diterapkan browser. */
  const shrink = async (file, maxEdge) => {
    const img = await loadImg(file);
    const w0 = img.naturalWidth || img.width;
    const h0 = img.naturalHeight || img.height;
    const scale = Math.min(1, maxEdge / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * scale));
    const h = Math.max(1, Math.round(h0 * scale));
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const cx = cv.getContext('2d');
    cx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', QUALITY));
    if (!blob) throw new Error('gagal mengompres gambar');
    return { blob, w: w0, h: h0 };   // dimensi asli, dipakai untuk rasio grid
  };

  /* -------------------------------------------------------------- gate --- */
  const showPanel = () => {
    gate.hidden = true;
    panel.hidden = false;
    loadStat();
  };

  const store = (ok) => {
    try {
      localStorage.setItem(KEY_OK, ok ? '1' : '');
      if (ok) localStorage.setItem(KEY_TOKEN, token);
      else localStorage.removeItem(KEY_TOKEN);
    } catch (err) { /* mode privat */ }
  };

  const tokenField = $('token');
  if (token) tokenField.value = token;

  $('gateForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = $('gateErr');
    err.hidden = true;

    token = tokenField.value.trim() || token;
    if (!token) {
      err.textContent = 'Token GitHub belum diisi.';
      err.hidden = false;
      return;
    }
    if (localStorage.getItem(KEY_OK) !== '1') {
      const pass = $('pass').value;
      if ((await sha256(pass)) !== PASS_SHA) {
        err.textContent = 'Password salah.';
        err.hidden = false;
        return;
      }
    }

    try {
      await api('/contents/data/photos.json?ref=' + BRANCH);
    } catch (e) {
      err.textContent = e.message;
      err.hidden = false;
      return;
    }

    store(true);
    showPanel();
  });

  $('logout').addEventListener('click', () => {
    store(false);
    location.reload();
  });

  if (token && localStorage.getItem(KEY_OK) === '1') showPanel();

  /* ------------------------------------------------------------- stats --- */
  const loadStat = async () => {
    try {
      const file = await api('/contents/data/photos.json?ref=' + BRANCH);
      const list = JSON.parse(b64ToUtf8(file.content));
      $('stat').textContent = `${list.length} kenangan`;
    } catch (err) {
      $('stat').textContent = '';
    }
  };

  /* ------------------------------------------------------------- queue --- */
  const input = $('fileInput');
  const drop = $('drop');
  const queue = $('queue');
  const btn = $('uploadBtn');
  const errBox = $('upError');
  const files = [];

  const render = () => {
    queue.innerHTML = '';
    files.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'qitem';
      item.row = row;

      const isVid = item.file.type.startsWith('video/');
      const url = URL.createObjectURL(item.file);
      let media;
      if (isVid) {
        media = document.createElement('video');
        media.src = url;
        media.muted = true;
        media.playsInline = true;
        media.preload = 'metadata';
      } else {
        media = document.createElement('img');
        media.src = url;
        media.alt = '';
        media.onload = () => URL.revokeObjectURL(url);
      }

      const right = document.createElement('div');
      const meta = document.createElement('div');
      meta.className = 'qitem__meta';
      const name = document.createElement('span');
      const label = item.file.name;
      name.textContent = (isVid ? '▶ ' : '') + (label.length > 28 ? label.slice(0, 26) + '…' : label);
      const size = document.createElement('span');
      size.textContent = `${(item.file.size / 1048576).toFixed(1)} MB`;
      item.sizeEl = size;
      meta.append(name, size);

      const ta = document.createElement('textarea');
      ta.rows = 2;
      ta.maxLength = 300;
      ta.placeholder = 'Keterangan (opsional)…';
      ta.value = item.caption;
      ta.addEventListener('input', () => { item.caption = ta.value; });

      const bar = document.createElement('div');
      bar.className = 'qbar';
      bar.hidden = true;
      bar.innerHTML = '<i></i>';
      item.barEl = bar;

      right.append(meta, ta, bar);
      row.append(media, right);
      queue.append(row);
    });

    btn.hidden = files.length === 0;
    btn.textContent = files.length ? `Unggah ${files.length} file` : 'Unggah';
  };

  const add = (list) => {
    for (const file of list) {
      const isVid = file.type.startsWith('video/');
      const isImg = file.type.startsWith('image/');
      if (!isVid && !isImg) continue;
      if (isVid && file.size > MAX_VIDEO) continue;
      if (files.some((f) => f.file.name === file.name && f.file.size === file.size)) continue;
      files.push({ file, caption: '' });
    }
    render();
  };

  input.addEventListener('change', () => { add(input.files); input.value = ''; });

  ['dragenter', 'dragover'].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); })
  );
  drop.addEventListener('drop', (e) => add(e.dataTransfer.files));

  const setProgress = (item, pct) => {
    if (!item.barEl) return;
    item.barEl.hidden = false;
    item.barEl.firstChild.style.width = pct + '%';
    if (item.sizeEl) item.sizeEl.textContent = pct + '%';
  };

  const fail = (item, msg) => {
    item.row?.classList.add('qitem--fail');
    if (item.sizeEl) item.sizeEl.textContent = msg;
  };

  /* ------------------------------------------------------------- upload -- */
  const buildEntry = async (item) => {
    const file = item.file;
    const id = rid();
    const isVid = file.type.startsWith('video/');
    const caption = item.caption || '';

    if (isVid) {
      const ext = (file.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
      const name = `${id}.${ext || 'mp4'}`;
      await putFile('uploads/' + name, file, 'video ' + name);
      return { id, file: name, thumb: '', type: 'video', caption, w: 0, h: 0 };
    }

    if (file.type === 'image/gif') {
      const name = `${id}.gif`;
      await putFile('uploads/' + name, file, 'foto ' + name);
      return { id, file: name, thumb: name, type: 'photo', caption, w: 0, h: 0 };
    }

    const big = await shrink(file, BIG_EDGE);
    const thumb = await shrink(file, THUMB_EDGE);
    await putFile('uploads/' + id + '.jpg', big.blob, 'foto ' + id);
    await putFile('uploads/' + id + '-thumb.jpg', thumb.blob, 'thumb ' + id);
    return {
      id,
      file: `${id}.jpg`,
      thumb: `${id}-thumb.jpg`,
      type: 'photo',
      caption,
      w: big.w,
      h: big.h
    };
  };

  const addToJson = async (entries) => {
    const file = await api('/contents/data/photos.json?ref=' + BRANCH);
    const list = JSON.parse(b64ToUtf8(file.content));
    const now = Math.floor(Date.now() / 1000);
    entries.forEach((e, i) => {
      list.unshift({ ...e, created: now + i });
    });
    await api('/contents/data/photos.json', {
      method: 'PUT',
      body: JSON.stringify({
        message: `tambah ${entries.length} kenangan`,
        content: utf8ToB64(JSON.stringify(list, null, 4)),
        sha: file.sha,
        branch: BRANCH
      })
    });
  };

  btn.addEventListener('click', async () => {
    if (!files.length) return;
    errBox.hidden = true;
    btn.disabled = true;
    $('progressPanel').hidden = false;

    const done = [];
    const errs = [];

    for (let i = 0; i < files.length; i++) {
      const item = files[i];
      $('progressText').textContent = `${i + 1} / ${files.length} — ${item.file.name}`;
      setProgress(item, 15);
      try {
        done.push(await buildEntry(item));
        setProgress(item, 100);
      } catch (e) {
        errs.push(item.file.name + ': ' + e.message);
        fail(item, 'gagal');
      }
    }

    if (done.length) {
      $('progressText').textContent = 'Menyimpan daftar…';
      try {
        await addToJson(done);
      } catch (e) {
        errs.push('daftar kenangan: ' + e.message);
      }
    }

    btn.disabled = false;
    $('progressPanel').hidden = true;

    if (errs.length) {
      errBox.hidden = false;
      errBox.textContent = errs.join('  ·  ');
      btn.textContent = 'Coba lagi';
      if (done.length) loadStat();
      return;
    }

    location.href = 'index.html';
  });
})();
