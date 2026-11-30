(function (root) {
  'use strict';
  const N=root.NeonCombat, protocols=N.JackProtocols;
  const title='Choose Jack’s Adaptive Protocol';
  let menu, options=[], focusIndex=0, lastDirection=0, owner=null, onBack=null;
  const opened=()=>!!menu&&!menu.hidden;

  function mount(g){
    if(menu)return;
    owner=g;
    menu=document.createElement('section');
    menu.id='jackProtocolPicker';
    menu.hidden=true;
    menu.setAttribute('role','dialog');
    menu.setAttribute('aria-modal','true');
    menu.setAttribute('aria-labelledby','jackProtocolTitle');
    const panel=document.createElement('div');
    panel.className='jackProtocolPanel';
    const label=document.createElement('h2');
    label.id='jackProtocolTitle';
    label.textContent=title;
    const description=document.createElement('p');
    description.textContent='Unique Action · R2 / F · 75% energy';
    const list=document.createElement('div');
    list.className='jackProtocolOptions';
    options=protocols.ids.map(id=>{
      const d=protocols.config[id], button=document.createElement('button');
      button.type='button';
      button.style.setProperty('--protocol-color',d.color);
      const name=document.createElement('strong');
      name.textContent=d.label+' · '+d.name;
      const hint=document.createElement('small');
      hint.textContent=d.hint;
      button.append(name,hint);
      button.onclick=()=>commit(id);
      list.append(button);
      return button;
    });
    const back=document.createElement('button');
    back.type='button';
    back.className='jackProtocolBack';
    back.textContent='Back to characters';
    back.onclick=cancel;
    panel.append(label,description,list,back);
    menu.append(panel);
    document.body.append(menu);
    menu.addEventListener('keydown',event=>{
      const direction=['ArrowRight','ArrowDown'].includes(event.key)?1:
        ['ArrowLeft','ArrowUp'].includes(event.key)?-1:0;
      if(event.key==='Escape'){
        event.preventDefault();
        event.stopPropagation();
        cancel();
      }else if(event.key==='Tab'){
        event.preventDefault();
        event.stopPropagation();
        const controls=[...options,back];
        const current=Math.max(0,controls.indexOf(event.target));
        controls[(current+(event.shiftKey?-1:1)+controls.length)%controls.length].focus();
      }else if(direction){
        event.preventDefault();
        event.stopPropagation();
        move(direction);
      }else if((event.key===' '||event.key==='Enter')&&event.target!==back){
        event.preventDefault();
        event.stopPropagation();
        options[focusIndex]?.click();
      }
    });
    options.forEach((button,index)=>button.onfocus=()=>{focusIndex=index;});
  }
  function move(d){
    focusIndex=(focusIndex+d+options.length)%options.length;
    options[focusIndex]?.focus();
  }
  function commit(id){
    if(!protocols.selected(owner,id))return;
    menu.hidden=true;
    const label=document.querySelector('#heroChoice');
    if(label)label.textContent='Jack Taylor · '+protocols.config[id].name+' · 75% energy · '+N.JackTaylor.attributeText;
    document.querySelector('[data-hero="jack"]')?.focus();
  }
  function open(g,reset=false){
    mount(g);
    if(reset)g.jackProtocolChoice=null;
    menu.hidden=false;
    focusIndex=Math.max(0,protocols.ids.indexOf(g.jackProtocolChoice));
    lastDirection=0;
    options[focusIndex]?.focus();
  }
  function cancel(){
    if(!onBack)return;
    menu.hidden=true;
    onBack();
  }
  function choose(g,id,back){
    if(id==='jack'){
      onBack=back;
      open(g,true);
    }
    else if(menu)menu.hidden=true;
  }
  function requireChoice(g){
    if(g.player.type!=='jack'||g.jackProtocolChoice)return true;
    if(!opened())open(g);
    return false;
  }
  function pad(sample,entering=false){
    if(!opened())return false;
    const dir=sample.held.down||sample.held.right?1:sample.held.up||sample.held.left?-1:0;
    if(!entering&&dir&&dir!==lastDirection)move(dir);
    lastDirection=dir;
    if(entering)return true;
    if(sample.pressed.includes('dodge')){cancel();return true;}
    if(sample.pressed.includes('jump')||sample.pressed.includes('attack'))options[focusIndex]?.click();
    return true;
  }
  function aura(c,f,t){
    const a=f.jackProtocol;
    if(!a||a.until<=t||f.hp<=0)return null;
    const color=protocols.config[a.id].color;
    c.save();
    c.shadowColor=color;
    c.shadowBlur=10;
    c.globalAlpha*=.34+.1*Math.sin(t*8);
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(0,-4,33,7,0,0,Math.PI*2);
    c.fill();
    c.restore();
    return color;
  }
  function hud(c,g){
    const count=protocols.combo(g), state=protocols.state(g);
    c.save();
    c.font='bold 10px monospace';
    c.textAlign='left';
    if(count){
      c.fillStyle='#ffd694';
      c.fillText('COMBO ×'+count,73,74);
    }
    if(state){
      const d=protocols.config[state.id];
      c.fillStyle=d.color;
      c.fillText(d.name.toUpperCase()+(state.id==='reina'?'':' '+(state.until-g.time).toFixed(1)+'s'),count?166:73,74);
    }
    c.restore();
  }
  function trace(c,x,y,to,ty){
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(x+(to-x)*.31,y+(ty-y)*.31-5);
    c.lineTo(x+(to-x)*.58,y+(ty-y)*.58+7);
    c.lineTo(to,ty);
    c.stroke();
  }
  function effects(c,g,reduced){
    c.save();
    for(const f of g.effects){
      if(f.zone!==g.zone)continue;
      const x=f.x-g.camera,y=f.y;
      c.save();
      if(f.kind==='jackShiftTrail'&&!reduced){
        c.globalAlpha=Math.max(0,f.life/f.total)*.25;
        c.translate(x,y);
        c.scale(f.dir,1);
        c.filter='brightness(.3) sepia(.4) hue-rotate(206deg) saturate(2)';
        root.JackTaylorView?.draw(c,{...g.player,act:null,jackProtocol:null,walk:1,running:true},g.time);
      }else if(f.kind==='jackProtocolArc'){
        c.globalAlpha=Math.min(1,f.life/.22);
        c.lineWidth=3;
        c.strokeStyle='#adf7ff';
        trace(c,x,y,f.to-g.camera,f.toY);
      }else if(f.kind==='jackProtocolEffect'){
        const u=1-f.life/f.total;
        c.globalAlpha=1-u;
        c.strokeStyle='#a7dcff';
        c.lineWidth=3;
        c.shadowBlur=reduced?0:10;
        c.shadowColor='#4992ff';
        if(f.name==='slash'){
          c.translate(x,y);
          c.beginPath();
          c.ellipse(0,0,f.radius*(.65+u*.55),18,-.45,0,Math.PI*1.6);
          c.stroke();
        }else{
          for(let i=0;i<6;i++){
            const a=i*Math.PI/3,r=f.radius*(.3+u*.7);
            trace(c,x,y,x+Math.cos(a)*r,y+Math.sin(a)*r);
          }
        }
      }else if(f.kind==='jackCacheReveal'){
        c.globalAlpha=Math.min(f.life,1);
        c.strokeStyle='#d7ffa0';
        c.lineWidth=2;
        c.strokeRect(x-17,y-35,34,38);
        c.fillStyle='#d7ffa0';
        c.font='bold 10px monospace';
        c.textAlign='center';
        c.fillText(f.text.toUpperCase(),x,y-44);
      }
      c.restore();
    }
    if(protocols.is(g,'forest')){
      const tint=c.createRadialGradient(480,270,170,480,270,510);
      tint.addColorStop(0,'#83c46413');
      tint.addColorStop(1,'#18371395');
      c.fillStyle=tint;
      c.fillRect(0,0,960,540);
      c.strokeStyle='#aaff7365';
      c.lineWidth=2;
      c.strokeRect(26,82,908,427);
      trace(c,438,270,522,270);
      trace(c,480,235,480,305);
      c.fillStyle='#caffa5';
      c.font='bold 11px monospace';
      c.fillText('HUNTER’S INSTINCT',39,104);
    }
    c.restore();
  }
  root.JackProtocolView={choose,requireChoice,pad,opened,aura,hud,effects};
})(globalThis);
