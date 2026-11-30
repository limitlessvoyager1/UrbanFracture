/* Source-registered neckline painting. All alpha and paired-contact geometry stay intact. */
(function (root) {
  'use strict';
  const entries = [
    {"id":"navy/chokeslam/0","source":"assets/broxton497/chokeslam-navy.avif","position":[358,224],"rect":[0,0,56,60]},
    {"id":"navy/chokeslam/1","source":"assets/broxton497/chokeslam-navy.avif","position":[1061,215],"rect":[56,0,90,82]},
    {"id":"navy/chokeslam/2","source":"assets/broxton497/chokeslam-navy.avif","position":[1878,200],"rect":[146,0,85,71]},
    {"id":"navy/chokeslam/3","source":"assets/broxton497/chokeslam-navy.avif","position":[2635,272],"rect":[231,0,77,74]},
    {"id":"navy/chokeslam/4","source":"assets/broxton497/chokeslam-navy.avif","position":[328,961],"rect":[308,0,98,88]},
    {"id":"navy/chokeslam/7","source":"assets/broxton497/chokeslam-navy.avif","position":[2627,966],"rect":[0,88,112,110]},
    {"id":"navy/chokeslam/8","source":"assets/broxton497/chokeslam-navy.avif","position":[364,1721],"rect":[112,88,99,108]},
    {"id":"navy/chokeslam/9","source":"assets/broxton497/chokeslam-navy.avif","position":[1122,1784],"rect":[211,88,90,108]},
    {"id":"navy/chokeslam/10","source":"assets/broxton497/chokeslam-navy.avif","position":[1904,1721],"rect":[301,88,103,93]},
    {"id":"navy/chokeslam/11","source":"assets/broxton497/chokeslam-navy.avif","position":[2632,1701],"rect":[0,198,109,97]},
    {"id":"burgundy/chokeslam/0","source":"assets/broxton497/chokeslam-burgundy.avif","position":[356,233],"rect":[109,198,94,52]},
    {"id":"burgundy/chokeslam/1","source":"assets/broxton497/chokeslam-burgundy.avif","position":[1063,236],"rect":[203,198,69,59]},
    {"id":"burgundy/chokeslam/2","source":"assets/broxton497/chokeslam-burgundy.avif","position":[1902,218],"rect":[272,198,62,64]},
    {"id":"burgundy/chokeslam/3","source":"assets/broxton497/chokeslam-burgundy.avif","position":[2643,293],"rect":[334,198,70,58]},
    {"id":"burgundy/chokeslam/4","source":"assets/broxton497/chokeslam-burgundy.avif","position":[351,995],"rect":[404,198,78,53]},
    {"id":"burgundy/chokeslam/7","source":"assets/broxton497/chokeslam-burgundy.avif","position":[2656,1019],"rect":[0,295,72,64]},
    {"id":"burgundy/chokeslam/8","source":"assets/broxton497/chokeslam-burgundy.avif","position":[373,1753],"rect":[72,295,78,77]},
    {"id":"burgundy/chokeslam/9","source":"assets/broxton497/chokeslam-burgundy.avif","position":[1121,1818],"rect":[150,295,81,72]},
    {"id":"burgundy/chokeslam/10","source":"assets/broxton497/chokeslam-burgundy.avif","position":[1909,1739],"rect":[231,295,102,77]},
    {"id":"burgundy/chokeslam/11","source":"assets/broxton497/chokeslam-burgundy.avif","position":[2636,1734],"rect":[333,295,87,70]},
    {"id":"navy/weapon/0","source":"assets/broxton359/poses-5.webp","position":[789,55],"rect":[420,295,41,35]},
    {"id":"navy/weapon/1","source":"assets/broxton359/poses-5.webp","position":[106,260],"rect":[461,295,46,37]},
    {"id":"navy/weapon/2","source":"assets/broxton359/poses-5.webp","position":[331,259],"rect":[0,372,47,36]},
    {"id":"navy/weapon/3","source":"assets/broxton359/poses-5.webp","position":[545,262],"rect":[47,372,50,32]},
    {"id":"navy/weapon/4","source":"assets/broxton359/poses-5.webp","position":[767,256],"rect":[97,372,49,38]},
    {"id":"navy/weapon/5","source":"assets/broxton359/poses-5.webp","position":[98,489],"rect":[146,372,48,30]},
    {"id":"navy/weapon/7","source":"assets/broxton359/poses-5.webp","position":[512,487],"rect":[194,372,49,30]},
    {"id":"burgundy/weapon/0","source":"assets/broxton-costumes/poses-5.webp","position":[651,36],"rect":[243,372,42,29]},
    {"id":"burgundy/weapon/1","source":"assets/broxton-costumes/poses-5.webp","position":[809,33],"rect":[285,372,32,28]},
    {"id":"burgundy/weapon/2","source":"assets/broxton-costumes/poses-5.webp","position":[991,31],"rect":[317,372,46,33]},
    {"id":"burgundy/weapon/3","source":"assets/broxton-costumes/poses-5.webp","position":[62,233],"rect":[363,372,42,25]},
    {"id":"burgundy/weapon/4","source":"assets/broxton-costumes/poses-5.webp","position":[248,221],"rect":[405,372,43,38]},
    {"id":"burgundy/weapon/5","source":"assets/broxton-costumes/poses-5.webp","position":[429,228],"rect":[448,372,42,30]},
    {"id":"burgundy/weapon/7","source":"assets/broxton-costumes/poses-5.webp","position":[803,227],"rect":[0,410,47,30]},
    {"id":"navy/weapon-motion/0","source":"assets/broxton359/poses-5.webp","position":[774,487],"rect":[47,410,51,31]},
    {"id":"navy/weapon-motion/1","source":"assets/broxton359/poses-5.webp","position":[108,707],"rect":[98,410,45,32]},
    {"id":"navy/weapon-motion/2","source":"assets/broxton359/poses-5.webp","position":[328,701],"rect":[143,410,52,37]},
    {"id":"navy/weapon-motion/3","source":"assets/broxton359/poses-5.webp","position":[551,711],"rect":[195,410,48,28]},
    {"id":"navy/weapon-motion/4","source":"assets/broxton359/poses-5.webp","position":[764,711],"rect":[243,410,51,31]},
    {"id":"navy/weapon-motion/5","source":"assets/broxton359/poses-5.webp","position":[88,930],"rect":[294,410,44,29]},
    {"id":"navy/weapon-motion/7","source":"assets/broxton359/poses-5.webp","position":[548,928],"rect":[338,410,44,34]},
    {"id":"burgundy/weapon-motion/0","source":"assets/broxton-costumes/poses-5.webp","position":[995,234],"rect":[382,410,39,25]},
    {"id":"burgundy/weapon-motion/1","source":"assets/broxton-costumes/poses-5.webp","position":[72,412],"rect":[421,410,41,39]},
    {"id":"burgundy/weapon-motion/2","source":"assets/broxton-costumes/poses-5.webp","position":[250,426],"rect":[0,449,52,26]},
    {"id":"burgundy/weapon-motion/3","source":"assets/broxton-costumes/poses-5.webp","position":[437,429],"rect":[52,449,43,23]},
    {"id":"burgundy/weapon-motion/4","source":"assets/broxton-costumes/poses-5.webp","position":[616,425],"rect":[95,449,44,30]},
    {"id":"burgundy/weapon-motion/5","source":"assets/broxton-costumes/poses-5.webp","position":[796,427],"rect":[139,449,43,27]},
    {"id":"burgundy/weapon-motion/7","source":"assets/broxton-costumes/poses-5.webp","position":[71,610],"rect":[182,449,41,38]},
    {"id":"navy/throw/0","source":"assets/broxton359/poses-4.webp","position":[778,489],"rect":[223,449,45,34]},
    {"id":"navy/throw/1","source":"assets/broxton359/poses-4.webp","position":[76,731],"rect":[268,449,49,29]},
    {"id":"navy/throw/2","source":"assets/broxton359/poses-4.webp","position":[311,736],"rect":[317,449,50,30]},
    {"id":"navy/throw/3","source":"assets/broxton359/poses-4.webp","position":[540,713],"rect":[367,449,48,30]},
    {"id":"navy/throw/4","source":"assets/broxton359/poses-4.webp","position":[770,729],"rect":[415,449,46,30]},
    {"id":"navy/throw/5","source":"assets/broxton359/poses-4.webp","position":[107,940],"rect":[461,449,50,39]},
    {"id":"navy/throw/6","source":"assets/broxton359/poses-4.webp","position":[327,925],"rect":[0,488,48,38]},
    {"id":"navy/throw/7","source":"assets/broxton359/poses-4.webp","position":[542,930],"rect":[48,488,46,31]},
    {"id":"burgundy/throw/0","source":"assets/broxton-costumes/poses-4.webp","position":[1001,229],"rect":[94,488,41,26]},
    {"id":"burgundy/throw/1","source":"assets/broxton-costumes/poses-4.webp","position":[27,419],"rect":[135,488,47,40]},
    {"id":"burgundy/throw/2","source":"assets/broxton-costumes/poses-4.webp","position":[220,434],"rect":[182,488,51,29]},
    {"id":"burgundy/throw/3","source":"assets/broxton-costumes/poses-4.webp","position":[452,420],"rect":[233,488,42,27]},
    {"id":"burgundy/throw/4","source":"assets/broxton-costumes/poses-4.webp","position":[634,407],"rect":[275,488,47,40]},
    {"id":"burgundy/throw/5","source":"assets/broxton-costumes/poses-4.webp","position":[828,418],"rect":[322,488,42,30]},
    {"id":"burgundy/throw/6","source":"assets/broxton-costumes/poses-4.webp","position":[1000,413],"rect":[364,488,46,33]},
    {"id":"burgundy/throw/7","source":"assets/broxton-costumes/poses-4.webp","position":[63,603],"rect":[410,488,40,28]},
    {"id":"navy/combat179/0","source":"assets/broxton359/poses-3.webp","position":[749,282],"rect":[450,488,48,26]},
    {"id":"navy/combat179/1","source":"assets/broxton359/poses-3.webp","position":[82,498],"rect":[0,528,46,29]},
    {"id":"navy/combat179/2","source":"assets/broxton359/poses-3.webp","position":[320,515],"rect":[46,528,42,34]},
    {"id":"navy/combat179/4","source":"assets/broxton359/poses-3.webp","position":[752,520],"rect":[88,528,51,30]},
    {"id":"navy/combat179/5","source":"assets/broxton359/shirt-fix.webp","position":[112,97],"rect":[139,528,49,53]},
    {"id":"navy/combat179/6","source":"assets/broxton359/poses-3.webp","position":[290,726],"rect":[188,528,49,32]},
    {"id":"navy/combat179/7","source":"assets/broxton359/poses-3.webp","position":[536,717],"rect":[237,528,44,30]},
    {"id":"burgundy/combat179/1","source":"assets/broxton-costumes/poses-3.webp","position":[440,228],"rect":[281,528,46,31]},
    {"id":"burgundy/combat179/2","source":"assets/broxton-costumes/poses-3.webp","position":[652,229],"rect":[327,528,49,24]},
    {"id":"burgundy/combat179/4","source":"assets/broxton-costumes/poses-3.webp","position":[997,242],"rect":[376,528,55,26]},
    {"id":"burgundy/combat179/5","source":"assets/broxton-costumes/shirt-fix.webp","position":[96,79],"rect":[431,528,42,53]},
    {"id":"burgundy/combat179/6","source":"assets/broxton-costumes/poses-3.webp","position":[31,418],"rect":[0,581,47,33]},
    {"id":"burgundy/combat179/7","source":"assets/broxton-costumes/poses-3.webp","position":[230,424],"rect":[47,581,41,26]},
    {"id":"navy/native-base/0","source":"assets/broxton359/poses-0.webp","position":[89,34],"rect":[0,614,49,34]},
    {"id":"navy/native-base/12","source":"assets/broxton359/poses-0.webp","position":[69,752],"rect":[49,614,38,23]},
    {"id":"navy/refined-grapples/0","source":"assets/broxton359/poses-1.webp","position":[776,1377],"rect":[87,614,37,22]},
    {"id":"navy/spear/0","source":"assets/broxton359/poses-4.webp","position":[763,949],"rect":[124,614,45,25]},
    {"id":"navy/spear/1","source":"assets/broxton359/poses-4.webp","position":[103,1171],"rect":[169,614,38,32]},
    {"id":"navy/spear/2","source":"assets/broxton359/poses-4.webp","position":[346,1181],"rect":[207,614,29,29]},
    {"id":"navy/spear/3","source":"assets/broxton359/poses-4.webp","position":[564,1188],"rect":[236,614,34,32]},
    {"id":"navy/spear/4","source":"assets/broxton359/poses-4.webp","position":[789,1207],"rect":[270,614,36,28]},
    {"id":"navy/spear/5","source":"assets/broxton359/poses-4.webp","position":[107,1419],"rect":[306,614,16,27]},
    {"id":"navy/spear/6","source":"assets/broxton359/poses-4.webp","position":[324,1398],"rect":[322,614,37,22]},
    {"id":"navy/spear/7","source":"assets/broxton359/poses-4.webp","position":[559,1433],"rect":[359,614,39,21]},
    {"id":"navy/spear/8","source":"assets/broxton359/poses-4.webp","position":[779,1430],"rect":[398,614,35,31]},
    {"id":"navy/spear/9","source":"assets/broxton359/poses-4.webp","position":[114,1657],"rect":[433,614,39,27]},
    {"id":"navy/spear/10","source":"assets/broxton359/poses-4.webp","position":[330,1650],"rect":[472,614,39,30]},
    {"id":"navy/spear/11","source":"assets/broxton359/poses-4.webp","position":[555,1652],"rect":[0,648,37,28]},
    {"id":"navy/spear/12","source":"assets/broxton359/poses-4.webp","position":[783,1650],"rect":[37,648,27,32]},
    {"id":"navy/spear/13","source":"assets/broxton359/poses-5.webp","position":[123,77],"rect":[64,648,35,24]},
    {"id":"navy/spear/14","source":"assets/broxton359/poses-5.webp","position":[345,62],"rect":[99,648,48,30]},
    {"id":"navy/spear/15","source":"assets/broxton359/poses-5.webp","position":[550,48],"rect":[147,648,34,21]},
    {"id":"burgundy/native-base/0","source":"assets/broxton-costumes/poses-0.webp","position":[47,27],"rect":[181,648,47,32]},
    {"id":"burgundy/native-base/12","source":"assets/broxton-costumes/poses-0.webp","position":[52,429],"rect":[228,648,36,22]},
    {"id":"burgundy/refined-grapples/0","source":"assets/broxton-costumes/poses-1.webp","position":[620,825],"rect":[264,648,35,21]},
    {"id":"burgundy/spear/0","source":"assets/broxton-costumes/poses-4.webp","position":[256,607],"rect":[299,648,43,24]},
    {"id":"burgundy/spear/1","source":"assets/broxton-costumes/poses-4.webp","position":[442,591],"rect":[342,648,36,31]},
    {"id":"burgundy/spear/2","source":"assets/broxton-costumes/poses-4.webp","position":[654,598],"rect":[378,648,28,25]},
    {"id":"burgundy/spear/3","source":"assets/broxton-costumes/poses-4.webp","position":[831,597],"rect":[406,648,32,31]},
    {"id":"burgundy/spear/4","source":"assets/broxton-costumes/poses-4.webp","position":[1015,602],"rect":[438,648,34,26]},
    {"id":"burgundy/spear/5","source":"assets/broxton-costumes/poses-4.webp","position":[79,792],"rect":[472,648,16,26]},
    {"id":"burgundy/spear/6","source":"assets/broxton-costumes/poses-4.webp","position":[254,799],"rect":[0,680,35,21]},
    {"id":"burgundy/spear/7","source":"assets/broxton-costumes/poses-4.webp","position":[452,821],"rect":[35,680,37,20]},
    {"id":"burgundy/spear/8","source":"assets/broxton-costumes/poses-4.webp","position":[638,792],"rect":[72,680,33,29]},
    {"id":"burgundy/spear/9","source":"assets/broxton-costumes/poses-4.webp","position":[823,814],"rect":[105,680,36,25]},
    {"id":"burgundy/spear/10","source":"assets/broxton-costumes/poses-4.webp","position":[1007,789],"rect":[141,680,37,29]},
    {"id":"burgundy/spear/11","source":"assets/broxton-costumes/poses-4.webp","position":[79,1006],"rect":[178,680,35,26]},
    {"id":"burgundy/spear/12","source":"assets/broxton-costumes/poses-4.webp","position":[274,977],"rect":[213,680,25,30]},
    {"id":"burgundy/spear/13","source":"assets/broxton-costumes/poses-5.webp","position":[102,35],"rect":[238,680,33,23]},
    {"id":"burgundy/spear/14","source":"assets/broxton-costumes/poses-5.webp","position":[279,31],"rect":[271,680,45,29]},
    {"id":"burgundy/spear/15","source":"assets/broxton-costumes/poses-5.webp","position":[436,39],"rect":[316,680,33,20]},
    {"id":"navy/native-counter/2","source":"assets/broxton359/poses-1.webp","position":[544,512],"rect":[0,710,38,20]},
    {"id":"burgundy/native-counter/2","source":"assets/broxton-costumes/poses-1.webp","position":[820,241],"rect":[38,710,33,16]}
  ];
  const bySource = new Map();
  const cache = new WeakMap();
  for (const entry of entries) {
    if (!bySource.has(entry.source)) bySource.set(entry.source, []);
    bySource.get(entry.source).push(entry);
  }

  let patches;
  const ready = new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      ctx.drawImage(image, 0, 0);
      patches = ctx.getImageData(0, 0, canvas.width, canvas.height);
      resolve();
    };
    image.onerror = () => reject(Error('Unable to load Broxton neckline art'));
    image.src = 'assets/broxton498/chain-removal.webp';
  });

  function correctSource(image, path) {
    const records = bySource.get(path.split('?')[0]);
    const oldCorrection = root.BroxtonNecklace498?.correctSource;
    if (!records) return oldCorrection ? oldCorrection(image, path) : image;
    if (cache.has(image)) return cache.get(image);
    const revisedIds = new Set(records.map(record => record.id));
    const source = oldCorrection ? oldCorrection(image, path, revisedIds) : image;
    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth || source.width;
    canvas.height = source.naturalHeight || source.height;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (const {position:[dx,dy],rect:[sx,sy,w,h]} of records) {
      if (dx<0||dy<0||dx+w>canvas.width||dy+h>canvas.height||
          sx<0||sy<0||sx+w>patches.width||sy+h>patches.height) {
        throw Error('Invalid Broxton neckline atlas registration: '+path);
      }
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const from = ((sy+y)*patches.width+sx+x)*4;
          if (patches.data[from+3]===0) continue;
          const to = ((dy+y)*canvas.width+dx+x)*4;
          pixels.data[to] = patches.data[from];
          pixels.data[to+1] = patches.data[from+1];
          pixels.data[to+2] = patches.data[from+2];
        }
      }
    }
    ctx.putImageData(pixels, 0, 0);
    canvas.naturalWidth = canvas.width;
    canvas.naturalHeight = canvas.height;
    canvas.src = image.src;
    canvas.complete = true;
    cache.set(image, canvas);
    cache.set(canvas, canvas);
    return canvas;
  }

  root.BroxtonChainRemoval = {ready, correctSource, entries};
})(globalThis);
