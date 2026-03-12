class MinesweeperGame {
  constructor() {
    this.diff = 'easy';
    this.board = null;
    this.started = false;
    this.over = false;
    this.timerVal = 0;
    this.timerInterval = null;
    this.boardEl = document.getElementById('board');
    this.best = JSON.parse(localStorage.getItem('minesweeper-best') || '{}');
  }

  newGame(diff = this.diff) {
    this.diff = diff;
    const cfg = DIFFICULTIES[diff];
    this.board = new MineBoard(cfg.rows, cfg.cols, cfg.mines);
    this.started = false;
    this.over = false;
    clearInterval(this.timerInterval);
    this.timerVal = 0;
    document.getElementById('timer').textContent = '0';
    document.getElementById('mines-count').textContent = cfg.mines;
    document.getElementById('reset-btn').textContent = '😀';
    document.getElementById('message').className = 'hidden';
    this.render();
  }

  firstClick(r, c) {
    this.board.placeMines(r, c);
    this.started = true;
    this.timerInterval = setInterval(() => {
      this.timerVal++;
      document.getElementById('timer').textContent = this.timerVal;
    }, 1000);
  }

  click(r, c) {
    if (this.over) return;
    const cell = this.board.cells[r][c];
    if (cell.flagged) return;
    if (!this.started) this.firstClick(r, c);
    if (cell.revealed) {
      const hit = this.board.chord(r, c);
      if (hit.some(c => c.mine)) { this.lose(r, c); return; }
      this.render();
      if (this.board.allSafe) this.win();
      return;
    }
    if (cell.mine) { this.lose(r, c); return; }
    this.board.reveal(r, c);
    this.render();
    if (this.board.allSafe) this.win();
  }

  flag(r, c) {
    if (this.over || !this.started) return;
    const cell = this.board.cells[r][c];
    if (cell.revealed) return;
    cell.flagged = !cell.flagged;
    document.getElementById('mines-count').textContent = this.board.minesLeft;
    this.render();
  }

  win() {
    this.over = true;
    clearInterval(this.timerInterval);
    document.getElementById('reset-btn').textContent = '😎';
    const prevBest = this.best[this.diff];
    let newRecord = '';
    if (!prevBest || this.timerVal < prevBest) {
      this.best[this.diff] = this.timerVal;
      localStorage.setItem('minesweeper-best', JSON.stringify(this.best));
      newRecord = ' 🏆 New Best!';
    }
    const msg = document.getElementById('message');
    msg.className = 'win';
    msg.textContent = `🎉 You Win! ${this.timerVal}s${newRecord} | Best: ${this.best[this.diff]}s`;
  }

  lose(r, c) {
    this.over = true;
    clearInterval(this.timerInterval);
    this.board.cells[r][c].hit = true;
    this.board.cells.flat().forEach(cell => { if (cell.mine) cell.revealed = true; });
    document.getElementById('reset-btn').textContent = '😵';
    const msg = document.getElementById('message');
    msg.className = 'lose';
    msg.textContent = '💥 BOOM! Game Over';
    this.render();
  }

  render() {
    const board = this.boardEl;
    board.style.gridTemplateColumns = `repeat(${this.board.cols}, 32px)`;
    board.innerHTML = '';
    this.board.cells.flat().forEach(cell => {
      const el = document.createElement('div');
      el.className = 'cell';
      if (cell.revealed) {
        el.classList.add('revealed');
        if (cell.mine) { el.textContent = '💣'; if (cell.hit) el.classList.add('mine-hit'); }
        else if (cell.count > 0) { el.textContent = cell.count; el.classList.add(`n${cell.count}`); }
      } else if (cell.flagged) { el.textContent = '🚩'; el.classList.add('flagged'); }
      el.addEventListener('click', () => this.click(cell.r, cell.c));
      el.addEventListener('contextmenu', e => { e.preventDefault(); this.flag(cell.r, cell.c); });
      let lp;
      el.addEventListener('touchstart', () => { lp = setTimeout(() => this.flag(cell.r, cell.c), 500); }, {passive:true});
      el.addEventListener('touchend', () => clearTimeout(lp), {passive:true});
      board.appendChild(el);
    });
  }
}