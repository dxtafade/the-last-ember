(() => {
  const canvas=document.querySelector('#world'), stage=document.querySelector('#stage');
  const ctx=canvas.getContext('2d',{alpha:false});
  const sim=EmberSim.create();
  const keys=new Set();
  let touchMove='', camera=sim.state.player.x-622, previous=0, visualTime=0, lastState='ready';
  let accumulator=0, projectedClick=null, lastUi=0;
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ui=EmberUI.mount(stage,dispatch);

  function dispatch(action) {
    if(action==='move-left'||action==='move-right'||action==='move-stop'){
      touchMove=action==='move-stop'?'':action;return;
    }
    window.EmberAudio?.unlock();
    sim.act(action);
    if(action==='restart'){camera=sim.state.player.x-622;projectedClick=null;keys.clear();}
    ui.update(sim.state);
  }
  const bind={KeyE:'interact',KeyQ:'eat',KeyF:'ward',KeyR:'axe',Space:'ward',KeyB:'craft',Escape:'pause',KeyH:'help',Slash:'help',Enter:'start'};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code!=='Escape'&&e.target.matches('input,select,textarea'))return;
    if(e.code==='Enter'&&e.target.matches('button'))return;
    if(e.code==='Space'&&e.target.matches('button'))return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Slash'].includes(e.code))e.preventDefault();
    if(!e.repeat){
      if(bind[e.code]){
        const a=bind[e.code], mode=sim.state.mode;
        if(a==='start'&&mode==='playing')return;
        if(a==='start'&&(mode==='won'||mode==='lost'))ui.command('restart');
        else if(a==='start' || ['pause','help','craft'].includes(a) || (!ui.paused && mode==='playing'))ui.command(a);
      } else if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code) && !ui.paused && sim.state.mode==='ready')dispatch('start');
    }
    keys.add(e.code);
  });
  document.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();touchMove='';});
  document.addEventListener('visibilitychange',()=>{keys.clear();touchMove='';previous=0;accumulator=0;if(document.hidden && sim.state.mode==='playing'&&!ui.paused)ui.command('pause');});
  function worldPoint(e){
    const b=canvas.getBoundingClientRect();
    return {x:(e.clientX-b.left)/b.width*1280+camera,y:(e.clientY-b.top)/b.height*720};
  }
  function pick(x,y) {
    const sizes={hut:[106,135],shelter:[52,55],fire:[30,50],beacon:[56,199]};
    return sim.state.entities.filter(o=>{
      if(o.active===false)return false;
      const [w,h]=sizes[o.kind]||[28,35],gy=EmberLand.ground(o.x);
      return Math.abs(o.x-x)<=w+8&&y>=gy-h-9&&y<=gy+18;
    }).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
  }
  function pointer(e) {
    if(e.button!==0||ui.paused||sim.state.mode!=='playing')return;
    const p=worldPoint(e), obj=pick(p.x,p.y);
    if(!obj && p.y<EmberLand.ground(p.x)-80)return;
    sim.walkTo(obj?obj.x:p.x,obj?.id);
    projectedClick={x:obj?obj.x:p.x,t:visualTime};
    canvas.focus({preventScroll:true});
  }
  canvas.addEventListener('pointerdown',pointer);
  canvas.addEventListener('pointermove',e=>{
    const p=worldPoint(e);canvas.style.cursor=pick(p.x,p.y)?'pointer':'default';
  });
  function layer(now) {
    let dt=previous?Math.min(.10,Math.max(0,(now-previous)/1000)):0;
    previous=now;
    if(!ui.paused){
      visualTime+=dt;accumulator+=dt;
      const input={left:keys.has('ArrowLeft')||keys.has('KeyA')||touchMove==='move-left',right:keys.has('ArrowRight')||keys.has('KeyD')||touchMove==='move-right'};
      while(accumulator>=1/60){sim.step(1/60,input);accumulator-=1/60;}
    }
    const s=sim.state, target=Math.min(1825,Math.max(-100,s.player.x-622));
    camera+= (target-camera)*(1-Math.exp(-dt*5));
    const v={camera,time:visualTime,light:s.light,state:s,reducedMotion};
    EmberLand.background(ctx,v);
    EmberEffects.before?.(ctx,v);
    EmberActors.draw(ctx,v);
    EmberLand.foreground(ctx,v);
    EmberEffects.draw(ctx,v);
    if(projectedClick){
      const age=visualTime-projectedClick.t;
      if(age<.8){
        const px=projectedClick.x-camera,py=EmberLand.ground(projectedClick.x);
        ctx.strokeStyle='rgba(255,228,157,'+Math.max(0,1-age/.8)+')';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.ellipse(px,py,6+age*10,2+age*3,0,0,Math.PI*2);ctx.stroke();
      } else projectedClick=null;
    }
    if(now-lastUi>65 || s.mode!==lastState){ui.update(s);window.EmberAudio?.update(s,ui.paused);lastUi=now;lastState=s.mode;}
    requestAnimationFrame(layer);
  }
  ui.update(sim.state);
  requestAnimationFrame(layer);
})();
