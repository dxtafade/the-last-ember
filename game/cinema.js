// Presentation follows the simulation's repair and victory events.
window.EmberCinema = (() => {
  const duration = 6;
  const cap = (value, low, high) => Math.min(high, Math.max(low, value));
  let signalId = 0, signalStart = -Infinity;

  function signalAge(state, now) {
    const event = state.events.findLast(item => item.type === 'repair' && item.details?.stage === 3);
    if (!event) return Infinity;
    if (signalId !== event.id) {
      signalId = event.id;
      signalStart = now;
    }
    return now - signalStart;
  }

  function polygon(ctx, points, color) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let index=2; index<points.length; index+=2) ctx.lineTo(points[index], points[index+1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function lens(ctx, x, y, size, color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,'#ffedbd');
    g.addColorStop(.13,color);
    g.addColorStop(1,'#f3b76300');
    ctx.fillStyle = g;
    ctx.fillRect(x-size,y-size,size*2,size*2);
  }

  function signal(ctx, view) {
    const age = view.signalAge;
    const x = 2322-view.camera, y = EmberLand.ground(2320)-154;
    if (x < -150 || x > 1430 || !Number.isFinite(age)) return;
    if (age > 3.45) return;
    const activity = view.reducedMotion ? .8 : age;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (3.5-age)*.9);
    lens(ctx,x,y,35,'#f7be74b5');
    for(let echo=0;echo<3;echo++){
      const pulse = activity - echo*.45;
      if(pulse<=0 || pulse>2.15)continue;
      const radius=13 + pulse*67;
      ctx.strokeStyle='rgba(255,213,149,' + (.80 * (1-pulse/2.15))+')';
      ctx.lineWidth=1.65;
      ctx.beginPath();
      ctx.ellipse(x-4,y-2,radius,radius*.53,-.79,Math.PI*1.06,Math.PI*1.95);
      ctx.stroke();
    }
    ctx.restore();
  }

  function aircraft(ctx, progress, ground, time) {
    const x = -125 + progress * 1610;
    const y = 271 - Math.sin(progress*Math.PI)*62;
    const spotX = cap(ground.x + (progress-.47)*970, 0, 1280);
    const spotY = ground.y;
    const gradient = ctx.createLinearGradient(x,y,x+(spotX-x)*.77,spotY);
    gradient.addColorStop(0,'#fff3c995');
    gradient.addColorStop(.35,'#ffe5aa49');
    gradient.addColorStop(1,'#ffe5ab19');
    polygon(ctx,[x+21,y+13,spotX-90,spotY+9,spotX+93,spotY+11,x+27,y+17],gradient);
    ctx.save();
    ctx.translate(spotX,spotY+3);
    ctx.scale(1,.105);
    lens(ctx,0,0,108,'#f9d49b73');
    ctx.restore();

    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.027);
    // Two black spruce skis, canvas tail, cream fuselage, and an ochre search wing.
    polygon(ctx,[-59,-6,-66,-19,-58,-19,-47,-9,-23,-5,-3,-11,19,-10,34,-6,42,1,31,9,8,10,-36,3,-62,0], '#27363e');
    polygon(ctx,[-62,-5,-43,-4,-21,-2,-2,-8,14,-10,31,-6,38,-2,32,3,26,5,-2,5,-27,1], '#b89066');
    polygon(ctx,[-52,-5,-36,-2,24,2,36,0,35,4,23,7,-23,2], '#e6cab0');
    polygon(ctx,[0,-7,7,-9,19,-8,24,-5,22,-1,4,-2], '#365663');
    polygon(ctx,[10,-8,13,-8,13,-1,10,-2], '#b0a28b');
    polygon(ctx,[-24,-17,33,-19,44,-16,30,-13,-30,-13,-42,-15], '#514748');
    polygon(ctx,[-31,-16,35,-19,45,-17,35,-15,-29,-14,-42,-15], '#d8aa72');
    polygon(ctx,[-17,-13,-2,5,2,5,-11,-13], '#627478');
    polygon(ctx,[22,-13,13,5,17,6,28,-14], '#625d55');
    polygon(ctx,[-6,4,-13,19,-40,19,-42,18,-41,22,23,23,36,20,36,17,24,20,12,20,23,6,18,7,6,20,-9,19,0,7], '#445254');
    polygon(ctx,[-27,20,31,21,24,23,-34,22], '#aeaa90');
    polygon(ctx,[39,-10,42,-11,44,12,40,12], '#849393');
    ctx.strokeStyle='#d4d9c8a6';
    ctx.lineWidth=1.2;
    ctx.beginPath();
    ctx.moveTo(43,-13 + Math.sin(time*23)*5);
    ctx.lineTo(43,15 - Math.sin(time*23)*3);
    ctx.stroke();
    lens(ctx,23,12,17,'#f6bd75a3');
    ctx.restore();
  }

  function draw(ctx, view) {
    signal(ctx, view);
    if (view.state.mode !== 'won') return;
    const progress = cap(view.rescueTime/duration,0,.99);
    const x = view.state.player.x-view.camera;
    aircraft(ctx, progress, { x, y: EmberLand.ground(view.state.player.x) }, view.time);
  }

  return { duration, signalAge, draw };
})();
