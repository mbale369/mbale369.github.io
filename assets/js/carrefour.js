/* Démonstration du cycle de Trafic Light : 60 s, 6 s, 60 s, 6 s.
   C'est une illustration du principe, pas le programme des cartes. */
{
  const boite = document.getElementById('carrefour');
  const texte = document.getElementById('phase');
  const lire = document.getElementById('lire');
  const PHASES = [
    { duree: 60, ouvert: 'EO', titre: 'Est et Ouest passent. Nord et Sud attendent.' },
    { duree: 6, ouvert: '', titre: 'Jaune clignotant partout. Le passage change.' },
    { duree: 60, ouvert: 'NS', titre: 'Nord et Sud passent. Est et Ouest attendent.' },
    { duree: 6, ouvert: '', titre: 'Jaune clignotant partout. Le passage change.' },
  ];
  const TOTAL = 132, VITESSE = 6;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  // Segments a à g d'un afficheur à sept segments.
  const FORMES = ['M3 1H13', 'M14 2V11', 'M14 13V22', 'M3 23H13', 'M2 13V22', 'M2 2V11', 'M3 12H13'];
  const CHIFFRES = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  const COULEURS = { rouge: '#ff6b5e', jaune: '#ffc04d', vert: '#7ff0a0' };
  let instant = 0, marche = false, avant = 0, dessin = '';

  const etat = (t) => {
    let i = 0;
    while (t >= PHASES[i].duree) { t -= PHASES[i].duree; i += 1; }
    return { i, phase: PHASES[i], reste: Math.ceil(PHASES[i].duree - t) };
  };
  const chiffre = (c, x, y, couleur) => FORMES.map((d, k) => {
    const allume = c !== null && CHIFFRES[c].includes('abcdefg'[k]);
    return `<path d="${d}" transform="translate(${x} ${y})" stroke="${allume ? couleur : '#2b2b2d'}" stroke-width="2.6" stroke-linecap="round"/>`;
  }).join('');
  const feu = (nom, axe, x, y, e, visible) => {
    const actif = e.phase.ouvert === '' ? 'jaune' : e.phase.ouvert === axe ? 'vert' : 'rouge';
    const rang = Object.keys(COULEURS).map((c, k) => {
      const on = c === actif && (c !== 'jaune' || visible);
      const [d, u] = on ? [Math.floor(e.reste / 10), e.reste % 10] : [null, null];
      const cy = y + 8 + k * 32;
      return chiffre(d, x + 9, cy, COULEURS[c]) + chiffre(u, x + 31, cy, COULEURS[c]);
    }).join('');
    return `<rect x="${x}" y="${y}" width="56" height="104" rx="7" fill="#0b0b0c" stroke="#adb8c1" stroke-opacity=".55"/>${rang}
      <text x="${x + 28}" y="${y - 8}" text-anchor="middle" fill="#e8e6df" font-size="15">${nom}</text>`;
  };
  const voitures = (axe, e) => {
    const passe = e.phase.ouvert === axe;
    const c = passe ? '#7ff0a0' : '#5a5f63';
    const f = axe === 'EO'
      ? ['M40 196H176', 'M440 164H304'] : ['M224 40V126', 'M256 320V234'];
    return f.map((d) => `<path d="${d}" stroke="${c}" stroke-width="7" fill="none" stroke-dasharray="${passe ? 'none' : '4 14'}" marker-end="url(#fleche${passe ? 1 : 0})"/>`).join('');
  };
  const dessiner = (ms) => {
    const e = etat(instant);
    const visible = calme.matches || !marche || Math.floor(ms / 500) % 2 === 0;
    const cle = `${e.i}|${e.reste}|${visible}`;
    if (cle === dessin) return;
    dessin = cle;
    const fleche = (id, c) => `<marker id="fleche${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
    boite.innerHTML = `<defs>${fleche(0, '#5a5f63')}${fleche(1, '#7ff0a0')}</defs>
      <path d="M0 140H480V220H0zM200 0H280V360H200z" fill="#2c2c2e"/>
      <path d="M0 180H186M294 180H480M240 0V126M240 234V360" stroke="#adb8c1" stroke-opacity=".5" stroke-width="2" stroke-dasharray="10 9"/>
      ${voitures('EO', e)}${voitures('NS', e)}
      ${feu('Nord', 'NS', 128, 24, e, visible)}${feu('Est', 'EO', 296, 24, e, visible)}
      ${feu('Ouest', 'EO', 128, 246, e, visible)}${feu('Sud', 'NS', 296, 246, e, visible)}`;
    const t = `${e.phase.titre}`;
    if (texte.textContent !== t) texte.textContent = t;
  };
  const boucle = (ms) => {
    if (!marche) return;
    instant = (instant + Math.min(ms - avant, 200) / 1000 * VITESSE) % TOTAL;
    avant = ms;
    dessiner(ms);
    requestAnimationFrame(boucle);
  };
  const regler = (on) => {
    marche = on;
    lire.textContent = on ? 'Pause' : 'Lecture';
    if (on) { avant = performance.now(); requestAnimationFrame(boucle); } else dessiner(0);
  };
  lire.addEventListener('click', () => regler(!marche));
  document.getElementById('suivante').addEventListener('click', () => {
    const { i } = etat(instant);
    instant = PHASES.slice(0, i + 1).reduce((s, p) => s + p.duree, 0) % TOTAL;
    dessiner(0);
  });
  document.getElementById('debut').addEventListener('click', () => { instant = 0; regler(false); });
  document.getElementById('demo').hidden = false;
  dessiner(0);
}
