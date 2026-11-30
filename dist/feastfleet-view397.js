(function (root) {
  'use strict';

  const F = root.NeonCombat.FeastFleet397;
  const config = root.NeonCombat.FeastFleetConfig;
  const images = new Map();
  const money = amount => '$' + amount.toLocaleString('en-US');
  const perks = {
    pizza: meal => '+' + Math.round((meal.bonus.maxHpMultiplier-1)*100) + '% max HP',
    takeout: () => '40% less damage and ordinary-hit armor',
    burger: meal => meal.bonus.specialCharges + ' HP-only specials',
    tacos: () => 'Unlimited energy',
    chicken: meal => '+' + Math.round((meal.bonus.outgoingMultiplier-1)*100) + '% damage'
  };
  function element(type, text) {
    const node = document.createElement(type);
    if (text) node.textContent = text;
    return node;
  }
  function button(panel, label, action, disabled = false) {
    const node = element('button', label);
    node.type = 'button';
    node.disabled = disabled;
    node.onclick = action;
    node.style.cssText = 'display:block;width:100%;margin:.4rem 0;padding:.55rem;background:#144847;color:white;border:1px solid #62a39c;border-radius:.4rem;text-align:left';
    panel.append(node);
    return node;
  }

  root.PhoneUI323.addApp('feastfleet','FeastFleet','#df633f',
    'M7 10h18v16H7z M5 10h22 M12 7c3-2-1-3 2-5 M18 7c3-2-1-3 2-5',
    'Meals delivered to you');
  root.PhoneUI323.register('feastfleet',(panel,{game,preview}) => {
    const controls = element('section');
    panel.append(controls);
    function draw(selected, error) {
      controls.replaceChildren();
      const reason = preview ? 'Start a stage to place an order.' : F.orderReason(game);
      const wallet = root.NeonCombat.MasterItems319.state(game).wallet;
      const pending = F.state(game).order;
      controls.append(element('p','Wallet ' + money(wallet)));
      if (pending) {
        const remaining = Math.max(0,Math.ceil(F.state(game).due-F.state(game).clock));
        controls.append(element('p',F.names[pending.meal] +
          (remaining ? ' · ' + remaining + 's until dispatch' : ' · waiting for safe handoff')));
      }
      if (reason || error) controls.append(element('p',error || reason));
      if (selected) {
        const meal = config.meals[selected];
        controls.append(element('h3', F.names[selected] + ' · ' + money(meal.price)));
        controls.append(element('p','Refills HP and energy. ' + perks[selected](meal) + ' for ' + meal.seconds + 's.'));
        if (selected === 'burger' && game.player.type === 'broxton') {
          controls.append(element('p','Power Slam: front grab, then Down + Special.'));
        }
        button(controls,'Confirm order',() => {
          try { F.order(game,selected); draw(); }
          catch (err) { draw(selected,err.message); }
        },!!reason || wallet < meal.price);
        button(controls,'Back to meals',() => draw()).focus();
      } else {
        for (const [key, title] of Object.entries(F.names)) {
          const meal = config.meals[key];
          button(controls,title + ' · ' + money(meal.price) + ' · ' + perks[key](meal),
            () => draw(key));
        }
        controls.append(element('small','Meals refill HP and energy at handoff.'));
        if (preview) return;
        let hasSave = false;
        try { hasSave = !!root.NeonCombat.PromptDrop325.saved(game); }
        catch { controls.append(element('p','Saved supplies could not be read.')); }
        if (hasSave) {
          button(controls,'Restore saved supplies and orders',() => {
            try { F.restoreSaved(game); draw(); }
            catch (err) { draw(null,err.message); }
          },!!pending);
        }
      }
    }
    draw();
  });

  let dialog, tip, decline, message, dialogGame, padDirection, clockGame;
  root.addEventListener('pagehide',() => { if (clockGame) F.checkpoint(clockGame); });
  function makeDialog() {
    dialog = element('dialog');
    dialog.setAttribute('aria-label','Tip your FeastFleet courier');
    dialog.style.cssText = 'width:min(320px,85vw);color:#fff;background:#142d38;border:1px solid #65b8a8;border-radius:12px;padding:1.2rem';
    dialog.append(element('h2','Tip your courier?'));
    message = element('p');
    message.setAttribute('aria-live','polite');
    dialog.append(message);
    tip = button(dialog,'Tip 10%',() => resolveTip(true));
    decline = button(dialog,'No tip',() => resolveTip(false));
    dialog.addEventListener('cancel',event => {event.preventDefault(); resolveTip(false);});
    document.body.append(dialog);
  }
  function resolveTip(yes) {
    try {
      F.answerTip(dialogGame,yes);
      dialog.close();
    } catch (error) {
      message.textContent = error.message;
    }
  }
  function sync(game) {
    clockGame = game;
    if (game.feastTip397 == null) {
      if (dialog?.open) dialog.close();
      return;
    }
    if (!dialog) makeDialog();
    dialogGame = game;
    if (!dialog.open) {
      message.textContent = 'Tip ' + money(game.feastTip397) + ' for a chance at a reward on your next delivery.';
      tip.textContent = 'Tip 10% · ' + money(game.feastTip397);
      dialog.showModal();
      decline.focus();
    }
  }
  function key(event) {
    if (!dialog?.open) return false;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      (document.activeElement === tip ? decline : tip).focus();
    }
    return true;
  }
  function pad(state) {
    if (!dialog?.open) return false;
    const dir = state.held.down || state.held.up || state.held.left || state.held.right;
    if (dir && !padDirection) (document.activeElement === tip ? decline : tip).focus();
    padDirection = dir;
    if (state.pressed.includes('jump')) (document.activeElement === tip ? tip : decline).click();
    else if (state.pressed.includes('dodge') || state.pressed.includes('pause')) decline.click();
    return true;
  }

  function pose(c, id, kind, x, y, height, direction = 1) {
    const key = id + '-' + kind;
    let image = images.get(key);
    if (!image) {
      image = new Image();
      image.src = 'assets/feastfleet397/' + key + '.webp';
      images.set(key,image);
    }
    if (!image.complete || !image.naturalWidth) return;
    const width = height * image.naturalWidth / image.naturalHeight;
    c.save();
    c.translate(x,y);
    c.scale(direction,1);
    c.drawImage(image,-width/2,-height,width,height);
    c.restore();
  }

  function world(c,g) {
    const q = g.feastCourier397;
    if (!q) return;
    const {entrance,stop,handoff} = q.route;
    const x = p => p.x - g.camera;
    if (q.phase === 'arrive' || q.phase === 'depart') {
      const f = Math.min(1,q.time/(q.departSeconds || 1.2));
      const from = q.phase === 'arrive' ? entrance : stop;
      const to = q.phase === 'arrive' ? stop : {...stop,x:q.exitX};
      pose(c,q.id,'riding',x(from)+(to.x-from.x)*f,stop.y,108);
      return;
    }
    pose(c,q.id,'parked',x(stop),stop.y,80);
    const returning = q.phase === 'return';
    const walking = q.phase === 'dismount' || returning;
    const f = walking ? Math.min(1,q.time / (returning ? .65 : .55)) : 1;
    const t = returning ? 1-f : f;
    const height = {amara:91,luis:106,jin:110,priya:98,malik:103}[q.id] || 100;
    pose(c,q.id,'standing',x(stop)+(handoff.x-stop.x)*t,
      stop.y+(handoff.y-stop.y)*t-(walking ? Math.abs(Math.sin(t*Math.PI*4))*2 : 0),
      height, returning ? -1 : 1);
    if (q.phase === 'handoff') {
      c.fillStyle = '#f2ba65';
      c.fillRect(x(handoff)+9+q.time*24,handoff.y-66,13,9);
      c.fillStyle = '#d86c40';
      c.fillRect(x(handoff)+9+q.time*24,handoff.y-67,13,3);
    }
    if (q.phase === 'wait') {
      c.save();
      c.font = 'bold 11px system-ui';
      c.textAlign = 'center';
      c.fillStyle = '#ffe3ab';
      c.fillText(q.id.toUpperCase()+' · FEASTFLEET',x(handoff),handoff.y-height-9);
      c.restore();
    }
  }
  function hud(c, game) {
    if (game.feastFleetMessage397 && game.time < game.feastFleetMessageUntil397) {
      c.save();
      c.fillStyle = '#15222df2';
      c.fillRect(140,500,680,24);
      c.font = 'bold 12px system-ui';
      c.fillStyle = '#fff1cf';
      c.textAlign = 'center';
      c.fillText(game.feastFleetMessage397,480,516,650);
      c.restore();
    }
    const active = F.effect(game);
    if (!active || active.baseHP) return;
    const icon = {takeout:'⬟',burger:'✦',tacos:'ϟ',chicken:'↑'}[active.key];
    if (!icon) return;
    c.save();
    c.beginPath();
    c.arc(82,75,8,0,Math.PI*2);
    c.fillStyle = '#184045';
    c.shadowColor = '#49f3c0';
    c.shadowBlur = 8;
    c.fill();
    c.shadowBlur = 2;
    c.font = 'bold 10px system-ui';
    c.textAlign = 'center';
    c.fillStyle = '#bcffdf';
    c.fillText(icon,82,79);
    c.shadowBlur = 0;
    c.textAlign = 'left';
    c.fillText(Math.ceil(active.remaining)+'s'+(active.key === 'burger' ? ' · '+active.charges : ''),95,79);
    c.restore();
  }

  root.FeastFleetView397 = Object.freeze({world,hud,sync,key,pad});
})(globalThis);
