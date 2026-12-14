// Fir page controls for the run loop, GPU request and copyable skill prompts.
// The content is in the HTML, so it reads with scripts off; this only wires it up.
(function () {
  'use strict';
  const { copyText } = window.FlareGuide;
  const DONE_MS = 1400;
  const query = new URLSearchParams(location.search);

  const stages = Array.from(document.querySelectorAll('.ring .stage'));
  const panels = Array.from(document.querySelectorAll('#detail .stg'));
  function show(i) {
    stages.forEach((g) => {
      const on = g.dataset.i === i;
      g.classList.toggle('on', on); g.setAttribute('aria-pressed', String(on));
    });
    panels.forEach((p) => p.classList.toggle('on', p.dataset.i === i));
  }
  stages.forEach((g) => {
    const go = () => show(g.dataset.i);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  const requestedStage = stages.find((stage) => stage.dataset.i === query.get('stage'));
  show(requestedStage ? requestedStage.dataset.i : '0');
  if (requestedStage && location.hash === '#loop') {
    const stagesDisclosure = requestedStage.closest('details');
    if (stagesDisclosure) stagesDisclosure.open = true;
  }

  const picker = document.querySelector('.gpu-picker');
  if (picker) {
    const inputs = [...picker.querySelectorAll('input[name="gpu-memory"]')];
    const units = [...picker.querySelectorAll('.gpu-units i')];
    const summary = picker.querySelector('.gpu-summary');
    const sizeReadout = picker.querySelector('.resource-size');
    const kindReadout = picker.querySelector('.resource-kind');
    const model = picker.querySelector('.resource-model img');
    const directive = picker.querySelector('.gpu-directive');
    const requested = inputs.find((input) => input.value === query.get('gpu'));
    if (requested) requested.checked = true;
    function renderRequest() {
      const selected = inputs.find((input) => input.checked);
      const size = Number(selected.value);
      const kind = size === 80 ? 'whole H100' : 'one MIG slice';
      if (model) {
        sizeReadout.textContent = selected.value;
        kindReadout.textContent = kind;
        const illustration = selected.dataset.art || 'assets/img/resource-gpu-' + size + '.webp';
        if (model.getAttribute('src') !== illustration) model.src = illustration;
      } else {
        summary.textContent = size + ' GB · ' + kind;
      }
      directive.textContent = '#SBATCH --gpus-per-node=' + selected.dataset.resource + ':1';
      units.forEach((unit, index) => unit.classList.toggle('used', index < size / 10));
    }
    picker.querySelector('fieldset').hidden = false;
    picker.addEventListener('change', renderRequest);
    window.addEventListener('pageshow', renderRequest);
    renderRequest();
  }

  document.querySelectorAll('.sk[data-say]').forEach((b) => {
    b.addEventListener('click', () => copyText(b.dataset.say).then((ok) => {
      if (!ok) return;
      b.classList.add('done');
      setTimeout(() => b.classList.remove('done'), DONE_MS);
    }));
  });
})();
