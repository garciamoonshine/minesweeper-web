class MineBoard {
  constructor(rows, cols, mines) {
    this.rows = rows; this.cols = cols; this.totalMines = mines;
    this.cells = [];
    this.init();
  }

  init() {
    this.cells = Array.from({length: this.rows}, (_, r) =>
      Array.from({length: this.cols}, (_, c) => ({
        r, c, mine: false, revealed: false, flagged: false, count: 0
      }))
    );
  }

  placeMines(safeR, safeC) {
    const safe = new Set();
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) safe.add(`${safeR+dr},${safeC+dc}`);
    const positions = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) if (!safe.has(`${r},${c}`)) positions.push([r,c]);
    for (let i = positions.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [positions[i],positions[j]]=[positions[j],positions[i]]; }
    positions.slice(0, this.totalMines).forEach(([r,c]) => { this.cells[r][c].mine = true; });
    // calculate counts
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      if (!this.cells[r][c].mine) this.cells[r][c].count = this.neighbors(r,c).filter(n=>n.mine).length;
    }
  }

  neighbors(r, c) {
    const ns = [];
    for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
      if (!dr&&!dc) continue;
      const nr=r+dr, nc=c+dc;
      if (nr>=0&&nr<this.rows&&nc>=0&&nc<this.cols) ns.push(this.cells[nr][nc]);
    }
    return ns;
  }

  reveal(r, c) {
    const cell = this.cells[r][c];
    if (cell.revealed || cell.flagged) return [];
    const revealed = [];
    const queue = [cell];
    while (queue.length) {
      const cur = queue.shift();
      if (cur.revealed || cur.flagged) continue;
      cur.revealed = true;
      revealed.push(cur);
      if (!cur.mine && cur.count === 0) {
        this.neighbors(cur.r, cur.c).forEach(n => { if (!n.revealed && !n.flagged && !n.mine) queue.push(n); });
      }
    }
    return revealed;
  }

  chord(r, c) {
    const cell = this.cells[r][c];
    if (!cell.revealed || !cell.count) return [];
    const ns = this.neighbors(r,c);
    if (ns.filter(n=>n.flagged).length !== cell.count) return [];
    const results = [];
    ns.filter(n=>!n.revealed&&!n.flagged).forEach(n => results.push(...this.reveal(n.r,n.c)));
    return results;
  }

  get minesLeft() {
    return this.totalMines - this.cells.flat().filter(c=>c.flagged).length;
  }

  get allSafe() {
    return this.cells.flat().filter(c=>!c.mine).every(c=>c.revealed);
  }
}