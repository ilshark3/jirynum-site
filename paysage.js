// Paysages dessinés dans le style du logo, aux couleurs d'un thème [fond, panneau, champ, texte, texte2, accent].
// Servent au bureau d'essai (bureau.js) et aux transitions de la page Linux (fonds.js).
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
const melange = (a, b, f) => { const x = rvb(a), y = rvb(b); return hex(x.map((v, i) => v + (y[i] - v) * f)); };

function paysage(p, L, H, [fond, panneau, , texte, , accent], genre = "soleil") {
  const haut = L < H;
  const ciel = (bas, f) => {
    const g = p.createLinearGradient(0, 0, 0, bas * H);
    g.addColorStop(0, panneau); g.addColorStop(1, melange(panneau, accent, f));
    p.fillStyle = g; p.fillRect(0, 0, L, H);
  };
  const astre = (x, y, r, halos = [[2.3, .16], [1.6, .24]]) => {
    for (const [k, a] of [...halos, [1, 1]]) { p.globalAlpha = a; p.fillStyle = accent; p.beginPath(); p.arc(x * L, y * H, r * k, 0, 7); p.fill(); }
    p.globalAlpha = 1;
  };
  // Crête aux sommets arrondis, comme dans le logo
  const crete = (f, pts) => {
    p.fillStyle = melange(fond, accent, f);
    p.beginPath(); p.moveTo(-.2 * L, H);
    pts.forEach(([x, y], i) => i < pts.length - 1 ? p.arcTo(x * L, y * H, pts[i + 1][0] * L, pts[i + 1][1] * H, 34) : p.lineTo(x * L, y * H));
    p.lineTo(1.2 * L, H); p.fill();
  };
  const colline = (f, y, h, phase) => {
    p.fillStyle = melange(fond, accent, f);
    p.beginPath(); p.moveTo(0, H);
    for (let x = 0; x <= L; x += 8) p.lineTo(x, H * (y + h * Math.sin(x / L * 5 + phase) + h * .45 * Math.sin(x / L * 11 + phase * 2)));
    p.lineTo(L, H); p.fill();
  };
  let graine = 7;
  const hasard = () => (graine = graine * 16807 % 2147483647) / 2147483647;

  if (genre === "nuit") {
    ciel(1, .42);
    p.fillStyle = texte;
    for (let i = 0; i < 130; i++) { p.globalAlpha = .25 + hasard() * .7; p.beginPath(); p.arc(hasard() * L, hasard() * H * .62, .8 + hasard() * 2, 0, 7); p.fill(); }
    p.globalAlpha = .14; p.fillStyle = accent; p.beginPath(); p.arc(L * .7, H * .27, 120, 0, 7); p.fill(); p.globalAlpha = 1;
    // Croissant : le disque moins un disque décalé
    p.fillStyle = texte; p.beginPath(); p.arc(L * .7, H * .27, 58, .766, 4.826); p.arc(L * .7 + 25, H * .27 - 9, 52, 4.35, 1.242, true); p.fill();
    crete(.36, [[-.1, .8], [.1, .64], [.3, .8], [.52, .58], [.7, .78], [.9, .62], [1.1, .8]]);
    crete(.2, [[-.1, .9], [.22, .7], [.42, .88], [.64, .74], [.84, .9], [1.1, .72]]);
    crete(.07, [[-.1, .84], [.06, .8], [.36, .97], [.7, .85], [1.1, 1]]);
  } else if (genre === "mer") {
    ciel(.62, .62);
    astre(.5, .56, 120, [[1.9, .14], [1.4, .2]]);
    crete(.5, [[-.1, .6], [.02, .5], [.16, .6], [.24, .57], [.4, .63], [.5, .63]]);
    p.fillStyle = melange(fond, accent, .2); p.fillRect(0, H * .62, L, H);
    // Reflet du soleil, en traits de plus en plus larges
    for (let i = 0; i < 15; i++) {
      const y = H * (.635 + i * .0245), l = 190 + hasard() * 130 - i * 7;
      p.globalAlpha = .85 - i * .05; p.fillStyle = accent;
      p.beginPath(); p.roundRect(L * .5 - l / 2 + (hasard() - .5) * 60, y, l, 6, 3); p.fill();
    }
    p.globalAlpha = 1;
    colline(.06, .95, .025, 1);
  } else if (genre === "foret") {
    ciel(.8, .5);
    astre(.3, .34, 62);
    crete(.42, [[-.1, .74], [.16, .5], [.36, .72], [.6, .46], [.84, .7], [1.1, .52]]);
    [[.26, .7, 74], [.15, .82, 104], [.05, 1.03, 160]].forEach(([f, y, t], rang) => {
      p.fillStyle = melange(fond, accent, f);
      p.fillRect(0, H * (y + .03), L, H);
      for (let x = -t; x < L + t; x += t * (.38 + hasard() * .3)) {
        const h = t * (1.5 + hasard() * 1.2), b = H * (y + .04 + .02 * Math.sin(x / 90 + rang));
        p.beginPath();
        for (const [k, e] of [[0, .2], [.27, .32], [.55, .44]]) { p.moveTo(x, b - h + h * k * .8); p.lineTo(x + t * e, b - h * (.62 - k * 1.05)); p.lineTo(x - t * e, b - h * (.62 - k * 1.05)); }
        p.fill();
      }
    });
  } else if (genre === "dunes") {
    ciel(.7, .66);
    astre(.72, .36, 78);
    colline(.52, .58, .035, .4); colline(.36, .68, .05, 2.2); colline(.21, .8, .05, 4.1); colline(.08, .92, .045, 5.6);
  } else {
    ciel(1, .5);
    astre(.62, haut ? .62 : .47, 66);
    crete(.42, [[-.1, .86], [.13, .60], [.27, .74], [.46, .53], [.66, .77], [.86, .56], [1.1, .84]]);
    crete(.24, [[-.1, .80], [.05, .70], [.3, .92], [.56, .66], [.74, .85], [.93, .71], [1.1, .88]]);
    crete(.08, [[-.1, .95], [.2, .77], [.46, .97], [.8, .80], [1.1, .99]]);
  }
}
