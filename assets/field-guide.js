// Walk through one valid scheduling order for the example array.
(() => {
  const board = document.querySelector('.array-board');
  if (!board) return;
  const tasks = [...board.querySelectorAll('.array-tasks li')];
  const button = board.querySelector('.array-controls button');
  const note = board.querySelector('.array-controls p');
  const frames = [
    {states: ['running', 'running', 'waiting'], action: 'Finish one task', note: note.textContent},
    {states: ['finished', 'running', 'running'], action: 'Finish the array', note: 'Task 0 finished. Task 2 now uses the free slot alongside task 1.'},
    {states: ['finished', 'finished', 'finished'], action: 'Replay example', note: 'All three finished. Each config has its own log and checkpoint folder.'}
  ];
  let frame = 0;
  button.hidden = false;
  button.addEventListener('click', () => {
    frame = (frame + 1) % frames.length;
    const next = frames[frame];
    tasks.forEach((task, index) => {
      const state = next.states[index];
      task.dataset.state = state;
      task.querySelector('.array-status').textContent = state[0].toUpperCase() + state.slice(1);
    });
    button.firstChild.textContent = next.action + ' ';
    note.textContent = next.note;
  });
})();
