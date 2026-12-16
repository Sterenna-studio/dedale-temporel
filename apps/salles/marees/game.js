const el = id => document.getElementById(id);
if (!location.pathname.includes('/apps/salles/')) el('back').href = '../';
const names = ['Houle','Lune','Temps'];
const stages = [
  ['I · Le signal','« Ici la Vigie. Nous avons disparu il y a trente ans. Votre phare est encore éteint. »',
    [2,7,3],[[1,0,0],[0,1,0],[0,0,1]]],
  ['II · Le courant','« Je distingue le feu ! Mais nous reculons… » La Houle entraîne la Lune. La Lune fait remonter le Temps.',
    [6,1,4],[[1,1,0],[0,1,-1],[0,0,1]]],
  ['III · Le ressac','« Gardien, pourquoi êtes-vous aussi à bord ? » Le Temps entraîne aussi la Houle. La commande de la Lune tourne à double vitesse.',
    [3,2,7],[[1,1,0],[0,2,-1],[1,0,1]]],
  ['Épilogue · 16 décembre 1867','« Quand tu seras grand, garde le phare. Dans trente ans, tu nous ramèneras. » Sous ces mots, ta signature maladroite. Dans ta poche, le même carnet, usé par trente années de veille.',[0,0,0]]
];
const key = 'dedale.marees.v1';
let stage = 0, pos, hints, audio, enabled = false, finished;
try {
  const saved = Number(localStorage.getItem(key));
  if (stages[saved]) stage = saved;
} catch {}
function chime(f,delay=0) {
  if (!enabled) return;
  const osc = audio.createOscillator(), gain = audio.createGain();
  const t = audio.currentTime + delay;
  osc.frequency.value = f;
  gain.gain.setValueAtTime(.001,t);
  gain.gain.exponentialRampToValueAtTime(.11,t+.012);
  gain.gain.exponentialRampToValueAtTime(.001,t+.8);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t+.8);
}
el('sound').onclick = () => {
  audio ??= new AudioContext();
  audio.resume();
  enabled = !enabled;
  el('sound').setAttribute('aria-pressed',enabled);
  el('sound').textContent = enabled ? 'Son · oui' : 'Son · non';
  chime(440);
};

const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const circle = (r,fill,stroke,width) => `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
el('frame').innerHTML = circle(286,'#100e0b','url(#gold)',7) +
  repeat(120,i=>`<rect transform="rotate(${i*3})" x="-4" y="-281" width="8" height="12" fill="url(#gold)"/>`) +
  circle(267,'#051922','url(#gold)',9);
el('stars').innerHTML = repeat(73,i=>`<circle cx="${i*79%222-111}" cy="${-i*i%110}" r="${i%3*.45+.4}" fill="#fbe7b4"/>`);
el('waves').innerHTML = repeat(12,i=>`<path transform="translate(${i%2*13-160} ${36+i*8})" d="M0 0 ${'q9 -7 18 0 t18 0 '.repeat(9)}v100H0Z" fill="#08232e" stroke="#78c9ba" opacity=".8"/>`);
el('rings').innerHTML = repeat(3,i=>{
  const r = 238-i*49;
  return `<g class="ring">${circle(r,'none',i===1?'#193841':'#0b252f',45)}
    ${circle(r+21,'none','url(#gold)',2)}
    ${repeat(64,j=>`<path transform="rotate(${j*360/64})" d="M0 -${r+18}v${j%4?4:9}" stroke="#cda573"/>`)}
    ${repeat(8,j=>`<g transform="rotate(${j*45}) translate(0 -${r-3})">
    ${j ? circle(4,'#05151c','#997448',2) : '<path class="marker" d="M0 -16L11 0L0 16L-11 0Z" stroke="#ffedb9" stroke-width="2"/>'}
    </g>`)}</g>`;
});
const rings = [...document.querySelectorAll('.ring')];
el('controls').innerHTML = names.map(name=>`<div class="row"><span>${name}</span><b></b>
  <button aria-label="${name} à gauche">↶</button><button aria-label="${name} à droite">↷</button></div>`).join('');
const buttons = [...el('controls').querySelectorAll('button')];
buttons.forEach((button,j)=>button.onclick=()=>move(Math.floor(j/2),j%2?1:-1));
const mod = n => (n%8+8)%8;
const solved = p => p.every(n=>mod(n)===0);
function change(p,i,d) {
  return p.map((n,j)=>n+stages[stage][3][i][j]*d);
}
function draw() {
  rings.forEach((ring,i)=>{
    const step = mod(pos[i]);
    ring.style.transform = 'rotate('+pos[i]*45+'deg)';
    const marker = ring.querySelector('.marker');
    marker.classList.toggle('aligned',!step);
    marker.setAttribute('fill',step?'#e68439':'#80ffe4');
    document.querySelectorAll('.row b')[i].textContent = step ? '+'+step+'/8' : '✓';
  });
}
function save() {
  try { localStorage.setItem(key,stage); } catch {}
}
function move(i,d) {
  pos = change(pos,i,d);
  draw();
  el('advice').textContent = '';
  chime([220,330,440][i]+mod(pos[i])*10);
  if (!solved(pos)) return;
  [330,440,554,660].forEach((f,j)=>chime(f,j*.18));
  stage++;
  save();
  el('play').hidden = true;
  el('next').hidden = false;
  el('next').textContent = stage===3 ? 'Ouvrir le journal de bord' : 'Capter le signal suivant';
  el('chapter').textContent = '✦ Signal reçu';
  el('story').textContent = ['Une voix d’enfant compte les secondes. Vous reconnaissez la vôtre.','Une date apparaît sur la vitre. Demain, à minuit.','La Vigie accoste. Sur le quai, un enfant vous tend un carnet.'][stage-1];
  el('next').focus({preventScroll:true});
}
function start() {
  hints = 0;
  finished = stage===3;
  const [chapter,story,startPos] = stages[stage];
  pos = [...startPos];
  el('progress').innerHTML = repeat(3,i=>'<span class="'+(i<=stage?'lit':'')+'"></span>');
  el('chapter').textContent = chapter;
  el('story').textContent = story;
  el('play').hidden = finished;
  el('next').hidden = !finished;
  el('next').textContent = 'Reprendre la veille';
  el('advice').textContent = '';
  draw();
}
el('next').onclick = () => {
  if (finished) {
    stage = 0;
    save();
  }
  start();
};
el('reset').onclick = start;
// Les trois commandes commutent. Un tour de chaque roue couvre toutes les possibilités.
function hint() {
  let best, cost = Infinity;
  for(let a=-4;a<4;a++) for(let b=-4;b<4;b++) for(let c=-4;c<4;c++){
    const turns = [a,b,c];
    const length = Math.abs(a)+Math.abs(b)+Math.abs(c);
    if(length < cost && solved(turns.reduce((p,d,i)=>change(p,i,d),pos))){
      best = turns;
      cost = length;
    }
  }
  const i = best.findIndex(Boolean);
  return names[i]+' · '+Math.abs(best[i])+(Math.abs(best[i])===1?' cran':' crans')+' vers la '+(best[i]<0?'gauche':'droite')+'.';
}
el('hint').onclick = () => {
  el('advice').textContent = hints++ ? hint() : [
    'À +7, un cran à droite suffit. Redemandez un indice pour un geste précis.',
    'Réglez la Houle en premier, puis la Lune et enfin le Temps. Un autre indice vous donnera le geste.',
    'Un cran de Lune à droite déplace son losange de deux crans et le Temps d’un cran à gauche. Redemandez un indice pour le prochain geste.'
  ][stage];
};
start();
