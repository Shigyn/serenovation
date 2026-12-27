(() => {
  // Flammes : bleues côté rénovation, orange côté ramonage.
  const toile = document.getElementById('feu');
  const ctx = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let L = 0, H = 0, braises = [], image = 0;
  const tache = (c) => {
    const t = document.createElement('canvas'); t.width = t.height = 64;
    const x = t.getContext('2d'); const d = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, `rgba(${c},.55)`); d.addColorStop(.4, `rgba(${c},.16)`); d.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = d; x.fillRect(0, 0, 64, 64); return t;
  };
  const BLEU = [tache('40,130,255'), tache('120,80,255')], FEU = [tache('255,110,10'), tache('255,180,40')];
  const naitre = (b, depart) => {
    b.x = Math.random() * L; b.y = depart ? H - Math.random() * H * .5 : H + 30;
    b.v = .5 + Math.random() * 1.5; b.r = 26 + Math.random() * 60; b.p = Math.random() * 7; b.k = Math.random() < .7 ? 0 : 1;
    b.vie = 1; b.perte = .0035 + Math.random() * .006; return b;
  };
  const taille = () => {
    L = toile.width = toile.clientWidth; H = toile.height = toile.clientHeight;
    braises = Array.from({ length: Math.min(150, Math.round(L / 9)) }, () => naitre({}, true));
  };
  const peindre = () => {
    ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, L, H);
    ctx.globalCompositeOperation = 'lighter';
    const colonne = L <= 860;
    for (const b of braises) {
      const bleu = colonne ? b.y < H * .54 : b.x < L / 2;
      ctx.globalAlpha = Math.max(0, b.vie) * .75;
      const r = b.r * (.4 + b.vie * .6);
      ctx.drawImage((bleu ? BLEU : FEU)[b.k], b.x - r * .7, b.y - r * 1.5, r * 1.4, r * 3);
    }
  };
  const tourner = () => {
    for (const b of braises) {
      b.y -= b.v * 1.5; b.p += .03; b.x += Math.sin(b.p) * .6; b.vie -= b.perte;
      if (b.vie <= 0) naitre(b);
    }
    peindre(); image = requestAnimationFrame(tourner);
  };
  taille(); peindre();
  addEventListener('resize', () => { taille(); peindre(); });
  if (!calme) new IntersectionObserver(([e]) => { cancelAnimationFrame(image); if (e.isIntersecting) image = requestAnimationFrame(tourner); }).observe(toile);

  // Conduit en coupe : la suie s'épaissit avec les mois.
  const mois = document.getElementById('mois');
  const conduit = document.getElementById('conduit');
  const suie = (cote, e) => {
    const x = cote < 0 ? 190 : 330, s = cote < 0 ? 1 : -1; let d = `M${x} 64`;
    for (let y = 64; y <= 430; y += 12) d += `L${(x + s * e * (.72 + .28 * Math.sin(y * .21 + cote) + .2 * Math.sin(y * .57))).toFixed(1)} ${y}`;
    return d + `L${x} 430Z`;
  };
  const joints = Array.from({ length: 15 }, (_, i) => `M140 ${70 + i * 25}H190M330 ${70 + i * 25}H380M${i % 2 ? 165 : 152} ${70 + i * 25}v25M${i % 2 ? 355 : 368} ${70 + i * 25}v25`).join('');
  const dessiner = () => {
    const m = Number(mois.value), e = Math.min(52, 2 + m * 1.45);
    const etroit = m >= 24;
    conduit.innerHTML = `<rect x="126" y="40" width="268" height="24" rx="3" fill="#8d97a6"/><rect x="140" y="64" width="50" height="376" fill="#9c4a32"/><rect x="330" y="64" width="50" height="376" fill="#9c4a32"/><path d="${joints}" stroke="#6d3020" stroke-width="3" fill="none"/>
      <rect x="190" y="40" width="140" height="390" fill="#1c2130"/><path d="${suie(-1, e)}${suie(1, e)}" fill="#020203" stroke="#3a3d47" stroke-width="2"/>
      <g fill="none" stroke="#aab2c0" stroke-width="${etroit ? 5 : 9}" stroke-linecap="round" opacity="${etroit ? .35 : .6}"><path d="M260 418q-16-36 0-72t0-72 0-72 0-72 0-72"/></g>
      <path d="M96 440H424V596H96Z" fill="#8d97a6"/><path d="M140 478H380V596H140Z" fill="#0b0d13"/><rect x="76" y="428" width="368" height="20" rx="3" fill="#c3cad5"/>
      <path d="M190 586q-14-44 22-76 2 24 16 26-6-34 30-58 2 34 24 46 8-8 8-22 34 36 24 84z" fill="#ff7a12"/><path d="M222 586q-6-26 18-46 4 18 14 18 4-12 12-20 24 24 16 48z" fill="#ffd257"/>
      <path d="M176 590h168" stroke="#6b4226" stroke-width="16" stroke-linecap="round"/>`;
    const valeur = m === 0 ? 'ce mois-ci' : m < 12 ? `${m} mois` : m % 12 === 0 ? `${m / 12} an${m > 12 ? 's' : ''}` : `${Math.floor(m / 12)} an${m >= 24 ? 's' : ''} et ${m % 12} mois`;
    document.getElementById('valeur').textContent = valeur;
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 12 - m);
    document.getElementById('verdict').textContent = m < 12
      ? `Vous êtes à jour. Le prochain est à prévoir avant ${d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}.`
      : m < 24 ? "C'est le moment. Un conduit se ramone au moins une fois par an."
      : "Ne rallumez pas sans ramonage : la suie rétrécit le conduit et peut prendre feu.";
  };
  mois.addEventListener('input', dessiner); dessiner();
  document.getElementById('vers-ramonage').addEventListener('click', () => { document.querySelector('[value=Ramonage]').checked = true; });

  const form = document.getElementById('formulaire'), retour = form.querySelector('.retour');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!form.nom.value.trim() || !form.tel.value.trim()) { retour.textContent = 'Indiquez votre nom et votre téléphone pour être rappelé.'; return; }
    retour.textContent = "C'est un aperçu : sur le vrai site, la demande arrivera directement chez SE.";
    form.reset();
  });

  const boite = document.getElementById('avis-boite'), avis = document.getElementById('avis-form'), mot = avis.querySelector('.retour');
  document.getElementById('ouvrir-avis').addEventListener('click', () => boite.showModal());
  avis.querySelector('.fermer').addEventListener('click', () => boite.close());
  boite.addEventListener('click', (ev) => { if (ev.target === boite) boite.close(); });
  avis.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!avis.querySelector('[name=note]:checked') || !avis.prenom.value.trim() || !avis.texte.value.trim()) { mot.textContent = 'Choisissez une note, puis indiquez votre prénom et votre avis.'; return; }
    avis.reset();
    mot.textContent = "C'est un aperçu : sur le vrai site, Éric reçoit l'avis et le publie s'il est d'accord.";
  });
})();
