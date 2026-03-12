window.addEventListener('DOMContentLoaded', () => {
  const game = new MinesweeperGame();
  game.newGame('easy');

  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      game.newGame(btn.dataset.diff);
    });
  });

  document.getElementById('reset-btn').addEventListener('click', () => game.newGame());
  // prevent context menu on board
  document.getElementById('board').addEventListener('contextmenu', e => e.preventDefault());
});