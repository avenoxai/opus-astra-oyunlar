// Girdi: fare işaretçisi, WASD/oklar, tek parmak, geri sarma düğmesi. Ham durum; yön hesabı oyun adımında yapılır.
export function girdiKur(tuval, geriDugme) {
  const g = { tus: new Set(), fare: null, sonFare: -1e9, basili: false, teker: 0, dokun: null, capa: null, surukle: false, geriTus: false, geriDokun: false, ilk: false, dokunmatik: false, ilkte: [] };
  g.iz = []; const izle = (e, k) => { g.iz.push([e.timeStamp || performance.now(), k[0], k[1]]); if (g.iz.length > 400) g.iz.splice(0, 200); }; // işaretçinin geçmişi: her oyun adımı kendi anındaki yeri okur, kare hızı yolu değiştirmez
  g.fareAn = (z) => { for (let i = g.iz.length - 1; i >= 0; i--) if (g.iz[i][0] <= z) return [g.iz[i][1], g.iz[i][2]]; return g.iz.length ? [g.iz[0][1], g.iz[0][2]] : g.fare; };
  g.ilkAn = -1; g.ilkYer = null; const uyan = (k) => { g.ilkAn = performance.now(); if (Array.isArray(k)) g.ilkYer = k; else if (performance.now() - g.sonFare > 200) g.ilkYer = null; if (!g.ilk) { g.ilk = true; } for (const f of g.ilkte) f(); };
  const GERI = new Set(['KeyR', 'Space', 'Backspace']), geriMi = (e) => GERI.has(e.code) || e.key === 'r' || e.key === 'R'; /* R harfi klavye düzeni ne olursa olsun */
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey) return; if (e.repeat) { if (GERI.has(e.code) || e.code.startsWith('Arrow')) e.preventDefault(); return; } if (geriMi(e)) { g.geriTus = true; e.preventDefault(); } else g.tus.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); uyan(); });
  addEventListener('keyup', (e) => { if (geriMi(e) || e.key === 'Meta') g.geriTus = false; if (e.key === 'Meta') g.tus.clear(); /* Cmd basılıyken bırakılan tuşun haberi gelmez */ g.tus.delete(e.code); });
  addEventListener('blur', () => { g.tus.clear(); g.geriTus = g.geriDokun = g.basili = false; });
  const oran = (e) => [e.clientX / innerWidth, e.clientY / innerHeight];
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') { if (g.dokun && e.pointerId === g.dokun.id) { g.dokun.k = oran(e); const dx = e.clientX - g.capa[0], dy = e.clientY - g.capa[1], l = Math.hypot(dx, dy); if (l > 12) g.surukle = true; const enk = 64; if (l > enk) { g.capa[0] += dx * (1 - enk / l); g.capa[1] += dy * (1 - enk / l); } g.vek = [(e.clientX - g.capa[0]) / enk, (e.clientY - g.capa[1]) / enk]; } } else { g.fare = oran(e); izle(e, g.fare); g.sonFare = performance.now(); } });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') g.dokunmatik = true; }, true); /* ilk dokunuş düğmeye gelir: tablet de parmakla oynandığını o an bilir */
  tuval.addEventListener('pointerdown', (e) => { uyan(oran(e)); if (e.pointerType === 'touch') { g.dokunmatik = true; if (g.dokun) { g.geriDokun = true; g.ikinci = e.pointerId; return; } g.dokun = { id: e.pointerId, k: oran(e) }; g.capa = [e.clientX, e.clientY]; g.surukle = false; g.vek = [0, 0]; } else { g.fare = oran(e); izle(e, g.fare); g.sonFare = performance.now(); if (e.button === 2) g.geriDokun = true; else g.basili = true; } });
  const kaldir = (e) => { if (e.pointerType === 'touch') { if (g.ikinci === e.pointerId) { g.geriDokun = false; g.ikinci = null; } if (g.dokun && g.dokun.id === e.pointerId) { g.dokun = null; g.vek = null; } } else { g.basili = false; if (e.button === 2) g.geriDokun = false; } };
  addEventListener('pointerup', kaldir); addEventListener('pointercancel', kaldir); addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('wheel', (e) => { g.teker += Math.sign(e.deltaY) * Math.min(1, Math.abs(e.deltaY) / 100); e.preventDefault(); }, { passive: false });
  for (const t of ['touchstart', 'touchmove']) document.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  if (geriDugme) { geriDugme.addEventListener('pointerdown', (e) => { uyan(); g.geriDokun = true; geriDugme.setPointerCapture?.(e.pointerId); e.preventDefault(); e.stopPropagation(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) geriDugme.addEventListener(t, () => { g.geriDokun = false; }); }
  Object.defineProperty(g, 'geri', { get: () => g.geriTus || g.geriDokun });
  // Kameraya göre istenen yön: {yon:[sağ, ileri] boyu 0..1} ya da {nokta:[x,y] ekran} ya da null
  g.oku = (z) => {
    let x = 0, y = 0; const t = g.tus; if (t.has('KeyD') || t.has('ArrowRight')) x++; if (t.has('KeyA') || t.has('ArrowLeft')) x--; if (t.has('KeyW') || t.has('ArrowUp')) y++; if (t.has('KeyS') || t.has('ArrowDown')) y--;
    if (x || y) { const l = Math.hypot(x, y); return { yon: [x / l, y / l] }; }
    if (g.dokun) return g.surukle ? { yon: [g.vek[0], -g.vek[1]] } : { nokta: g.dokun.k };
    if (g.fare && !g.dokunmatik) return { nokta: z === undefined ? g.fare : g.fareAn(z) }; return null;
  };
  return g;
}
