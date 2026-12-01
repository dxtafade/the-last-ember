// The alpine relay is drawn in layers of timber, canvas, wool and painted steel.
window.EmberActors = (() => {
  const TAU = Math.PI * 2;
  function shape(c, color, pts) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(pts[0],pts[1]);
    for (let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
    c.closePath(); c.fill();
  }
  function stroke(c,color,width,pts) {
    c.strokeStyle=color; c.lineWidth=width; c.lineJoin='round'; c.lineCap='round'; c.beginPath();
    c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
    c.stroke();
  }
  function box(c,color,x,y,w,h) {c.fillStyle=color;c.fillRect(x,y,w,h);}
  function oval(c,color,x,y,rx,ry,angle=0) {c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill();}
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a,b,n) => a+(b-a)*n;
  function ease(n) {const p=clamp(n);return p*p*(3-2*p);}
  function hash(seed) {let a=Math.sin(seed*127.1+311.7)*43758.5453;return a-Math.floor(a);}
  function scratch(c, count, seed, x,y,w,h, col) {
    for(let i=0;i<count;i++){
      const a=hash(seed+i), b=hash(i+seed*38);
      box(c,col,x+a*w,y+b*h,1+hash(i+seed+60)*6,.5+hash(seed-i));
    }
  }
  function plank(c, x,y,w, height, i) {
    const tones=['#543f39','#624b40','#58463d','#6b5243','#503e38','#705647'];
    box(c,tones[i%6],x,y,w,height);box(c,'#322e2d',x,y+height-1,w,1);
    stroke(c,'#876955',.8,[x+3,y+2,x+w*.38,y+1.2,x+w-3,y+1.6]);
    scratch(c,Math.round(w/6),71+i,x,y+2,w-6,height-3,'rgba(32,38,39,.34)');
  }
  function crate(c,x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    box(c,'#343639',-15,-21,31,21);
    for(let i=0;i<4;i++) plank(c,-13,-20+i*5,27,5,i+1);
    stroke(c,'#9c8163',3,[-12,-18,11,-3]);box(c,'#887962',-13,-19,3,19);box(c,'#8a775f',10,-19,3,19);
    shape(c,'#d2d8cc',[-16,-22,7,-24,15,-22,12,-19,-4,-19,-13,-20]);c.restore();
  }
  function hut(c,t,s) {
    // A rail surveyor's hut, left behind after the avalanche.
    c.scale(1.14,1.14);
    oval(c,'rgba(17,31,40,.24)',5,-1,106,8);
    // Lean-to, a stack of split firewood and axe handles under the eaves.
    shape(c,'#423e36',[-98,-27,-65,-34,-63,-5,-94,-3]);
    stroke(c,'#6a5544',3,[-96,-28,-94,-3]);stroke(c,'#566260',4,[-101,-28,-69,-38]);
    stroke(c,'#d2dbce',3,[-102,-31,-70,-39]);
    for(let i=0;i<13;i++){let x=-90+i%5*5+(Math.floor(i/5)%2)*2,y=-6-Math.floor(i/5)*5;oval(c,'#a58159',x,y,3.3,2.2);box(c,'#765c43',x-2,y,3,.7);}
    shape(c,'#373a37',[-70,-62,32,-70,75,-54,75,-6,25,-2,-70,-7]);
    for(let i=0;i<10;i++) plank(c,-68,-65+i*6.1,104,6.1,i);
    shape(c,'#443c37',[35,-66,75,-55,75,-7,35,-4]);
    for(let i=0;i<8;i++) stroke(c,'#292f2e',1,[36,-60+i*7.3,74,-51+i*6.1]);
    box(c,'#92755b',-67,-65,5,58);box(c,'#352f2e',29,-63,7,60);
    box(c,'#362e2c',-9,-44,27,42);box(c,'#725745',-6,-42,19,39);
    for(let k=0;k<3;k++) box(c,'#503e35',-5+k*6,-41,1,34);
    box(c,'#c7a177',7,-22,3,2);box(c,'#a29483',-11,-5,30,4);
    box(c,'#313533',-55,-43,34,25);box(c,'#c7a785',-54,-43,33,23);
    box(c,'#534843',-52,-41,29,19);
    const g=c.createLinearGradient(0,-42,0,-22);g.addColorStop(0,'#607273');g.addColorStop(1,'#ecb675');c.fillStyle=g;c.fillRect(-51,-39,27,16);
    shape(c,'#d1b990',[-50,-38,-38,-38,-50,-25]);box(c,'#574d42',-39,-40,3,18);box(c,'#665342',-51,-33,27,2);
    shape(c,'#dce0d2',[-58,-20,-38,-22,-21,-20,-23,-17,-54,-17]);
    // Gable, raised seams, deep irregular snow lip.
    shape(c,'#493d36',[-82,-62,-40,-102,44,-102,83,-59,33,-63]);
    shape(c,'#536063',[-84,-65,-41,-106,47,-103,35,-65]);
    for(let j=0;j<13;j++) stroke(c,'#344646',1.4,[-41+j*6.9,-104,-82+j*9.1,-65]);
    shape(c,'#a4bec3',[-85,-66,-43,-108,48,-105,38,-69,21,-67,10,-67,-6,-63,-16,-66,-38,-62,-51,-64,-68,-61]);
    shape(c,'#e5e8dc',[-85,-68,-44,-109,48,-106,37,-73,23,-70,9,-73,-3,-68,-17,-69,-32,-67,-41,-68,-54,-65,-66,-67]);
    for(let i=0;i<27;i++){let x=-46+hash(i+81)*76,y=-102+hash(i+48)*22;stroke(c,'#c0d0cd',1,[x,y,x+2+hash(i)*8,y-1]);}
    shape(c,'#614b3e',[35,-68,47,-106,83,-60]);stroke(c,'#b6b6a5',3,[34,-66,47,-107,84,-60]);
    stroke(c,'#f3efdf',3,[46,-106,84,-62]);stroke(c,'#95806a',2,[48,-94,49,-69,71,-63,48,-93]);
    // Blackened stovepipe and warning pennant.
    box(c,'#424b4c',-18,-120,8,23);box(c,'#818f8e',-17,-119,2,19);box(c,'#3a4547',-20,-122,12,4);
    box(c,'#d4ded5',-20,-123,13,2);
    box(c,'#c8b89d',-14,-59,35,9);c.fillStyle='#3d403a';c.font='bold 6px monospace';c.fillText('RELAY  05',-12,-52);
    stroke(c,'#7b6e57',3,[88,0,88,-85]);stroke(c,'#414744',1,[65,-43,88,-83,107,-1]);
    const f=Math.sin(t*2)*1.3;
    shape(c,'#b5613e',[88,-83,108,-80+f,103,-76+f,112,-73+f,88,-75]);stroke(c,'#d7b391',1,[89,-81,98,-80]);
    crate(c,-74,-2,.66);
    // A strapped expedition pack and two worn wooden skis leaning on the east wall.
    for(let i=0;i<2;i++){let x=52+i*5;stroke(c,'#ae8455',3,[x,-2,x+7,-42,x+9,-45]);stroke(c,'#54483a',2,[x+3,-18,x+5,-25]);}
    box(c,'#566755',38,-16,10,12);stroke(c,'#a89971',1.5,[40,-15,41,-4]);stroke(c,'#a89971',1.5,[45,-15,45,-4]);
    stroke(c,'#504a41',1,[-67,-35,-59,-38]);box(c,'#474e47',-70,-36,5,9);box(c,'#dba868',-69,-34,3,5);
    shape(c,'#e2e5d9',[-73,-7,-61,-8,-49,-5,-32,-5,-26,-2,-65,-2]);
  }
  function windbreak(c,age,t) {
    oval(c,'rgba(25,41,44,.3)',0,-1,46,6);
    // The near anchor lands first. Each timber pivots up from its own foot.
    for(const side of [-1,1]){
      const seat=ease((age-(side>0?.10:0))/.22);
      const lift=(1-seat)*19;
      if(seat===0)continue;
      c.save();c.translate(48*side,-lift);c.rotate((1-seat)*side*.3);
      stroke(c,'#625443',2.5,[-2,2,1,-8]);
      shape(c,'#5f7073',[-8,0,-7,-5,-3,-8,3,-7,8,-3,8,1]);
      shape(c,'#b9c8c6',[-7,-5,-3,-8,3,-7,6,-4,-1,-5]);
      c.restore();
    }
    const rear=ease((age-.15)/.38), front=ease((age-.28)/.37);
    if(rear===0)return;
    const left=mix(1,-10,rear), leftY=mix(-4,-49,rear);
    const right=mix(-5,17,front), rightY=mix(-3,-50,front);
    stroke(c,'#5e4939',4,[-42,-3,left,leftY,-3,-4]);
    stroke(c,'#a98b65',1.4,[-41,-4,left,leftY-1,-2,-5]);
    if(front>0){
      stroke(c,'#614d3d',4,[-3,-3,right,rightY,46,-3]);
      stroke(c,'#b59a73',1.4,[0,-4,right,rightY-1,46,-4]);
      stroke(c,'#86694e',3.3,[left,leftY,right,rightY]);
    }
    const canvas=ease((age-.64)/.57);
    if(canvas===0)return;
    const flap=Math.sin(t*19)*3.5*Math.sin(canvas*Math.PI);
    const hemL=mix(-10,-42,canvas), hemR=mix(17,46,canvas), hemY=mix(-50,-3,canvas);
    c.save();
    c.beginPath();
    c.moveTo(-13,-55);c.lineTo(19,-55);c.lineTo(hemR+3,hemY+flap+2);
    c.quadraticCurveTo(hemL*.45+hemR*.55,hemY-4-flap,hemL-3,hemY+2);
    c.closePath();c.clip();
    shape(c,'#b17548',[-41,-3,-10,-48,15,-50,46,-4]);
    shape(c,'#c89761',[-42,-5,-10,-49,17,-49,-3,-6]);
    shape(c,'#674f41',[-1,-5,16,-45,43,-5]);
    shape(c,'#343c39',[4,-5,16,-36,35,-5]);
    for(let i=0;i<5;i++)stroke(c,'#a57550',1.2,[-9+i*5,-45,-36+i*7,-7]);
    stroke(c,'#dbd8bd',2,[-42,-5,-10,-50,18,-51,46,-3]);
    shape(c,'#c6d4d0',[-20,-35,-11,-49,18,-50,12,-43,4,-43,-4,-42,-7,-38]);
    c.restore();
    if(canvas<1)stroke(c,'#d3ad78',2,[hemL,hemY,hemL*.55+hemR*.45,hemY-2-flap,hemR,hemY+flap]);
    const lash=ease((age-1.13)/.27);
    if(lash===0)return;
    stroke(c,'#786447',1.4,[-10,-49,mix(-10,-47,lash),mix(-49,-5,lash)]);
    stroke(c,'#786447',1.4,[17,-50,mix(17,49,lash),mix(-50,-5,lash)]);
    stroke(c,'#b39b73',1,[-12,-52,-8,-45]);
    c.save();c.globalAlpha=lash;
    oval(c,'#687a70',19,-5,12,3);box(c,'#bfa174',7,-6,4,3);
    c.restore();
  }
  function relay(c,t,state) {
    const r=state.repair;
    oval(c,'rgba(21,40,46,.32)',2,0,84,9);
    stroke(c,'#798986',1,[-4,-146,-86,-1]);stroke(c,'#566c71',1,[8,-151,94,-1]);
    shape(c,'#737f79',[-26,-4,-11,-121,-3,-155,-6,-82,-17,-2]);
    shape(c,'#474f50',[27,-3,8,-152,4,-124,17,-3]);
    for(let i=0;i<7;i++){let y=-5-i*17, a=21-i*2.2;stroke(c,'#596465',2,[-a,y,a-2,y-17,-a+2,y-17,a,y]);stroke(c,'#b4c2ba',.8,[-a,y,a-2,y-17]);}
    for(let i=0;i<16;i++)stroke(c,'#b1aa97',1.2,[-3,-5-i*8,4,-5-i*8]);
    stroke(c,'#677476',2,[-3,0,-3,-137]);stroke(c,'#505b5f',1.6,[4,0,4,-134]);
    box(c,'#7c5244',-12,-136,24,9);box(c,'#dee0d2',-12,-136,24,2);
    // Tilting mesh dish on a steel yoke. The restored receiver turns toward the sky.
    c.save();c.translate(0,-139);c.rotate(r===3?-.20:.16);
    stroke(c,'#3e525a',5,[-3,10,-10,-8,-22,-23]);stroke(c,'#99a9a6',2,[-2,7,-11,-9,-22,-25]);
    c.beginPath();c.moveTo(-52,-48);c.quadraticCurveTo(-45,-11,-6,-9);c.quadraticCurveTo(7,-9,17,-14);c.closePath();c.fillStyle='#6a8589';c.fill();
    c.beginPath();c.ellipse(-18,-31,40,7.5,.47,0,TAU);c.fillStyle='#aabbbb';c.fill();c.strokeStyle='#dfe5d9';c.lineWidth=2;c.stroke();
    for(let j=0;j<10;j++){const a=(j+.5)/10*TAU,xx=Math.cos(a)*39,yy=Math.sin(a)*6.7;
      stroke(c,'#718e92',.75,[-18,-31,-18+xx*.89-yy*.45,-31+xx*.45+yy*.89]);
    }
    stroke(c,'#d7dbcb',1.5,[-50,-46,-9,-56,13,-16]);stroke(c,'#708d91',1.6,[-20,-31,-9,-56]);box(c,'#604e44',-11,-60,5,5);
    c.restore();
    stroke(c,'#63777c',3,[2,-150,2,-190]);stroke(c,'#c9d1c9',1,[1,-150,1,-192]);
    stroke(c,'#5b6a70',3,[-14,-174,19,-182]);for(let i=0;i<5;i++)stroke(c,'#768588',2,[-14+i*7,-179-i*1.6,-13+i*7,-171-i*1.6]);
    oval(c,r>=3?'#ffcd7c':'#ac5b4e',2,-154,4,4);
    shape(c,'#43515a',[-33,-4,-33,-28,-11,-31,-4,-27,-4,-4]);box(c,'#8c9d99',-32,-27,21,22);
    box(c,'#555e59',-29,-24,15,7);for(let i=0;i<3;i++)box(c,i<r?'#ffcf77':'#803f3c',-28+i*5,-22,3,3);
    stroke(c,'#c6bfa8',2,[-29,-12,-17,-12]);box(c,'#cfded8',-35,-30,27,3);
    stroke(c,'#424e4b',2,[-10,-6,-2,-4,5,-7,9,-5]);
    crate(c,36,0,.72);
    // Service battery, cloth-wrapped cable and ice accumulated on the anchor pads.
    box(c,'#586761',-59,-18,23,17);box(c,'#e2e8dc',-61,-19,25,3);
    for(let i=0;i<4;i++)box(c,'#354a4a',-56+i*4,-14,2,7);
    stroke(c,'#665247',2,[-47,-3,-38,-2,-31,-7]);box(c,'#a26943',-30,-4,14,2);
  }
  function trailPost(c,x,label,side){
    const d=side||1;
    stroke(c,'#514b40',5,[0,1,1,-39]);stroke(c,'#a18f70',1.5,[-1,-1,0,-38]);
    c.save();c.scale(d,1);
    shape(c,'#796853',[-13,-38,16,-38,22,-34,15,-29,-13,-29]);
    stroke(c,'#d5d7c7',2,[-14,-39,13,-40,19,-38]);
    stroke(c,'#d1b98a',1.3,[5,-34,13,-34,11,-36]);c.restore();
    c.fillStyle='#e3d6b2';c.font='bold 5px monospace';c.fillText(label,d<0?-8:-11,-31.7);
  }
  function sled(c){
    oval(c,'rgba(25,43,48,.24)',0,-1,55,4);
    // Curved runner, two ashwood hoops and a folded red survey tarpaulin.
    stroke(c,'#645341',3,[-47,-1,27,-1,40,-5,48,-13,47,-18]);
    stroke(c,'#ced6cd',1.5,[-47,-2,27,-2,40,-7,46,-14]);
    stroke(c,'#72573f',3,[-31,-4,-34,-12,26,-12,28,-4]);stroke(c,'#8d6e4d',3,[-14,-3,-15,-13,11,-14,14,-3]);
    shape(c,'#94644b',[-43,-12,-40,-16,26,-17,33,-13,21,-11]);
    shape(c,'#924e3b',[-36,-17,-31,-35,-12,-39,1,-34,18,-33,22,-16]);
    shape(c,'#b96e4a',[-33,-30,-28,-35,-14,-38,-4,-34,12,-34,19,-29,-7,-29,-16,-32]);
    for(let i=0;i<3;i++)stroke(c,'#6a4c41',1.5,[-30+i*15,-19,-28+i*15,-29,-24+i*15,-34]);
    stroke(c,'#c8b08c',2,[-23,-15,-21,-35,-16,-37]);stroke(c,'#c5af89',2,[9,-15,6,-33,2,-34]);
    shape(c,'#ccd7d0',[-33,-34,-30,-37,-12,-41,1,-36,12,-36,15,-32,7,-33,-6,-33,-13,-35,-23,-32]);
    stroke(c,'#615746',1.3,[47,-16,62,-3,78,-1,92,-6]);
  }
  function landmarks(c,v,drawAt){
    drawAt(1828,()=>sled(c));
    drawAt(151,()=>{c.rotate(-.37);stroke(c,'#72726a',8,[-2,0,1,-66]);for(let i=0;i<9;i++)stroke(c,i%3?'#454e4c':'#b2b5a6',2,[-3,-7-i*6,1+i%3,-9-i*6]);stroke(c,'#8c8b7e',4,[0,-38,15,-46,22,-62]);});
    drawAt(1020,()=>trailPost(c,0,'HUT',1));
    drawAt(2023,()=>trailPost(c,0,'RLY',1));
    // A disused telegraph line follows the eastern approach. Its sag shows scale.
    const poles=[1909,2116,2294,2502];
    for(let i=0;i<poles.length;i++){
      const x=poles[i],sx=x-v.camera,y=EmberLand.ground(x),h= i===1?88:70;
      if(i<poles.length-1){
        const nx=poles[i+1],ey=EmberLand.ground(nx)-(i===0?88:70);
        c.strokeStyle='#525d5c';c.lineWidth=1;c.beginPath();c.moveTo(sx,y-h);
        c.quadraticCurveTo((x+nx)*.5-v.camera,(y-h+ey)*.5+26,nx-v.camera,ey);c.stroke();
      }
      drawAt(x,()=>{stroke(c,'#625e50',4,[0,1,-3,-h]);stroke(c,'#b0a186',1,[-1,-3,-4,-h]);stroke(c,'#6b6857',3,[-11,-h+1,6,-h-1]);for(let j=-8;j<=4;j+=12){box(c,'#718782',j,-h-4,3,4);box(c,'#dae1d1',j,-h-5,3,1);}});
    }
  }
  function resource(c,e,t) {
    const k=e.kind;
    if(k==='wood'){
      for(let i=0;i<4;i++){let x=-21+i*8,y=-2-i%2*3;
        stroke(c,'#675548',4,[x,y,x+17,y-11,x+25,y-12]);stroke(c,'#d6dcd1',1.3,[x+3,y-2,x+17,y-12]);stroke(c,'#796755',1.7,[x+12,y-8,x+11,y-15]);}
    } else if(k==='food'){
      for(let i=0;i<15;i++){const x=(hash(i+1)-.5)*48,h=9+hash(i+30)*17;
        stroke(c,'#735a51',1.3,[x*.65,0,x*.8,-h*.64,x,-h]);stroke(c,'#6c675a',1,[x*.8,-h*.64,x+4,-h*.85]);
        for(let j=0;j<3&&e.available;j++)oval(c,j===1?'#d17c54':'#ae503b',x+j*1.9-1,-h+j%2*2,2,1.8);
      }
    } else if(k==='stone'){
      for(let i=0;i<5;i++){const x=-18+i*8, h=5+hash(i+70)*8;shape(c,'#71858a',[x-5,0,x-4,-h+3,x,-h,x+6,-h+3,x+8,-1]);shape(c,'#cddad5',[x-5,-h+4,x,-h-1,x+5,-h+2,x+1,-h+4]);}
    } else if(k==='scrap'||k==='cache'){
      if(k==='cache'){if(e.id==='sled-cache')crate(c,59,0,.70);else {crate(c,0,0,1.1);crate(c,20,0,.7);}}
      else{shape(c,'#6f7974',[-21,-2,-16,-15,-5,-11,3,-21,10,-18,15,-7,24,-6,19,-1]);stroke(c,'#d5d9cb',2,[-18,-9,-15,-15,-5,-11,2,-20]);stroke(c,'#a46045',3,[1,-12,7,-14,10,-9]);}
    }
  }
  function fire(c,t,s) {
    oval(c,'#665f55',0,-1,26,5);
    for(let i=0;i<10;i++){let a=i/10*TAU;oval(c,i<5?'#86908c':'#5e6c6c',Math.cos(a)*22,-1+Math.sin(a)*4,4.8,2.8,a*.1);}
    stroke(c,'#604936',5,[-17,-5,15,-1]);stroke(c,'#795339',4,[14,-7,-14,-1]);
    if(s.fuel<=0)return;
    const power=.64+Math.min(1,s.fuel/40)*.36;
    c.save();c.scale(power,power);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*2.6,beat=t*(4+i*.17)+i*2.1,h=13+((Math.sin(beat)+1)*5)+(1-Math.abs(x)/10)*17;
      const bend=Math.sin(beat*.7)*4+2;
      shape(c,['#b3482c','#d65c30','#ee7531','#fe9438'][i%4],[x-5,-4,x-6,-h*.38,x-1,-h*.68,x+bend,-h,x+bend+2,-h*.66,x+5,-h*.38,x+5,-6]);
    }
    for(let i=0;i<4;i++){const x=(i-1.5)*3.5,h=14+Math.sin(t*6+i)*4;shape(c,'#ffdc83',[x-4,-4,x-2,-h*.8,x+1,-h-3,x+2,-h*.6,x+4,-4]);}c.restore();
  }
  function collected(c,kind,x,y) {
    c.save();c.translate(x,y);
    if(kind==='wood'){
      stroke(c,'#563c33',3,[-5,4,5,-4]);
      stroke(c,'#cd996b',1.2,[-5,3,4,-4,6,-4]);
      stroke(c,'#9c7655',1.3,[-1,1,-1,-3]);
    } else if(kind==='food'){
      stroke(c,'#8a8360',1.2,[-4,3,2,-3,5,-3]);
      oval(c,'#d5865d',2,-2,1.9,1.8);oval(c,'#a84a41',4,0,1.9,1.8);
    } else if(kind==='stone'){
      shape(c,'#65777a',[-5,2,-6,-1,-1,-5,3,-4,5,1,2,3]);
      stroke(c,'#c4d7d4',1.35,[-5,-1,-1,-5,3,-4]);
    } else {
      shape(c,'#7b7770',[-5,3,-3,-4,5,-3,5,1,1,3]);
      stroke(c,'#d5c8a1',1.35,[-3,-4,5,-3,5,0]);
    }
    c.restore();
  }
  function hiker(c,t,s,v) {
    const p=s.player, action=v.action;
    const age=action?v.feedbackTime-action.started:Infinity;
    const gathering=action?.type==='gather'&&age<.76&&Math.abs(action.x-p.x)<90;
    const building=action?.details?.kind==='shelter'&&age<1.4&&Math.abs(action.x-p.x)<151;
    const direction=gathering||building?Math.sign(action.x-p.x)||p.dir:p.dir;
    const reduced=v.reducedMotion, storm=(s.blizzard||0)*(s.windSheltered?.23:1);
    const groundPhase=p.x*p.dir*.18;
    const stride=p.moving&&!reduced?Math.cos(groundPhase):0;
    const step=p.moving&&!reduced?Math.sin(groundPhase):0;
    const setDown=gathering&&!reduced?ease(age/.24)*(1-ease((age-.28)/.35)):0;
    const hoist=building&&!reduced?ease((age-.16)/.25)*(1-ease((age-.61)/.22)):0;
    const knot=building&&!reduced?ease((age-.99)/.12)*(1-ease((age-1.19)/.17)):0;
    const flinch=reduced?0:ease(p.hit/.37);
    const settling=s.resting?1:0;
    const rocking=reduced?0:Math.sin(t*2)*.43+Math.sin(t*17)*storm*.48;
    const body=rocking+setDown*10+storm*3+settling*4-flinch*2-Math.abs(step)*1.9;
    const shoulderLean=(p.moving?.12:.03)-direction*storm*.25+setDown*.48+hoist*.18+knot*.18-flinch*.25;

    c.scale(1.38,1.38);
    c.save();c.scale(direction,1);
    oval(c,'rgba(34,49,56,.28)',-2,0,18,3.4);
    function leg(x, ph, lift, back) {
      const reach=ph*(8-storm*2);
      const foot=x+reach, ankle=-3-lift*(5+storm*2);
      stroke(c,back?'#283640':'#394b50',6,[x,-18+body,x+reach*.46+lift*2,-10+body*.57,foot,ankle]);
      stroke(c,back?'#34474d':'#617472',1,[x+1,-16+body,x+reach*.46+lift*2+1,-10+body*.57]);
      c.save();c.translate(foot,ankle);c.rotate(lift*.28);
      stroke(c,'#252e32',4.1,[-2,1,3.8,1]);
      stroke(c,'#a79978',1.1,[-2,2.8,4.6,2.8]);
      c.restore();
    }
    leg(-3,-stride,Math.max(0,-step),true);
    leg(3,stride,Math.max(0,step),false);

    c.translate(0,-18+body);c.rotate(shoulderLean);c.translate(0,18);
    // The crosswind carries the scarf toward the same side of the pass in either facing.
    const scarfX=mix(-13-Math.abs(stride)*7,direction*34,storm);
    const scarfY=-31-storm*9+(reduced?0:Math.sin(t*(5+14*storm))*(1.7+3*storm));
    c.fillStyle='#61796f';c.beginPath();c.moveTo(-3,-40);
    c.quadraticCurveTo(scarfX*.58,-39-storm*5,scarfX,scarfY);
    c.lineTo(scarfX-1,scarfY+4);
    c.quadraticCurveTo(scarfX*.48,-36-storm*3,-3,-36);c.fill();
    stroke(c,'#b2b893',1,[scarfX*.81,scarfY+.2,scarfX*.94,scarfY+1.1]);
    const backHandX=-5-stride*6+setDown*12+hoist*11;
    const backHandY=-23+stride*1.8+setDown*13-hoist*18-knot*4;
    stroke(c,'#774b3a',5.7,[-4,-34,-5+setDown*6,-27,backHandX,backHandY]);
    oval(c,'#494741',backHandX,backHandY,2.25,2.1);

    shape(c,'#a95137',[-5,-39,3,-40,8,-35,6,-25,8,-18,2,-16,-8,-18,-8,-22]);
    shape(c,'#c76b42',[-4,-38,1,-40,5,-37,3,-29,3,-20,-5,-20,-5,-25]);
    stroke(c,'#efab68',1.4,[5,-36,5,-31,8,-25,8,-19]);
    shape(c,'#844c39',[-5,-24,6,-26,7,-22,-5,-20]);
    stroke(c,'#e0a06b',1.3,[-5,-36,-4,-29]);
    shape(c,'#5f6b5b',[-11,-36,-6,-38,-3,-33,-5,-22,-11,-23,-13,-28]);
    stroke(c,'#b2aa85',2,[-12,-34,-6,-34]);box(c,'#49594e',-13,-27,8,3);
    stroke(c,'#6c5943',1.3,[-7,-36,-3,-33,-2,-27]);
    c.save();
    c.translate(0,-40);c.rotate(setDown*.23+storm*.12-flinch*.22);c.translate(0,40);
    stroke(c,'#dde5d4',1,[4,-49,7,-46,9,-42]);
    shape(c,'#352f2e',[-6,-42,-1,-49,5,-48,9,-44,8,-40,5,-36,-1,-37]);
    shape(c,'#e2b289',[2,-46,7,-45,8,-43,10,-42,8,-41,8,-39,4,-38,1,-41]);
    shape(c,'#e2ba85',[-7,-43,-6,-47,-2,-51,3,-51,6,-48,8,-46,2,-46,-1,-43,-1,-40,-4,-40]);
    shape(c,'#8d5840',[-7,-45,-5,-49,-1,-51,3,-51,5,-49,-2,-48]);
    stroke(c,'#374647',2,[4,-44,8,-44]);
    c.restore();
    shape(c,'#63756c',[-5,-39,2,-40-storm*1.8,7,-38-storm*2,3,-35,-2,-36]);
    stroke(c,'#d3b889',1,[0,-38,4,-38-storm]);

    const striking=p.strike>0;
    const strikeProgress=clamp(1-p.strike/.36);
    const raising=s.ward>0;
    const armAngle=reduced?.15:mix(-1.76,1.02,ease((strikeProgress-.11)/.71));
    let handX=9-stride*5+setDown*10+hoist*7+knot*6+storm*2;
    let handY=-26-stride*2+setDown*18-hoist*19+knot*4-storm*4+flinch*2;
    if(striking){handX=9+Math.cos(armAngle)*14;handY=-33+Math.sin(armAngle)*15;}
    else if(raising){handX=13;handY=-36;}
    const elbowX=mix(3,handX,.47)-2, elbowY=mix(-33,handY,.53)+3;
    stroke(c,'#854931',6,[3,-34,elbowX,elbowY,handX,handY]);
    stroke(c,'#d78a52',2,[4,-35,elbowX+1,elbowY-1,handX-1,handY-1]);
    oval(c,'#53493c',handX,handY,2.7,2.5);
    if(striking){
      const ax=handX+Math.cos(armAngle-.25)*13, ay=handY+Math.sin(armAngle-.25)*13;
      stroke(c,'#9e7e5c',2,[handX,handY,ax,ay]);
      c.save();c.translate(ax,ay);c.rotate(armAngle);
      stroke(c,'#d7dbcb',2.65,[-1,-4,1,2,0,6]);c.restore();
      if(!reduced&&strikeProgress>.18&&strikeProgress<.8){
        c.strokeStyle='rgba(243,233,200,'+Math.sin((strikeProgress-.18)/.62*Math.PI)*.82+')';
        c.lineWidth=1.65;c.beginPath();c.arc(8,-33,26,armAngle-.72,armAngle+.12);c.stroke();
      }
    } else if(raising) {
      const flicker=reduced?0:Math.sin(t*20)*2.8;
      stroke(c,'#5d4939',2.7,[handX,handY,18,-48]);
      shape(c,'#eb8047',[14,-45,14,-51,17,-59+flicker,19,-53,22,-57,22,-47,19,-44]);
      shape(c,'#ffcf78',[16,-47,17,-54+flicker*.4,19,-51,21,-54,20,-47]);
    } else if(gathering) {
      if(age>.29&&age<.68&&!reduced)collected(c,action.details?.kind,handX+3,handY);
    } else if(!building) {
      stroke(c,'#68564b',1.65,[handX,handY,handX-4,-4]);
      stroke(c,'#a6afb0',2,[handX-3,handY-1,handX+4,handY-1,handX+6,handY+1]);
    }
    c.restore();
  }
  function wolf(c,w,t,reduced) {
    const direction=w.dir<0?-1:1;
    const stalk=w.mode==='approach', anticipating=w.mode==='windup';
    const striking=w.mode==='strike', retreating=w.mode==='retreat';
    const load=anticipating?ease(w.cue):0;
    const jump=striking?clamp(1-w.timer/.38):0;
    const spring=striking?(reduced?.83:Math.sin(jump*Math.PI)):0;
    const finish=striking?(reduced?0:ease((jump-.63)/.35)):0;
    const skid=retreating&&!reduced&&w.timer>1.48&&w.timer<=1.65?ease((w.timer-1.48)/.17):0;
    const phase=w.x*direction*(retreating?.19:.13);
    const roll=reduced?0:Math.cos(phase*2);
    const back=-load*4-finish*1.5;
    const down=load*6+finish*4-spring*10+(stalk?1.7+roll*1.2:0);
    const stretch=1-load*.09+spring*.30-finish*.08;
    const pitch=load*.17-spring*.09+finish*.21;
    c.save();c.scale(direction*1.52,1.52);
    oval(c,'rgba(23,39,48,.32)',1,0,24+spring*8,4-spring*1.2);
    if(finish>0||skid>0){
      const fan=Math.max(finish,skid);
      for(let i=0;i<9;i++){
        const x=(finish>0?1:-1)*(-7-hash(i+18)*44*fan), y=-2-hash(i+3)*12*fan;
        oval(c,'rgba(209,228,225,'+fan*(.3+hash(i)*.55)+')',x,y,1+hash(i)*2,.9,-.22);
      }
    }
    function paw(x,offset,near) {
      const shift=stalk||retreating?Math.cos(phase+offset):0;
      const lift=reduced?0:Math.max(0,Math.sin(phase+offset))*(stalk?3:5);
      const fore=x>0;
      const stride=reduced?0:shift*(stalk?7:10);
      let foot=x+stride, footY=-1-(stalk||retreating?lift:0);
      if(anticipating)foot=x+(fore?8:-4)*load;
      if(striking){
        foot=x+(fore?18:-18)*spring+(fore?9:-4)*finish+(near?2:-2);
        footY=-1-spring*(fore?12:10)+(near?0:-1.5);
      }
      const shoulder=x*stretch+back, shoulderY=-14+down+x*pitch;
      const elbow=mix(shoulder,foot,.47)+(fore?-1.5:-5.5);
      const elbowY=mix(shoulderY,footY,.61);
      stroke(c,near?'#394a55':'#263846',near?3.6:3.1,[shoulder,shoulderY,elbow,elbowY,foot,footY,foot+3,footY-.15]);
      if(near)stroke(c,'#627274',.8,[elbow+.4,elbowY,foot+.6,footY-.3,foot+2,footY-.35]);
    }
    paw(-11,0,false);paw(11,Math.PI,false);
    paw(-12,Math.PI,true);paw(10,0,true);

    c.save();c.translate(back,down);c.rotate(pitch);c.scale(stretch,1);
    const tail=load*-4+spring*5+finish*8+(reduced?0:Math.sin(t*8)*1.4);
    shape(c,'#384954',[-15,-21,-22,-20,-29,-17+tail*.65,-35,-10+tail,-29,-11+tail,-21,-14,-17,-13]);
    stroke(c,'#6e7c7e',1,[-17,-21,-24,-19,-33,-12+tail]);
    shape(c,'#33434e',[-23,-16,-17,-23,-8,-23,0,-21,10,-24,16,-29,21,-25,19,-17,13,-13,5,-10,-8,-12,-14,-13,-18,-10]);
    shape(c,'#67777a',[-22,-19,-17,-23,-8,-24,1,-22,11,-25,15,-30,16,-25,12,-20,7,-18,-6,-19,-14,-18,-19,-19]);
    stroke(c,'#7d9092',.95,[-22,-19,-16,-24,-8,-25,1,-23,11,-26]);
    stroke(c,'#203542',1,[9,-18,6,-15,2,-15,0,-12]);

    c.save();c.translate(13,-22);c.rotate(load*.23-spring*.04+(retreating?-.12:0));
    const jaw=load*1.8+spring*4;
    shape(c,'#394d58',[-4,-2,3,-7,8,-5,15,-3,21,3,20,8,12,9,6,6,2,9,-4,10]);
    shape(c,'#33434e',[0,-4,2-load*5,-12+load*4,5,-7,10-load*4,-10+load*3,10,-3]);
    shape(c,'#80908d',[1,0,5,-4,8,-2,13,2,10,2,7,1]);
    if(anticipating||striking){
      shape(c,'#26313c',[7,6,21,7,15,10+jaw,9,8+jaw]);
      shape(c,'#e8d7b3',[12,6,14,6.3,13,8.8,17,7,19,7,17,9.1]);
      stroke(c,'#627179',1,[9,8+jaw,15,10+jaw,19,8+jaw*.64]);
    }
    const intent=anticipating||striking;
    oval(c,intent?'#ffc578':'#eeb768',9,0,intent?2.1:1.45,intent?1.35:1.05);
    stroke(c,'#aab4ab',.82,[10,3,15,5,19,5]);
    box(c,'#182a38',18,4,3,2);
    c.restore();c.restore();

    if(anticipating){
      stroke(c,'#ef9970',1.7,[12,-45,18,-40,24,-45]);
      const width=4+load*5;
      stroke(c,'rgba(251,187,118,'+(.42+load*.53)+')',1.25,[18-width,-51,18,-48,18+width,-51]);
    }
    if(striking&&!reduced&&spring>.15){
      c.strokeStyle='rgba(245,199,148,'+spring*.42+')';
      c.lineWidth=1.2;c.beginPath();c.moveTo(-43,-16);c.lineTo(-25,-18);c.moveTo(-44,-8);c.lineTo(-33,-9);c.stroke();
    }
    c.restore();
  }
  function draw(c,v) {
    const s=v.state, ground=window.EmberLand.ground;
    const drawAt=(x,fn)=>{const sx=x-v.camera;if(sx < -135 || sx>1415)return;c.save();c.translate(sx,ground(x));fn();c.restore();};
    landmarks(c,v,drawAt);
    for(const e of s.entities){if(e.active===false&&e.kind!=='food')continue;drawAt(e.x,()=>{
      switch(e.kind){
        case 'hut': hut(c,v.time,s); break;
        case 'beacon': relay(c,v.time,s); break;
        case 'shelter': {
          const age = v.reducedMotion ? Infinity : EmberFeedback.age('shelter',v.feedbackTime);
          windbreak(c,age,v.time); break;
        }
        case 'fire': fire(c,v.time,s); break;
        default: c.scale(1.16,1.16); resource(c,e,v.time);
      }
    });}
    for(const w of s.wolves)drawAt(w.x,()=>wolf(c,w,v.time,v.reducedMotion));
    drawAt(s.player.x,()=>hiker(c,v.time,s,v));
  }
  return {draw};
})();
