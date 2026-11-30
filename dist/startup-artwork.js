(function (root) {
  'use strict';

  const failures = new Set();
  const NativeImage = root.Image;
  const source = root.HTMLImageElement && Object.getOwnPropertyDescriptor(root.HTMLImageElement.prototype, 'src');
  if (!source || !root.location || !/^https?:$/.test(root.location.protocol)) {
    root.UFStartupArtwork = {createImage: () => new root.Image(), failures};
    return;
  }

  const queue = [];
  const concurrentLimit = 16;
  const retryDelays = [350, 800, 1800, 3500];
  let active = 0;
  let sequence = 0;

  function pump() {
    while (active < concurrentLimit && queue.length) {
      const job = queue.shift();
      if (!job.current()) continue;
      active += 1;
      job.start();
    }
  }

  function createImage(...dimensions) {
    const image = new NativeImage(...dimensions);
    let current = null;

    function finish(job) {
      if (job?.active) {
        job.active = false;
        active -= 1;
      }
    }

    image.addEventListener('load', () => {
      if (current?.active) failures.delete(current.url.pathname);
      finish(current);
      pump();
    }, true);

    image.addEventListener('error', event => {
      const job = current;
      if (!job?.active) return;
      finish(job);
      if (job.attempt < retryDelays.length) {
        event.stopImmediatePropagation();
        const delay = retryDelays[job.attempt++] + job.serial % 161;
        root.setTimeout(() => {
          if (current !== job) return;
          queue.push(job);
          pump();
        }, delay);
      } else {
        failures.add(job.url.pathname);
      }
      pump();
    }, true);

    Object.defineProperty(image, 'src', {
      configurable: true,
      get: () => current?.url.href || source.get.call(image),
      set(value) {
        let url;
        try {
          url = new URL(value, root.location.href);
        } catch {
          // Preserve the native setter's behavior for unrecognized inputs.
        }
        const hadActiveRequest = current?.active;
        finish(current);
        current = null;
        if (url?.origin !== root.location.origin || !/\.(?:png|webp|avif|jpe?g|gif|svg)$/i.test(url.pathname)) {
          source.set.call(image, value);
          pump();
          return;
        }
        const job = {
          url, serial: sequence++, attempt: 0, active: false,
          current: () => current === job,
          start() {
            job.active = true;
            const request = new URL(url);
            if (job.attempt) request.searchParams.set('_ufArtRetry', job.serial + '-' + job.attempt + '-' + Date.now().toString(36));
            source.set.call(image, request.href);
          }
        };
        current = job;
        if (hadActiveRequest || (source.get.call(image) && !image.complete)) {
          // A replacement must cancel the old browser request immediately.
          active += 1;
          job.start();
        } else {
          queue.push(job);
        }
        pump();
      }
    });
    return image;
  }

  function StartupImage(...dimensions) { return createImage(...dimensions); }
  StartupImage.prototype = NativeImage.prototype;
  root.Image = StartupImage;
  root.UFStartupArtwork = {createImage, failures};
})(globalThis);
