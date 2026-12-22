const steps = [...document.querySelectorAll('[data-step]')];
if (steps.length) {
  const select = document.querySelector('#step-select');
  const previous = document.querySelector('#previous');
  const next = document.querySelector('#next');
  const complete = document.querySelector('#complete');
  const progress = document.querySelector('#progress');
  const position = document.querySelector('#position');
  const key = 'guide-progress:' + document.body.dataset.guide;
  let current = 0;
  let completed = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (Number.isInteger(saved.current) && saved.current >= 0 && saved.current < steps.length) current = saved.current;
    if (Number.isInteger(saved.completed) && saved.completed >= 0 && saved.completed <= steps.length) completed = saved.completed;
  } catch { /* The reader remains usable without browser storage. */ }

  function render(scroll = false) {
    steps.forEach((step, index) => { step.hidden = index !== current; });
    select.value = String(current);
    previous.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    complete.disabled = current !== completed || completed === steps.length;
    complete.textContent = current < completed ? '已確認' : current > completed ? '依序完成前面步驟' : '確認完成，下一步';
    progress.value = completed;
    position.textContent = `第 ${current + 1} / ${steps.length} 步 · 已確認 ${completed}`;
    try { localStorage.setItem(key, JSON.stringify({current,completed})); } catch {}
    if (scroll) window.scrollTo({top:0,behavior:'instant'});
  }
  select.addEventListener('change', () => { current = Number(select.value); render(true); });
  previous.addEventListener('click', () => { if (current > 0) { current--; render(true); } });
  next.addEventListener('click', () => { if (current < steps.length-1) { current++; render(true); } });
  complete.addEventListener('click', () => {
    if (current !== completed || completed >= steps.length) return;
    if (steps[current].dataset.uncertain === 'true' && !window.confirm('此步驟尚待核對，確認實際遊戲情況後再繼續。')) return;
    completed++;
    current = Math.min(completed,steps.length-1);
    render(true);
  });
  document.querySelector('#resume').addEventListener('click', () => { current = Math.min(completed,steps.length-1); render(true); });
  document.querySelector('#reset').addEventListener('click', () => {
    if (!window.confirm('要重設這個關卡的本機閱讀進度嗎？')) return;
    current = 0; completed = 0; render(true);
  });
  const lightbox = document.querySelector('#lightbox');
  const large = document.querySelector('#large-image');
  document.querySelectorAll('.guide-image').forEach(button => {
    button.addEventListener('click', () => {
      const source = button.querySelector('img');
      large.src = source.src; large.alt = source.alt;
      lightbox.showModal();
    });
  });
  lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
  render();
}
