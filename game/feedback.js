window.EmberFeedback = (() => {
  const durations = { gather:1.45, build:2.4, repair:1.65, ward:1.2, axe:.65, hurt:.75, fire:.85 };
  const materials = { wood:'#bc805b', stone:'#abc0c1', food:'#c9755c', scrap:'#eabb83', cache:'#d3a26e', hut:'#d3a26e' };
  const windbreakBursts = [
    { material:'stone', delay:.10, x:-46, y:-3, count:9 },
    { material:'snow', delay:.13, x:-47, y:-1, count:10 },
    { material:'stone', delay:.22, x:48, y:-2, count:9 },
    { material:'wood', delay:.38, x:-10, y:-29, count:10 },
    { material:'wood', delay:.56, x:16, y:-45, count:9 },
    { material:'cloth', delay:.78, x:8, y:-43, count:10 },
    { material:'snow', delay:1.16, x:39, y:-3, count:11 },
  ];
  const repairBursts = [
    [],
    [
      { material:'stone', delay:0, x:-23, y:-25, count:13 },
      { material:'metal', delay:.09, x:-21, y:-28, count:9 },
    ],
    [
      { material:'spark', delay:0, x:-44, y:-21, count:15 },
      { material:'metal', delay:.08, x:-41, y:-22, count:8 },
      { material:'spark', delay:.15, x:-36, y:-24, count:8 },
    ],
    [
      { material:'metal', delay:0, x:-26, y:-26, count:12 },
      { material:'stone', delay:.09, x:-20, y:-27, count:9 },
    ],
  ];
  const clothBursts = [{ material:'cloth', delay:.06, x:0, y:-35, count:12 }];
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
    for(let i=0;i<18;i++){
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

  function debris(ctx,burst,event,age,x,y) {
    const elapsed=age-burst.delay;
    if(elapsed<0||elapsed>.63)return;
    const material=burst.material;
    const gravity=material==='cloth'?36:material==='stone'?142:91;
    for(let i=0;i<burst.count;i++){
      const life=.28+(i*13%29)*.011;
      if(elapsed>life)continue;
      const angle=i*2.39996+event.id+burst.delay*7;
      const speed=18+(i*29%63);
      const vx=Math.cos(angle)*speed*(material==='cloth'?1.28:1);
      const vy=12+(i*17%61);
      const size=1+(i*7%11)*.19;
      ctx.save();
      ctx.globalAlpha=Math.pow(1-elapsed/life,.75);
      ctx.translate(x+burst.x+vx*elapsed,y+burst.y-vy*elapsed+gravity*elapsed*elapsed*.5);
      ctx.rotate(angle+elapsed*(1+i%4));
      if(material==='spark'){
        ctx.fillStyle=i%3?'#ffb057':'#fff0b5';
        ctx.fillRect(-size,0,size*2.8,1.15);
        if(i%3===0)ctx.fillRect(0,-size*.72,1,size*1.5);
      }else if(material==='snow'){
        ctx.fillStyle='#e3eae3';
        ctx.beginPath();ctx.ellipse(0,0,size*1.2,size*.55,0,0,Math.PI*2);ctx.fill();
      }else{
        const sliver=material==='wood'||material==='metal';
        const width=size*(sliver?2:1);
        ctx.fillStyle={stone:'#9eb9be',wood:'#b68861',cloth:'#c99865',metal:'#c4cbc0'}[material];
        ctx.beginPath();
        ctx.moveTo(-width,size*.56);ctx.lineTo(-width*.52,-size*.78);
        ctx.lineTo(width,-size*.45);ctx.lineTo(width*.55,size*.76);
        ctx.closePath();ctx.fill();
        ctx.fillStyle=material==='wood'?'#e0ae76':material==='cloth'?'#e2bd8b':'#e4e9dc';
        ctx.fillRect(-width*.4,-size*.47,width*.9,.65);
      }
      ctx.restore();
    }
  }

  function draw(ctx, view) {
    marker(ctx,view);
    const latestGather=live.findLast(event => event.type === 'gather');
    const latestRepair=live.findLast(event => event.type === 'repair');
    for(const event of live){
      const age=view.feedbackTime-event.started;
      const x=event.x-view.camera, ground=EmberLand.ground(event.x);
      const kind=event.details?.kind;
      const repair=event.details?.stage ?? view.state.repair;
      const color=materials[kind] || (event.type==='hurt'?'#ee9c87':'#f1c27e');
      ctx.save();
      if(!view.reducedMotion){
        if(event.type==='build'||event.type==='repair'){
          const bursts=event.type==='repair'?repairBursts[repair]||[]:kind==='shelter'?windbreakBursts:clothBursts;
          for(const burst of bursts)debris(ctx,burst,event,age,x,ground);
        }else particles(ctx,event,age,x,ground,color);
      }
      let caption=event===latestGather?event.text:'';
      if(kind==='shelter'&&(view.reducedMotion||age>1.2))caption='Windbreak raised';
      if(event===latestRepair)caption=['','Relay seated','Battery wired','Signal transmitted'][repair];
      if(caption){
        const offset=kind==='hut'?145:event.type==='repair'?115:76;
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
