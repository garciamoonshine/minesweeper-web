// Minesweeper - Enhanced Phase 2
let ROWS=16, COLS=16, MINES=40;
let board=[], revealed=[], flagged=[], replayLog=[];
let isFirstClick=true, isGameOver=false;
let timerInterval, elapsedTime=0;
let isReplaying=false;

function initBoard(safeR, safeC) {
  board = Array.from({length:ROWS},()=>Array(COLS).fill(0));
  revealed = Array.from({length:ROWS},()=>Array(COLS).fill(false));
  flagged = Array.from({length:ROWS},()=>Array(COLS).fill(false));
  replayLog = [];
  // Place mines avoiding safe zone (3x3 around first click)
  let placed = 0;
  const safeZone = new Set();
  for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
    const nr=safeR+dr, nc=safeC+dc;
    if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS) safeZone.add(nr+','+nc);
  }
  while (placed < MINES) {
    const r=Math.floor(Math.random()*ROWS), c=Math.floor(Math.random()*COLS);
    if (board[r][c]===9 || safeZone.has(r+','+c)) continue;
    board[r][c] = 9; placed++;
  }
  // Calculate numbers
  for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
    if (board[r][c]===9) continue;
    let count=0;
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
      const nr=r+dr,nc=c+dc;
      if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&board[nr][nc]===9) count++;
    }
    board[r][c]=count;
  }
}

function startTimer() {
  clearInterval(timerInterval);
  elapsedTime = 0;
  timerInterval = setInterval(()=>{ elapsedTime++; document.getElementById('timer').textContent=elapsedTime; },1000);
}

function reveal(r, c) {
  if (isGameOver||isReplaying) return;
  if (revealed[r][c]||flagged[r][c]) return;
  if (isFirstClick) {
    isFirstClick = false;
    initBoard(r, c);
    startTimer();
  }
  replayLog.push({action:'reveal', r, c, t:elapsedTime});
  doReveal(r, c);
  renderBoard();
  checkWin();
}

function doReveal(r, c) {
  if (r<0||r>=ROWS||c<0||c>=COLS||revealed[r][c]||flagged[r][c]) return;
  revealed[r][c] = true;
  if (board[r][c] === 9) { gameOver(false); return; }
  if (board[r][c] === 0) {
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) doReveal(r+dr,c+dc);
  }
}

function toggleFlag(r, c, e) {
  e.preventDefault();
  if (isGameOver||revealed[r][c]||isReplaying) return;
  flagged[r][c] = !flagged[r][c];
  replayLog.push({action:'flag', r, c, state:flagged[r][c], t:elapsedTime});
  updateMineCounter();
  renderBoard();
}

function chordReveal(r, c) {
  if (!revealed[r][c] || board[r][c]===0) return;
  let flagCount=0;
  for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
    const nr=r+dr,nc=c+dc;
    if (nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&flagged[nr][nc]) flagCount++;
  }
  if (flagCount===board[r][c]) {
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) doReveal(r+dr,c+dc);
    renderBoard(); checkWin();
  }
}

function updateMineCounter() {
  const totalFlags = flagged.flat().filter(Boolean).length;
  document.getElementById('mines-left').textContent = MINES - totalFlags;
}

const NUM_COLORS = ['','#0000ff','#007b00','#ff0000','#00007b','#7b0000','#007b7b','#000000','#7b7b7b'];

function renderBoard() {
  const grid = document.getElementById('board-grid');
  grid.innerHTML = '';
  grid.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
  for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const R=r,C=c;
    cell.addEventListener('click', ()=>reveal(R,C));
    cell.addEventListener('contextmenu', e=>toggleFlag(R,C,e));
    cell.addEventListener('dblclick', ()=>chordReveal(R,C));
    if (revealed[r][c]) {
      cell.classList.add('revealed');
      if (board[r][c]===9) { cell.textContent='💣'; cell.style.background='#ff4444'; }
      else if (board[r][c]>0) { cell.textContent=board[r][c]; cell.style.color=NUM_COLORS[board[r][c]]; }
    } else if (flagged[r][c]) {
      cell.classList.add('flagged');
      cell.textContent='🚩';
    }
    grid.appendChild(cell);
  }
}

function checkWin() {
  const unrevealed = board.flat().filter((_,i)=>!revealed.flat()[i]).length;
  if (unrevealed === MINES) gameOver(true);
}

function gameOver(won) {
  isGameOver = true;
  clearInterval(timerInterval);
  if (!won) {
    for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++)
      if (board[r][c]===9) revealed[r][c]=true;
    renderBoard();
  }
  const msg = won ? `🎉 You Won in ${elapsedTime}s!` : '💥 BOOM! Game Over';
  document.getElementById('status-msg').textContent = msg;
  document.getElementById('replay-btn').disabled = false;
  if (won) {
    const bestKey = `msw_best_${ROWS}x${COLS}_${MINES}`;
    const prev = parseInt(localStorage.getItem(bestKey)) || Infinity;
    if (elapsedTime < prev) { localStorage.setItem(bestKey, elapsedTime); }
    document.getElementById('best-time').textContent = Math.min(elapsedTime, prev) + 's';
  }
}

function newGame() {
  isFirstClick = true; isGameOver = false; isReplaying = false;
  clearInterval(timerInterval);
  document.getElementById('timer').textContent = '0';
  document.getElementById('status-msg').textContent = '';
  document.getElementById('replay-btn').disabled = true;
  board = Array.from({length:ROWS},()=>Array(COLS).fill(0));
  revealed = Array.from({length:ROWS},()=>Array(COLS).fill(false));
  flagged = Array.from({length:ROWS},()=>Array(COLS).fill(false));
  replayLog = [];
  updateMineCounter();
  renderBoard();
}

async function replayGame() {
  if (!replayLog.length) return;
  isReplaying = true;
  const log = [...replayLog];
  newGame();
  isFirstClick = false;
  initBoard(log[0]?.r??0, log[0]?.c??0);
  await new Promise(r=>setTimeout(r,300));
  for (const step of log) {
    await new Promise(r=>setTimeout(r,400));
    if (step.action==='reveal') doReveal(step.r, step.c);
    else if (step.action==='flag') { flagged[step.r][step.c]=step.state; updateMineCounter(); }
    renderBoard();
  }
  isReplaying = false;
}

// Settings
document.getElementById('apply-settings').addEventListener('click', () => {
  const preset = document.getElementById('difficulty').value;
  if (preset==='easy')   { ROWS=9;  COLS=9;  MINES=10; }
  else if (preset==='medium') { ROWS=16; COLS=16; MINES=40; }
  else if (preset==='hard')   { ROWS=16; COLS=30; MINES=99; }
  else { // custom
    ROWS = Math.min(30, Math.max(5, parseInt(document.getElementById('custom-rows').value)||16));
    COLS = Math.min(50, Math.max(5, parseInt(document.getElementById('custom-cols').value)||16));
    MINES= Math.min(ROWS*COLS-9, Math.max(1, parseInt(document.getElementById('custom-mines').value)||40));
  }
  newGame();
});
document.getElementById('new-btn').addEventListener('click', newGame);
document.getElementById('replay-btn').addEventListener('click', replayGame);

newGame();
