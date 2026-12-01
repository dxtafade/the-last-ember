(() => {
  "use strict";

  const WIDTH = 1280;
  const HEIGHT = 720;
  const START_CAMERA = 640;

  function random(seed) {
    const value = Math.sin(seed * 78.233 + 0.41) * 43758.5453;
    return value - Math.floor(value);
  }

  function tone(night, day, light) {
    const components = [16, 8, 0].map(shift => {
      const dark = night >> shift & 255;
      const bright = day >> shift & 255;
      return Math.round(dark + (bright - dark) * light);
    });
    return `rgb(${components.join(",")})`;
  }

  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(points[i], points[i + 1]);
    }
    ctx.closePath();
  }

  function polygon(ctx, points, fill) {
    trace(ctx, points);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function stroke(ctx, points, fill, width = 1) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) {
      ctx.lineTo(points[i], points[i + 1]);
    }
    ctx.strokeStyle = fill;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ground(x) {
    const shelf = Math.exp(-Math.pow((x - 2315) / 193, 4));
    return 546 + 7 * Math.sin(x * 0.009) + 5 * Math.cos(x * 0.023) - 34 * shelf;
  }

  const far = [-400,304,-296,280,-210,296,-127,250,-61,274,4,259,65,310,133,261,191,220,224,241,265,190,297,214,329,209,386,274,429,253,493,278,560,197,603,216,657,178,710,235,761,253,822,221,873,247,942,187,986,204,1018,160,1072,226,1121,247,1175,218,1205,235,1244,201,1297,255,1349,270,1412,226,1470,255,1531,229,1604,282,1690,264,1810,309,1810,477,-400,477];
  const massif = [-420,410,-280,336,-202,312,-150,266,-124,282,-76,273,-39,287,16,245,47,271,110,297,148,258,186,245,229,185,259,218,280,224,311,270,386,300,413,284,448,263,475,270,497,237,524,222,565,169,582,173,623,129,638,141,654,126,683,163,706,173,744,229,766,224,797,269,844,284,875,330,926,315,957,330,987,292,1024,269,1053,226,1071,232,1104,202,1133,225,1174,281,1231,298,1267,340,1317,310,1357,274,1392,288,1431,260,1520,330,1607,293,1780,366,1780,507,-420,507];
  const faces = [
    [0,[-76,273,-39,287,16,245,47,271,110,297,166,348,91,352,25,312,-25,323]],
    [0,[229,185,259,218,280,224,311,270,386,300,423,365,349,341,313,307,254,293,251,260,225,241]],
    [2,[229,185,225,241,251,260,215,267,196,309,154,304,114,330,148,258,186,245]],
    [0,[654,126,683,163,706,173,744,229,766,224,797,269,844,284,875,330,802,308,773,278,719,261,706,230,678,227,659,193,650,176,628,168]],
    [2,[623,129,638,141,654,126,628,168,650,176,610,175,591,215,567,211,537,258,509,260,469,306,413,313,386,300,413,284,448,263,475,270,497,237,524,222,565,169,582,173]],
    [1,[650,176,669,198,678,227,706,230,719,261,773,278,802,308,875,330,903,365,795,368,741,343,688,312,652,270,633,239,602,238,610,175]],
    [3,[610,175,602,238,583,258,564,251,554,278,524,290,498,319,461,327,417,375,356,367,386,354,413,313,469,306,509,260,537,258,567,211,591,215]],
    [2,[1104,202,1094,255,1066,264,1044,296,989,332,957,330,987,292,1024,269,1053,226,1071,232]],
    [0,[1104,202,1133,225,1174,281,1231,298,1267,340,1325,383,1258,385,1191,348,1158,331,1135,282,1112,278,1094,255]]
  ];
  const talus = [
    [0,[228,196,228,219,211,249,220,246,217,272,200,282,180,322,191,285,164,297,184,266,191,248]],
    [1,[231,200,246,224,248,239,276,263,288,294,309,311,277,298,268,275,249,262,244,237]],
    [0,[248,251,265,282,281,295,274,296,297,324,340,351,300,339,274,318,261,286]],
    [3,[215,271,224,276,195,326,178,333,189,311]],
    [2,[229,217,227,242,212,256,220,230]],
    [1,[267,209,278,222,270,226,306,253,320,279,353,300,343,303,309,287,292,259,279,251,260,234]],
    [2,[631,155,622,189,631,202,631,218,660,252,663,276,705,315,680,310,670,289,644,272,640,246,624,235,615,206]],
    [2,[654,137,679,168,700,179,716,207,736,225,716,217,703,205,693,185,674,175]],
    [0,[664,153,664,172,694,196,698,223,738,259,755,281,722,273,703,253,684,238,680,215,668,198,650,180]],
    [0,[629,179,624,201,611,224,616,234,596,264,589,287,563,308,572,289,557,294,578,272,595,237,587,246,601,212,600,203]],
    [0,[570,181,578,180,563,209,558,229,540,242,518,282,499,301,505,285,469,310,495,279,516,263,520,247,548,219]],
    [1,[619,235,639,248,642,274,669,294,685,323,733,352,709,351,677,332,653,303,632,294,620,273,613,260]],
    [1,[656,278,681,302,686,315,719,328,745,354,727,352,704,336,681,329,672,318]],
    [1,[744,237,768,251,783,270,811,282,826,300,791,288,770,271,763,258,737,253]],
    [1,[714,338,755,350,782,364,815,364,858,383,793,375,763,366,736,365]],
    [0,[573,263,566,292,539,312,514,349,517,331,490,351,463,365,486,339,508,329,529,305,539,294,558,283]],
    [2,[574,189,570,209,576,207,563,230,540,251,549,229,562,215]],
    [2,[607,187,604,215,591,223,581,243,569,247,579,227,590,220,592,205]],
    [2,[589,263,583,290,569,307,548,314,560,300,575,291]],
    [2,[607,265,621,284,629,307,655,327,673,352,648,336,617,323,614,309,599,285]],
    [3,[503,279,486,305,454,313,427,336,402,343,419,326,449,305]],
    [3,[513,314,499,337,478,353,447,367,431,368,459,351,481,336]],
    [3,[582,315,576,343,555,354,546,371,517,382,529,366,548,350,551,334]],
    [2,[1104,213,1112,242,1134,263,1147,289,1186,311,1202,337,1178,326,1158,305,1125,287,1113,262,1099,248]],
    [0,[1098,220,1091,261,1076,288,1059,296,1041,327,1010,345,1026,320,1037,311,1048,288,1071,273,1078,247]],
    [1,[1114,255,1124,269,1135,282,1128,285,1142,309,1178,333,1200,351,1161,337,1138,317,1120,307,1116,283]],
    [0,[1063,277,1054,299,1032,314,1014,332,979,345,1007,325,1018,307,1037,300]]
  ];
  const treeGroups = [
    { factor: 0.25, base: 455, height: 36, left: -485, right: 2060, spacing: 8, seed: 32, night: 0x344f5c, day: 0x7ba1a2 },
    { factor: 0.39, base: 482, height: 52, left: -585, right: 2130, spacing: 11, seed: 81, night: 0x203944, day: 0x4c7779 },
    { factor: 0.56, base: 517, height: 89, left: -655, right: 2240, spacing: 17, seed: 127, night: 0x132b33, day: 0x31565a }
  ];
  const nearTrees = [[21,173],[181,155],[216,98],[351,126],[479,188],[525,107],[652,229],[674,151],[785,122],[901,159],[935,103],[1027,83],[1497,117],[1570,182],[1652,99],[1738,205],[1776,143],[1875,100],[2006,170],[2040,115],[2167,97],[2504,157],[2568,212],[2695,92],[2730,152],[2844,124],[2979,210]];

  function pine(ctx, x, y, height, seed, dark, snow) {
    const spread = height * (0.15 + random(seed + 6) * 0.09);
    const bend = (random(seed + 1) - 0.5) * spread * 0.28;
    const tip = x + bend;
    const trunk = Math.max(1, height * 0.019);
    polygon(ctx, [x-trunk,y,x+trunk,y,tip+trunk/2,y-height,tip-trunk/2,y-height], dark);
    const levels = height > 65 ? 9 : 5;
    const needles = [];
    for (let side = -1; side < 2; side += 2) {
      const branches = [tip,y-height];
      for (let i = 0; i < levels; i++) {
        const t = (i + 1) / (levels + 1);
        const s = spread * t * (0.65 + random(seed + i * 19 + side * 5) * 0.55) * side;
        const bx = x + bend * (1 - t);
        const by = y - height + t * height * 0.82;
        branches.push(bx+s*0.69,by+height*0.024,bx+s,by+height*0.07,bx+s*0.64,by+height*0.06);
        if (snow && i > 0) needles.push([bx,by-height*0.03,bx+s*0.52,by+height*0.001,bx+s*0.88,by+height*0.044,bx+s*0.61,by+height*0.032,bx+s*0.25,by+height*0.013]);
      }
      branches.push(x,y-height*0.13);
      polygon(ctx, branches, dark);
    }
    for (const needle of needles) polygon(ctx, needle, snow);
  }

  function spruce(ctx, x, y, h, seed, light) {
    const bark = tone(0x283837,0x484c3e,light);
    const dark = tone(0x11262b,0x233c3b,light);
    const spruceLight = tone(0x233e42,0x3e5b52,light);
    const frost = tone(0x547178,0x92afa9,light);
    const snow = tone(0x809496,0xcbd7ca,light);
    const crown = y - h;
    const bend = (random(seed + 73) - 0.5) * h * 0.075;
    const base = h * (0.2 + random(seed + 4) * 0.10);
    polygon(ctx,[x-h*.018,y+3,x+h*.028,y+2,x+h*.012,y-h*.24,x+bend,crown+1,x+bend-h*.013,crown+h*.09],bark);
    stroke(ctx,[x-h*.017,y,x-h*.006,y-h*.18,x+bend*.45,y-h*.65],spruceLight,1.25);
    for (let i = 10; i >= 0; i--) {
      const t = (i + 0.4) / 12;
      const tY = crown + t * h * 0.91;
      const tX = x + bend * (1 - t) * (1 - t);
      const span = base * Math.pow(t,0.79);
      for (const side of [-1,1]) {
        const id = seed + i * 93 + side * 17;
        const length = span * (0.55 + random(id) * 0.56) * side;
        const yOff = tY + (random(id + 2) - 0.55) * h * 0.067;
        const sag = h * (0.026 + random(id + 87) * 0.058);
        const thickness = Math.min(h * 0.057,h * 0.013 + Math.abs(length) * 0.17);
        polygon(ctx,[
          tX-side*thickness*.15,yOff-thickness*.66,
          tX+length*.17,yOff-thickness*.79,
          tX+length*.39,yOff+sag*.17-thickness*.49,
          tX+length*.57,yOff+sag*.38-thickness*.23,
          tX+length*.77,yOff+sag*.65-thickness*.42,
          tX+length*.88,yOff+sag*.83-thickness*.2,
          tX+length,yOff+sag,
          tX+length*.92,yOff+sag+thickness*.31,
          tX+length*.63,yOff+sag*.78+thickness*.27,
          tX+length*.60,yOff+sag*.91+thickness*.53,
          tX+length*.42,yOff+sag*.58+thickness*.51,
          tX+length*.24,yOff+sag*.76+thickness*.39,
          tX-side*thickness*.16,yOff+sag*.38+thickness*.3
        ], i%3===2 ? spruceLight : dark);
        if (i > 1 && random(id + 13) > 0.16) {
          const cover = length * (0.63 + random(id + 41) * 0.29);
          polygon(ctx,[
            tX+cover*.06,yOff-thickness*.77,
            tX+cover*.28,yOff-thickness*1.1,
            tX+cover*.44,yOff-thickness*.56,
            tX+cover*.65,yOff+sag*.24-thickness*.49,
            tX+cover*.8,yOff+sag*.31-thickness*.57,
            tX+cover,yOff+sag*.64,
            tX+cover*.82,yOff+sag*.69,
            tX+cover*.61,yOff+sag*.53-thickness*.19,
            tX+cover*.48,yOff+sag*.4,
            tX+cover*.26,yOff+sag*.19,
            tX+cover*.12,yOff-thickness*.19
          ], side < 0 || i%4===0 ? snow : frost);
          if (i > 5) stroke(ctx,[tX+length*.55,yOff+sag*.57,tX+length*.78,yOff+sag*.87,tX+length*.85,yOff+sag+thickness*.55],dark,0.9);
        }
      }
    }
    polygon(ctx,[x+bend,crown-h*.014,x+bend+h*.014,crown+h*.05,x+bend+h*.028,crown+h*.102,x+bend+h*.011,crown+h*.095,x+bend,crown+h*.145,x+bend-h*.026,crown+h*.11,x+bend-h*.01,crown+h*.047],dark);
  }

  function sky(ctx, view) {
    const { light, time } = view;
    const gradient = ctx.createLinearGradient(0,0,0,526);
    const transition = Math.sin(light * Math.PI);
    gradient.addColorStop(0,tone(0x09192a,0x2b5065,light));
    gradient.addColorStop(0.44,tone(0x213d50,0x729eaf,light));
    gradient.addColorStop(0.78,tone(0x526873,0xc2d6d3,light));
    gradient.addColorStop(1,tone(0x73888c,0xe0dfcf,light));
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    const moonX = 922 - (view.camera - START_CAMERA) * 0.035;
    const glow = ctx.createRadialGradient(moonX,124,0,moonX,124,260);
    glow.addColorStop(0,tone(0x779597,0xe1ddbd,light));
    glow.addColorStop(0.24,tone(0x5e7984,0xc0cdb6,light));
    glow.addColorStop(1,"rgba(142,154,145,0)");
    ctx.globalAlpha = 0.21 + transition * 0.21;
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,WIDTH,475);
    ctx.globalAlpha = (1 - light) * 0.75;
    ctx.fillStyle = "#e1dfc0";
    for (let i = 0; i < 145; i++) {
      const x = random(i + 14) * WIDTH;
      const y = random(i + 107) * 287;
      const r = 0.4 + random(i * 5 + 713) * 1.05;
      ctx.globalAlpha = (1 - light) * (0.35 + 0.25 * Math.sin((view.reducedMotion ? 0 : time) * 0.45 + i));
      ctx.fillRect(x,y,r,r);
    }
    ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.84 - light * 0.17;
    ctx.fillStyle = tone(0xffe4ba,0xf8eac9,light);
    ctx.beginPath();
    ctx.arc(moonX,124,22,0,Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = (1-light)*0.14;
    ctx.fillStyle = "#626f73";
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      const angle = random(i + 1) * Math.PI * 2;
      const radius = random(i + 73) * 14;
      ctx.arc(moonX + Math.cos(angle)*radius,124 + Math.sin(angle)*radius,1+random(i+47)*4,0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  let mountainCache;
  let mountainLight = -1;

  function massifPrint(ctx, l) {
    const glacier = ctx.createLinearGradient(0,135,0,460);
    glacier.addColorStop(0,tone(0x7d8e99,0xdce1d5,l));
    glacier.addColorStop(0.42,tone(0x5a7786,0xa9c6cd,l));
    glacier.addColorStop(1,tone(0x526d78,0xa4bec3,l));
    polygon(ctx,massif,glacier);
    const shades = [
      tone(0x456275,0x83a4af,l),
      tone(0x68808e,0xadc7c9,l),
      tone(0x9dabaf,0xe5e8d8,l),
      tone(0x728b94,0xc3d5d2,l)
    ];
    for (const [lit,points] of faces) polygon(ctx,points,shades[lit]);
    for (const [lit,points] of talus) polygon(ctx,points,shades[lit]);

    ctx.save();
    trace(ctx,massif);
    ctx.clip();
    const salt = tone(0xaeafa7,0xeff0dc,l);
    const granite = tone(0x2d4b5c,0x638895,l);
    for (let i = 0; i < 440; i++) {
      const x = -165 + random(i * 13 + 83) * 1575;
      const y = 149 + random(i * 47 + 18) * 278;
      const span = 2 + random(i * 14 + 97) * (Math.abs(x-640)<260 ? 28 : 16);
      const west = (x < 228 || (x > 360 && x < 620) || (x > 985 && x < 1101)) ? -1 : 1;
      const fall = span * (0.29 + random(i * 7 + 61) * 0.93);
      ctx.globalAlpha = 0.10 + random(i+781)*0.21;
      stroke(ctx,[x,y,x+span*.39*west,y+fall*.32,x+span*.65*west,y+fall*.38,x+span*west,y+fall],i%3 ? salt : granite,0.34+random(i*3)*1.12);
    }
    ctx.globalAlpha = 0.31;
    for (let i = 0; i < 38; i++) {
      const x = 402 + random(i * 8 + 7) * 392;
      const y = 333 + random(i * 5 + 31) * 66;
      const span = 4 + random(i * 3 + 43) * 17;
      stroke(ctx,[x,y,x+span*.32,y-1.7,x+span*.58,y-4,x+span,y-4.7],granite,0.62);
    }
    ctx.restore();
  }

  function ridges(ctx, view) {
    const travel = view.camera - START_CAMERA;
    const l = view.light;
    ctx.save();
    ctx.translate(-travel * 0.08,0);
    const distant = ctx.createLinearGradient(0,155,0,355);
    distant.addColorStop(0,tone(0x65818f,0xc4d4d4,l));
    distant.addColorStop(1,tone(0x385666,0x90b2bb,l));
    polygon(ctx,far,distant);
    ctx.restore();
    ctx.save();
    ctx.translate(-travel * 0.14,0);
    const printLight = Math.round(l * 36) / 36;
    if (typeof document === "undefined") {
      massifPrint(ctx,printLight);
    } else {
      if (!mountainCache) {
        mountainCache = document.createElement("canvas");
        mountainCache.width = 2220;
        mountainCache.height = 520;
      }
      if (printLight !== mountainLight) {
        const paint = mountainCache.getContext("2d");
        paint.clearRect(0,0,mountainCache.width,mountainCache.height);
        paint.save();
        paint.translate(430,0);
        massifPrint(paint,printLight);
        paint.restore();
        mountainLight = printLight;
      }
      ctx.drawImage(mountainCache,-430,0);
    }
    ctx.restore();

    ctx.save();
    ctx.translate(-travel * 0.22,0);
    polygon(ctx,[-525,433,-420,390,-292,385,-211,357,-143,363,-82,342,16,388,118,418,217,432,321,418,423,429,527,452,603,458,683,448,779,449,878,423,974,394,1073,389,1131,354,1212,365,1280,345,1362,373,1489,380,1611,411,1850,434,1850,568,-525,568],tone(0x42616d,0x84acb0,l));
    polygon(ctx,[1280,345,1241,369,1193,371,1151,396,1120,401,1059,434,998,439,1044,409,1085,404,1147,369,1212,365],tone(0x4c6976,0x99bdbd,l));
    polygon(ctx,[1133,356,1125,370,1097,383,1051,387,996,417,954,421,976,395,1073,389],tone(0x5b737c,0xb4caca,l));
    polygon(ctx,[-82,342,-56,360,-12,388,54,405,113,432,151,447,221,458,152,463,96,445,38,425,-7,419,-44,394,-68,366],tone(0x4c6976,0x9bbdba,l));
    ctx.restore();
  }

  function valley(ctx, view) {
    const travel = view.camera - START_CAMERA;
    const l = view.light;
    for (const group of treeGroups) {
      ctx.save();
      ctx.translate(-travel * group.factor,0);
      const shade = tone(group.night,group.day,l);
      const horizon = x => group.base - (group.base - 373) * (0.16 + 0.67 * Math.min(1,Math.abs((x - 677) / 850)) + 0.102 * Math.sin(x * 0.011 + group.seed));
      const land = [];
      for (let x = group.left; x <= group.right; x += group.spacing) land.push(x,horizon(x));
      land.push(group.right,578,group.left,578);
      polygon(ctx,land,shade);
      for (let x = group.left; x < group.right; x += group.spacing) {
        if (x - travel * group.factor < -100 || x - travel * group.factor > WIDTH + 100) continue;
        const size = group.height * (0.27 + random(x * 5 + group.seed) * 0.78);
        pine(ctx,x + random(x + 49) * 7,horizon(x) + 4,size,x + group.seed,shade,null);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(-travel * 0.43,0);
    const tarn = [152,550,188,535,209,525,221,515,271,508,305,500,288,493,328,484,380,480,407,475,490,474,545,467,606,469,666,465,732,466,784,469,862,472,928,476,946,484,929,489,877,492,920,500,977,502,1024,515,1081,517,1126,529,1188,535,1244,555,1301,578,144,578];
    const tarnGradient = ctx.createLinearGradient(0,465,0,565);
    tarnGradient.addColorStop(0,tone(0x304e5b,0x7ca5a8,l));
    tarnGradient.addColorStop(0.35,tone(0x506e79,0x9ebdbd,l));
    tarnGradient.addColorStop(1,tone(0x607b88,0xb2c8c7,l));
    polygon(ctx,tarn,tarnGradient);
    trace(ctx,tarn);
    ctx.clip();
    const ice = tone(0xabc0bd,0xe5dfcb,l);
    const opal = tone(0x7093a1,0xb0c9c9,l);
    const blue = tone(0x254757,0x58828b,l);
    polygon(ctx,[375,469,533,461,643,468,675,477,597,482,575,489,470,492,430,505,379,508,364,515,252,522,211,520],blue);
    polygon(ctx,[762,468,829,468,913,463,961,476,905,479,868,487,816,483,783,478],blue);
    polygon(ctx,[927,483,961,484,940,490,997,498,1041,512,1094,519,1090,529,1046,530,1003,520,975,518,938,511,897,511,916,502,865,497],blue);
    polygon(ctx,[165,560,279,526,351,522,368,510,412,505,475,507,488,516,448,522,397,526,372,545,304,552,253,568],opal);
    polygon(ctx,[437,561,514,534,579,529,611,514,676,511,724,514,776,509,811,515,804,524,761,533,667,537,602,554,545,562],opal);
    polygon(ctx,[781,493,855,488,873,493,865,498,831,498,816,505,782,504,765,498],opal);
    for (let i = 0; i < 83; i++) {
      const y = 474 + random(i * 15 + 76) * 87;
      const x = 178 + random(i * 31) * 1060;
      const span = 3 + random(i * 35 + 1) * (12 + (y - 472) * 0.9);
      ctx.globalAlpha = 0.12 + random(i + 62) * 0.34;
      stroke(ctx,[x,y,x+span*.38,y-0.4,x+span*.71,y+0.6,x+span,y+0.2],i%4 ? ice : blue,0.44+random(i+46)*1.2);
    }
    ctx.globalAlpha = 0.53;
    stroke(ctx,[315,529,378,523,434,522,489,512,502,509,560,505,586,506,624,503,699,503],ice,0.8);
    stroke(ctx,[878,518,925,516,949,522,958,528,987,527,1015,531,1040,531],ice,0.65);
    stroke(ctx,[791,524,804,530,830,533,865,532,903,537,968,538,1004,543],blue,0.7);
    ctx.restore();

    ctx.save();
    ctx.translate(-travel * 0.43,0);
    const bank = tone(0x243e46,0x4c7473,l);
    const silt = tone(0x677f84,0xb6c8c2,l);
    polygon(ctx,[282,492,326,480,386,477,412,473,494,471,517,474,492,478,426,481,402,487,362,488,339,493],silt);
    polygon(ctx,[263,500,279,492,330,484,385,479,413,477,454,477,426,481,400,482,366,486,352,490,312,492,289,498],bank);
    polygon(ctx,[767,470,822,467,853,462,877,465,905,462,940,469,936,475,903,477,864,474,827,475],silt);
    polygon(ctx,[785,470,823,467,851,465,895,464,918,467,938,470,901,470,888,473,854,471],bank);
    polygon(ctx,[885,492,925,484,957,482,986,484,1021,491,1030,500,1002,499,976,497,933,498,915,495],silt);
    polygon(ctx,[899,491,928,483,956,480,984,485,1013,490,999,495,983,493,943,495,930,491],bank);
    for (const [x,y,seed] of [[317,487,709],[351,484,514],[392,479,18],[860,469,614],[905,470,789],[952,488,363],[992,493,916]]) {
      for (let j=0;j<4;j++) {
        const size = 5 + random(seed+j*9)*17;
        pine(ctx,x+j*7,y+j*.15,size,seed+j*79,bank,null);
        ctx.globalAlpha = 0.14;
        polygon(ctx,[x+j*7-2,y+5,x+j*7+2,y+5,x+j*7+1,y+size*.68,x+j*7-.6,y+size],bank);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  function ledge(ctx, view) {
    const l = view.light;
    const left = Math.floor(view.camera / 8) * 8 - 80;
    const right = left + WIDTH + 170;
    const top = [];
    const lower = [];
    for (let x = left; x < right; x += 8) {
      const ridge = ground(x);
      top.push(x-view.camera,ridge);
      lower.push(x-view.camera,ridge + 21 + 6 * Math.sin(x * 0.032) + 3 * Math.cos(x * 0.15) + random(x) * 6);
    }
    const last = top[top.length - 2];
    const first = top[0];
    const granite = ctx.createLinearGradient(0,550,0,740);
    granite.addColorStop(0,tone(0x263840,0x556569,l));
    granite.addColorStop(1,tone(0x19292f,0x34464b,l));
    polygon(ctx,[...top,last,HEIGHT,first,HEIGHT],granite);
    const facets = [tone(0x303d41,0x656d6d,l),tone(0x293b43,0x566970,l),tone(0x3e4c51,0x6f7f80,l),tone(0x1b2b33,0x344950,l)];
    for (let x = Math.floor(left / 69) * 69; x < right; x += 69) {
      const sx = x - view.camera;
      const y = ground(x);
      const shift = (random(x + 7) - 0.5) * 63;
      const rise = random(x + 31) * 44;
      const facing = facets[Math.floor(random(x + 7) * facets.length)];
      polygon(ctx,[sx-9,y+17,sx+53,y+27,sx+39+shift,y+47+rise,sx+65,y+82+rise,sx+29+shift,HEIGHT,sx+shift-14,HEIGHT,sx+shift-8,y+57+rise],facing);
      polygon(ctx,[sx-9,y+20,sx+15,y+22,sx+31+shift,y+45+rise,sx+23+shift,y+59+rise,sx+20+shift,HEIGHT,sx+shift-14,HEIGHT,sx+shift-8,y+57+rise],facets[3]);
      stroke(ctx,[sx+16,y+29,sx+20+shift,y+46+rise,sx+14+shift,y+78+rise,sx+26+shift,y+104+rise],facets[2],1.1);
      stroke(ctx,[sx+34+shift,y+66+rise,sx+69,y+53+rise,sx+88,y+58+rise],facets[3],0.9);
      for (let k=0;k<6;k++) {
        const h = y + 37 + random(x + k * 29) * 94;
        const a = sx - 8 + random(x + k * 12) * 72;
        const run = 7 + random(x + k * 48) * 17;
        ctx.globalAlpha = 0.38;
        stroke(ctx,[a,h,a+run*.42,h-2,a+run,h-4],k%3 ? facets[2] : facets[3],.72);
      }
      ctx.globalAlpha = 1;
    }
    const bank = [];
    for (let i = lower.length - 2; i >= 0; i -= 2) bank.push(lower[i],lower[i + 1]);
    const snow = tone(0xa9b7b5,0xe3e5d7,l);
    const sastrugi = tone(0x7d9a9f,0xbbd0cb,l);
    const shade = tone(0x6e8b93,0xa7bdbe,l);
    polygon(ctx,[...top,...bank],sastrugi);
    const upperSnow = [];
    for (let x = right - 8; x >= left; x -= 8) {
      upperSnow.push(x - view.camera,ground(x) + 10 + 4 * Math.sin(x * .051) + 2 * Math.cos(x * .32));
    }
    polygon(ctx,[...top,...upperSnow],snow);
    stroke(ctx,top,tone(0xbac5bc,0xf0eee0,l),1.05);
    for (let x = Math.floor(left / 11) * 11; x < right; x += 11) {
      const sx = x-view.camera;
      const y = ground(x) + 2 + random(x + 42) * 15;
      const len = 3 + random(x * 29) * 19;
      stroke(ctx,[sx,y,sx+len*.32,y+.85,sx+len*0.57,y-0.3,sx+len,y+1.05],random(x + 37) > 0.47 ? shade : snow,0.52+random(x+4)*0.8);
    }
    for (let x = Math.floor(left / 63) * 63; x < right; x += 63) {
      const sx = x-view.camera;
      const y = ground(x);
      const len = 12 + 17 * random(x*19);
      polygon(ctx,[sx,y+8,sx+len*.35,y+4,sx+len*.74,y+5,sx+len,y+9,sx+len*.53,y+8],sastrugi);
    }
  }

  function trailTrees(ctx, view) {
    const { camera, light } = view;
    const shade = tone(0x29454c,0x72999a,light);
    for (const [x,h] of nearTrees) {
      const sx = x-camera;
      if (sx < -100 || sx > WIDTH+100) continue;
      const y = ground(x);
      polygon(ctx,[sx-18,y+2,sx-9,y-2,sx-2,y-4,sx+7,y-3,sx+h*.22,y+7,sx+h*.12,y+8,sx+4,y+5],shade);
      spruce(ctx,sx,y+2,h,x,light);
    }
  }

  function background(ctx, view) {
    sky(ctx,view);
    window.EmberEffects?.sky?.(ctx,view);
    ridges(ctx,view);
    valley(ctx,view);
    ledge(ctx,view);
    trailTrees(ctx,view);
  }

  function foreground(ctx, view) {
    const { camera, light } = view;
    const snow = tone(0x688286,0xb9ccc2,light);
    const rock = tone(0x35464a,0x6c7a78,light);
    const muted = tone(0x647067,0x8f9990,light);
    const grass = tone(0x776d52,0xab9368,light);
    const left = Math.floor(camera/37)*37;
    for (let x = left; x < camera+WIDTH+45; x += 37) {
      if (random(x+25) < 0.34) continue;
      const worldX = x+random(x+8)*21;
      if (view.state?.entities?.some(item => Math.abs(item.x-worldX)<26)) continue;
      const sx = worldX-camera;
      const y = ground(worldX)+random(x+61)*7+5;
      const h = 2+random(x*15)*13;
      if (random(x+51) > 0.65) {
        polygon(ctx,[sx-h,y,sx-h*0.1,y-h,sx+h*0.57,y-h*0.77,sx+h,y-1,sx+h*0.65,y+2],rock);
        polygon(ctx,[sx-h*0.97,y-1,sx-h*.35,y-h*.11,sx+h*.18,y-h*.38,sx+h*.13,y-h*.82,sx+h*.54,y-h*.78,sx+h,y-1,sx+h*.65,y+2],muted);
        polygon(ctx,[sx-h*0.65,y-h*0.36,sx-h*0.1,y-h,sx+h*0.57,y-h*0.77,sx+h*0.71,y-h*0.41,sx+h*0.11,y-h*0.58],snow);
      } else {
        stroke(ctx,[sx-5,y-h*.78,sx-1,y-h*.35,sx,y,sx+1,y-h*.47,sx+5,y-h*.82,sx+3,y-h*.46,sx+2,y,sx+8,y-h*.6],grass,0.85);
      }
    }
  }

  window.EmberLand = { ground, background, foreground };
})();
