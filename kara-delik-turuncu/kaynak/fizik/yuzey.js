// Deliğin izlediği yüzey: zemin + henüz yutulmamış geniş üstler (masa). Masa üstü çarpışma parçalarından kendiliğinden bulunur; `esya.ustluk:{y, r}` ya da `{y, yari:[x,z]}` ile verilebilir, `null` kapatır.
// Dönen işlev: yuzeyY(x, z, R, y) ; y = deliğin şimdiki merkez yüksekliği (masanın altındayken üstüne sıçramaz).
export function yuzeyKur(S, zeminY = () => 0) {
  return (x, z, R, y = 1e9) => {
    let e = zeminY(x, z);
    for (const i of S.ustluklu) {
      const n = S.nesneler[i], u = n.veri.ust_, k = i * 3; if (S.yutulduMu(i)) continue;
      const olcu = u.r || Math.min(u.yari[0], u.yari[1]); if (u.basamak ? S.yutBoy[i] < R * 2.6 : olcu < R * 1.35) continue; // masadan büyüdük: artık yüzey değil, lokma
      const tepe = S.K[k + 1] + u.y; if (tepe <= e || (u.basamak ? y < tepe - R * 0.7 || tepe - e > R * 2.2 : y < tepe + R * 0.2)) continue;
      const q = i * 4, dik = 1 - 2 * (S.Q[q] ** 2 + S.Q[q + 2] ** 2); if (dik < 0.94) continue; // devrilmiş
      const dx = x - S.K[k], dz = z - S.K[k + 2], pay = R * 0.35;
      if (u.r) { if (dx * dx + dz * dz < (u.r + pay) ** 2) e = tepe; }
      else { const a = 2 * Math.atan2(S.Q[q + 1], S.Q[q + 3]), c = Math.cos(a), s = Math.sin(a), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < u.yari[0] + pay && Math.abs(lz) < u.yari[1] + pay) e = tepe; }
    }
    return e;
  };
}

// Deliğin üstünde durduğu masa: {x, z, r|yari, aci} ya da null. Küçük delik kenardan düşmez, kenar boyunca kayar.
export function masaBul(S, x, z, R, y) {
  for (const i of S.ustluklu) {
    const n = S.nesneler[i], u = n.veri.ust_, k = i * 3, q = i * 4; if (u.basamak || S.yutulduMu(i) || n.hasar > 0.6) continue; const tepe = S.K[k + 1] + u.y; if (y < tepe || y > tepe + 4 * R + 0.2) continue;
    if (1 - 2 * (S.Q[q] ** 2 + S.Q[q + 2] ** 2) < 0.94) continue; const dx = x - S.K[k], dz = z - S.K[k + 2], a = 2 * Math.atan2(S.Q[q + 1], S.Q[q + 3]); if (u.r) { if (Math.hypot(dx, dz) < u.r + 0.02) return { x: S.K[k], z: S.K[k + 2], r: u.r, boy: u.r * 2 }; }
    else { const c = Math.cos(a), s = Math.sin(a), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < u.yari[0] + 0.02 && Math.abs(lz) < u.yari[1] + 0.02) return { x: S.K[k], z: S.K[k + 2], yari: u.yari, c, s, boy: Math.min(...u.yari) * 2 }; }
  } return null;
}
export function masadaTut(D, m) { // D: [x,y,z,R,vx,vy,vz]
  const R = D[3]; if (!m || 2 * R > m.boy * 0.52) return; const pay = R * 0.15; let dx = D[0] - m.x, dz = D[2] - m.z;
  if (m.r) { const l = Math.hypot(dx, dz), e = m.r - pay; if (l > e) { const nx = dx / l, nz = dz / l, v = D[4] * nx + D[6] * nz; if (v > 0) { D[4] -= nx * v; D[6] -= nz * v; } D[0] = m.x + nx * e; D[2] = m.z + nz * e; } }
  else { let lx = dx * m.c - dz * m.s, lz = dx * m.s + dz * m.c, vx = D[4] * m.c - D[6] * m.s, vz = D[4] * m.s + D[6] * m.c; const ex = m.yari[0] - pay, ez = m.yari[1] - pay; if (Math.abs(lx) > ex) { lx = Math.sign(lx) * ex; if (vx * lx > 0) vx = 0; } if (Math.abs(lz) > ez) { lz = Math.sign(lz) * ez; if (vz * lz > 0) vz = 0; } D[0] = m.x + lx * m.c + lz * m.s; D[2] = m.z - lx * m.s + lz * m.c; D[4] = vx * m.c + vz * m.s; D[6] = -vx * m.s + vz * m.c; }
  D[0] = Math.fround(D[0]); D[2] = Math.fround(D[2]); D[4] = Math.fround(D[4]); D[6] = Math.fround(D[6]);
}
