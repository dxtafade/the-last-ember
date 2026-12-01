window.EmberFeedback = (() => {
  const durations = { gather:1.45, build:2.4, repair:1.65, ward:1.2, axe:.65, hurt:.75, fire:.85 };
  const materials = { wood:'#bc805b', stone:'#abc0c1', food:'#c9755c', scrap:'#eabb83', cache:'#d3a26e', hut:'#d3a26e' };
  let live = [];
  let lastId = 0;
  let lastSimTime = 0;

  function update(state, now) {
    if (state.time < lastSimTime) live = [];
    lastSimTime = state.time;
    for (const event of state.events) {
      if (event.id <= lastId) continue;
      lastId = event.id;
      if (durations[event.type]) live.push({ ...event, started:now });
    }
    live = live.filter(event => now-event.started < durations[event.type]);
    return live.at(-1);
  }

  function arc(ctx, x, y, width, height, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.ellipse(x,y,width,height,0,.12,Math.PI-.12);
    ctx.stroke();
  }

  function marker(ctx, view) {
    const s = view.state;
    if (s.mode !== 'playing' || s.resting) return;
    const item = view.hovered || (s.actions.interact?.enabled ? s.nearest : null);
    if (!item) return;
    const x = item.x-view.camera, y = EmberLand.ground(item.x);
    const height = { hut:139, beacon:213, shelter:68, fire:56, food:39, cache:43 }[item.kind] || 32;
    const pulse = view.reducedMotion ? 0 : Math.sin(view.time*4)*2;
    ctx.save();
    ctx.translate(x,y-height+pulse);
    ctx.fillStyle='#16242c';
    ctx.strokeStyle='#ead1a1';
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(0,-11);ctx.lineTo(6,-5);ctx.lineTo(0,1);ctx.lineTo(-6,-5);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.fillStyle='#f6ce8d';
    ctx.fillRect(-1,-6,2,2);
    ctx.restore();
    arc(ctx,x,y+1,item.kind==='beacon'?32:24,4,'rgba(241,211,154,.59)');
  }

  function label(ctx, x, y, text, color, alpha) {
    ctx.font='650 12px system-ui, sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const width=ctx.measureText(text).width+18;
    ctx.globalAlpha=alpha;
    ctx.fillStyle='#13232c';
    ctx.fillRect(x-width/2,y-10,width,21);
    ctx.fillStyle=color;
    ctx.fillRect(x-width/2,y-10,width,1.2);
    ctx.fillText(text,x,y+1);
  }

  function particles(ctx, event, age, x, y, color) {
    const count=event.type==='build'?34:18;
    for(let i=0;i<count;i++){
      const angle=i*2.39996+event.id;
      const speed=17+(i*27%46);
      const fade=Math.max(0,1-age*(.90+(i%6)*.15));
      const rise=24+(i*11%55);
      ctx.save();
      ctx.globalAlpha=fade;
      ctx.translate(x+Math.cos(angle)*speed*age,y-5-rise*age+age*age*54);
      ctx.rotate(angle+age*2);
      ctx.fillStyle=i%3===0?'#edf1df':color;
      ctx.fillRect(0,0,i%4===0?4:2,i%4===0?2:1.15);
      ctx.restore();
    }
  }

  function draw(ctx, view) {
    marker(ctx,view);
    const latestGather = live.findLast(event => event.type === "gather");
    for(const event of live){
      const age=view.feedbackTime-event.started;
      const x=event.x-view.camera, ground=EmberLand.ground(event.x);
      const color=materials[event.details?.kind] || (event.type==='hurt'?'#ee9c87':'#f1c27e');
      ctx.save();
      if(!view.reducedMotion) particles(ctx,event,age,x,ground,color);
      let caption=event===latestGather?event.text:'';
      if(event.details?.kind==='shelter') caption='Windbreak raised';
      if(event.type==='repair') caption=['','Relay seated','Battery wired','Signal transmitted'][view.state.repair];
      if(caption){
        const offset=event.details?.kind==='hut'?145:event.type==='repair'?115:76;
        label(ctx,x,ground-offset-(view.reducedMotion?0:Math.min(age*18,21)),caption,'#ffe1ae',
          Math.min(1,Math.max(0,(durations[event.type]-age)*4)));
      }
      ctx.restore();
    }
    if(view.state.player.hit>0){
      const x=view.state.player.x-view.camera, y=EmberLand.ground(view.state.player.x);
      const flash=view.state.player.hit*.57;
      arc(ctx,x,y-25,23,35,'rgba(255,138,107,'+flash+')');
    }
  }

  function age(kind, now) {
    const event=live.findLast(item => item.details?.kind === kind);
    return event ? now-event.started : Infinity;
  }
  return { update, draw, age };
})();
