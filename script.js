const DATA_POOL = [
  {name:"JavaScript", category:"language"},
  {name:"Python", category:"language"},
  {name:"Java", category:"language"},
  {name:"C#", category:"language"},
  {name:"C++", category:"language"},
  {name:"C", category:"language"},
  {name:"Go", category:"language"},
  {name:"Rust", category:"language"},
  {name:"Kotlin", category:"language"},
  {name:"TypeScript", category:"language"},
  {name:"Ruby", category:"language"},
  {name:"PHP", category:"language"},
  {name:"Swift", category:"language"},
  {name:"React", category:"framework"},
  {name:"Angular", category:"framework"},
  {name:"Vue", category:"framework"},
  {name:"Svelte", category:"framework"},
  {name:"Django", category:"framework"},
  {name:"Flask", category:"framework"},
  {name:"Spring", category:"framework"},
  {name:"Laravel", category:"framework"},
  {name:"Express", category:"framework"},
  {name:"FastAPI", category:"framework"},
  {name:".NET", category:"framework"},
  {name:"Bootstrap", category:"framework"},
  {name:"jQuery", category:"framework"},
  {name:"MySQL", category:"relational"},
  {name:"PostgreSQL", category:"relational"},
  {name:"SQLite", category:"relational"},
  {name:"Oracle DB", category:"relational"},
  {name:"MariaDB", category:"relational"},
  {name:"SQL Server", category:"relational"},
  {name:"Firebird", category:"relational"},
  {name:"IBM DB2", category:"relational"},
  {name:"MongoDB", category:"nosql"},
  {name:"Redis", category:"nosql"},
  {name:"Cassandra", category:"nosql"},
  {name:"Neo4j", category:"nosql"},
  {name:"DynamoDB", category:"nosql"},
  {name:"CouchDB", category:"nosql"},
  {name:"Firebase Realtime DB", category:"nosql"},
  {name:"Elasticsearch", category:"nosql"},
  {name:"Amazon Neptune", category:"nosql"}
];

const LEVEL_SIZE = { easy: 8, medium: 15, hard: 25 };

let items = [];
let score = 100;
let placedCount = 0;
let totalCount = 0;

const itemsArea = document.getElementById('itemsArea');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const levelSelect = document.getElementById('level');
const scoreEl = document.getElementById('score');
const placedEl = document.getElementById('placed');
const totalEl = document.getElementById('total');
const dropzones = document.querySelectorAll('.dropzone');

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSuccess(){
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(900, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(1300, audioCtx.currentTime + 0.12);
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + 0.16);
}
function playError(){
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(220, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.12);
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + 0.18);
}
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}
function setScore(n){ score = n; scoreEl.textContent = score; }
function updatePlaced(){ placedEl.textContent = placedCount; }

function renderItems(levelKey){
  itemsArea.innerHTML = '';
  const qtd = LEVEL_SIZE[levelKey] || 8;
  const sample = shuffle([...DATA_POOL]).slice(0, qtd);
  items = sample.map((it, i)=>({...it, id:`itm-${i}-${Date.now()}`}));
  totalCount = items.length;
  totalEl.textContent = totalCount;
  placedCount = 0;
  updatePlaced();

  items.forEach(it=>{
    const div = document.createElement('div');
    div.className = 'item';
    div.textContent = it.name;
    div.draggable = true;
    div.id = it.id;
    div.dataset.category = it.category;
    div.addEventListener('dragstart', onDragStart);
    itemsArea.appendChild(div);
  });
}
let draggedId = null;
function onDragStart(e){
  draggedId = e.target.id;
  e.dataTransfer.setData('text/plain', draggedId);
  e.dataTransfer.effectAllowed = 'move';
}

dropzones.forEach(zone=>{
  zone.addEventListener('dragover', e=>{
    e.preventDefault();
    zone.classList.add('active');
  });
  zone.addEventListener('dragleave', ()=>zone.classList.remove('active'));
  zone.addEventListener('drop', e=>{
    e.preventDefault();
    zone.classList.remove('active');
    const id = e.dataTransfer.getData('text/plain');
    handleDrop(id, zone);
  });
});

function handleDrop(itemId, zone){
  const itemEl = document.getElementById(itemId);
  if(!itemEl || itemEl.classList.contains('placed')) return;
  const expected = itemEl.dataset.category;
  const actual = zone.dataset.category;

  if(expected === actual){
    zone.querySelector('.zone-items').appendChild(itemEl);
    itemEl.classList.add('placed');
    itemEl.draggable = false;
    playSuccess();
    brieflyClass(zone,'correct',800);
    placedCount++; updatePlaced();
    if(placedCount>=totalCount) gameOverWin();
  }else{
    setScore(Math.max(0, score - 20));
    playError();
    brieflyClass(zone,'wrong',900);
    itemEl.animate([
      {transform:'translateX(0)'},
      {transform:'translateX(-10px)'},
      {transform:'translateX(10px)'},
      {transform:'translateX(0)'}
    ], {duration:260, easing:'ease-in-out'});
    if(score === 0){
      gameOverLoss();
    }
  }
}

function brieflyClass(el, cls, ms){
  el.classList.add(cls);
  setTimeout(()=>el.classList.remove(cls), ms);
}

/* Controles */
startBtn.addEventListener('click', ()=>{
  const level = levelSelect.value;
  setScore(100);
  document.querySelectorAll('.zone-items').forEach(z=>z.innerHTML='');
  renderItems(level);
});
resetBtn.addEventListener('click', ()=>{
  const level = levelSelect.value;
  setScore(100);
  document.querySelectorAll('.zone-items').forEach(z=>z.innerHTML='');
  renderItems(level);
});

function disableAllItems(){
  document.querySelectorAll('.item').forEach(it=>{
    it.draggable = false;
    it.classList.add('disabled');
  });
}
function enableAllItems(){
  document.querySelectorAll('.item:not(.placed)').forEach(it=>{
    it.draggable = true;
    it.classList.remove('disabled');
  });
}
function gameOverWin(){
  setTimeout(()=>{
    disableAllItems();
    Swal.fire({
      title:'Parabéns!',
      html:`Você completou o desafio com <strong>${score}</strong> pontos!`,
      icon:'success',
      confirmButtonText:'Jogar novamente'
    }).then(()=>{
      const lvl = levelSelect.value;
      setScore(100);
      document.querySelectorAll('.zone-items').forEach(z=>z.innerHTML='');
      renderItems(lvl);
      enableAllItems();
    });
  },200);
}
function gameOverLoss(){
  setTimeout(()=>{
    disableAllItems();
    Swal.fire({
      title:'Game Over',
      html:`Seus pontos chegaram a <strong>0</strong>. Deseja jogar novamente?`,
      icon:'error',
      confirmButtonText:'Reiniciar',
      denyButtonText: 'Cancelar',
      showDenyButton: true
    }).then((res)=>{
      if(res.isConfirmed){
        const lvl = levelSelect.value;
        setScore(100);
        document.querySelectorAll('.zone-items').forEach(z=>z.innerHTML='');
        renderItems(lvl);
        enableAllItems();
      } else {
        scoreEl.textContent = score;
      }
    });
  },150);
}
(function init(){
  renderItems('easy');
  setScore(100);
})();