// Native radio controls and CSS handle the map, even when JavaScript is off.
// Move a file along its selected route once, in response to a user action.
(() => {
  const atlas = document.querySelector('.storage-atlas');
  if (!atlas) return;
  const parcel = atlas.querySelector('.storage-parcel');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let animation = 0;

  function stop() {
    cancelAnimationFrame(animation);
    parcel.setAttribute('visibility', 'hidden');
  }

  atlas.addEventListener('change', (event) => {
    stop();
    if (reducedMotion.matches) return;
    const track = atlas.querySelector('[data-track="' + event.target.value + '"]');
    if (!track) return;
    const distance = track.getTotalLength();
    const start = performance.now();
    function move(now) {
      const progress = Math.min(1, (now - start) / 530);
      const point = track.getPointAtLength(distance * progress);
      parcel.setAttribute('cx', point.x);
      parcel.setAttribute('cy', point.y);
      parcel.setAttribute('visibility', progress === 1 ? 'hidden' : 'visible');
      if (progress < 1) animation = requestAnimationFrame(move);
    }
    animation = requestAnimationFrame(move);
  });
  reducedMotion.addEventListener('change', stop);
})();
