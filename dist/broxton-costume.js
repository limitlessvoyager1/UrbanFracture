/* Broxton's appearance is selected before a run and uses the native frame clock. */
(function (root) {
  'use strict';
  const art = root.BroxtonCostumeArt;
  const images = new Map();
  const alternate = 'burgundy-hood';
  const key = 'urban-fracture-broxton-costume';
  let selected = 'default';
  let available = false;
  try {
    if (localStorage.getItem(key) === alternate) selected = alternate;
  } catch {}
  const ready = Promise.all(Object.entries(art).map(([path, entry]) => new Promise(resolve => {
    const image = new Image();
    image.onload = () => { images.set(path, image); resolve(true); };
    image.onerror = () => resolve(false);
    image.src = entry.path;
  }))).then(results => {
    available = results.every(Boolean);
    return available;
  });

  function hooded(actor) {
    return actor.type === 'broxton' && available && (actor.broxtonCostume ?? selected) === alternate;
  }

  function paint(ctx, path, pose, x, y, sx = 1, sy = sx) {
    const image = images.get(path);
    const stamp = art[path]?.frames[pose];
    if (!image || !stamp) return false;
    const [source, [ox, oy, width, height]] = stamp;
    ctx.drawImage(image, ...source, x + ox * sx, y + oy * sy, width * sx, height * sy);
    return true;
  }

  function mount(game, renderPreview) {
    const panel = document.getElementById('broxtonCostumeChoice');
    if (!panel) return;
    const select = panel.querySelector('select');
    const actor = root.NeonCombat.actor('broxton', 0, 0);

    function sync() {
      panel.hidden = game.selectedHero !== 'broxton' || game.playing;
      select.disabled = !available;
      select.value = available ? selected : 'default';
    }

    function choose(value) {
      if (!available || panel.hidden) return;
      selected = value === alternate ? alternate : 'default';
      try { localStorage.setItem(key, selected); } catch {}
      sync();
      preview();
    }

    function preview() {
      const canvas = document.getElementById('heroPreview-broxton');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      actor.broxtonCostume = selected;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height - 5);
      ctx.scale(.62, .62);
      renderPreview(ctx, actor, 0);
      ctx.restore();
    }

    select.addEventListener('change', () => choose(select.value));
    mount.sync = sync;
    mount.toggle = () => choose(selected === alternate ? 'default' : alternate);
    root.PolishedSprites.ready.then(() => { sync(); preview(); });
    sync();
  }

  function correctSources(transform) { for (const [path,image] of images) { const corrected=transform(image,art[path].path); if (corrected!==image) images.set(path,corrected); } }
  root.BroxtonCostume = {ready, hooded, paint, mount, correctSources};
})(globalThis);
