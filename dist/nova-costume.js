(function (root) {
  'use strict';

  const cache = new Map();
  const atlas = new Image();
  let available = false;
  let selectedPlayer = () => false;
  const ready = new Promise(resolve => {
    atlas.onload = () => {
      available = !!root.NovaTracksuitFrames;
      resolve(available);
    };
    atlas.onerror = () => resolve(false);
    atlas.src = 'assets/sprites/nova-tracksuit.webp';
  });

  function frame(actor, original, key, index) {
    if (!available || actor.type !== 'nova' ||
        !(actor.novaCostume === 'tracksuit' || selectedPlayer(actor))) return original;

    const id = key + '-' + index;
    const rectangle = root.NovaTracksuitFrames[id];
    if (!rectangle) return original;

    const cached = cache.get(id);
    if (cached) {
      cache.delete(id);
      cache.set(id, cached);
      return cached;
    }

    const [x, y, width, height, left, top, drawWidth, drawHeight] = rectangle;
    const variant = document.createElement('canvas');
    variant.width = original.width;
    variant.height = original.height;
    variant.getContext('2d').drawImage(atlas, x, y, width, height, left, top, drawWidth, drawHeight);
    cache.set(id, variant);
    if (cache.size > 24) cache.delete(cache.keys().next().value);
    return variant;
  }

  root.NovaCostume = {
    ready,
    get available() { return available; },
    selectPlayer(predicate) { selectedPlayer = predicate; },
    frame
  };
})(globalThis);
