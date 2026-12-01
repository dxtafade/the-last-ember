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
  const nearTrees = [[21,173],[181,155],[216,98],[351,126],[479,188],[525,107],[645,194],[684,93],[785,122],[921,139],[958,86],[1027,83],[1497,117],[1570,182],[1652,99],[1738,205],[1776,143],[1875,100],[2006,170],[2040,115],[2167,97],[2504,145],[2568,164],[2689,65],[2979,116]];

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

  const westWall = [-160,448,-64,414,18,425,84,393,119,399,177,364,227,373,276,338,335,355,371,325,413,337,458,320,500,344,546,348,570,374,612,386,629,415,661,435,702,444,740,495,755,550,-160,550];
  const eastWall = [700,545,731,490,782,473,802,435,858,416,891,382,925,391,954,359,988,363,1021,348,1056,369,1109,385,1153,436,1158,551];

  function etchedRock(ctx, outline, left, span, top, seed, l) {
    const shade = tone(0x28414d,0x5e7e85,l);
    const highlight = tone(0x8aa4a5,0xc5d2cb,l);
    const gradient = ctx.createLinearGradient(0,top,0,530);
    gradient.addColorStop(0,tone(0x62828a,0x8faeb0,l));
    gradient.addColorStop(1,tone(0x213d48,0x4e6e76,l));
    polygon(ctx,outline,gradient);
    ctx.save();
    trace(ctx,outline);
    ctx.clip();
    for (let i = 0; i < 57; i++) {
      const id = seed + i * 67;
      const x = left + random(id) * span;
      const y = top + random(id + 17) * (550 - top);
      const run = 12 + random(id + 7) * 111;
      const dip = 4 + run * .19;
      ctx.globalAlpha = 0.14 + random(id + 3) * .35;
      stroke(ctx,[x,y,x+run*.26,y+dip*.31,x+run*.42,y+dip*.8,x+run*.8,y+dip*.82,x+run,y+dip],i%3 ? highlight : shade,0.45+random(id+8)*2);
    }
    ctx.restore();
  }

  function icefall(ctx, x, y, width, drop, seed, l) {
    const deep = tone(0x3c657b,0x78acb8,l);
    const turquoise = tone(0x5b899b,0x9dc6c9,l);
    const frost = tone(0x829fa9,0xc7dbd5,l);
    const light = tone(0xc2cdc4,0xe3e9d8,l);
    ctx.save();
    ctx.translate(x,y);
    const ice = [0,0,width*.23,-7,width*.53,-2,width*.83,5,width,9,width*.96,drop*.35,width*.8,drop*.72,width*.73,drop*.92,width*.62,drop,width*.49,drop*.94,width*.18,drop,width*.13,drop*.69,width*.05,drop*.28];
    polygon(ctx,ice,deep);
    for (let i = 0; i < 14; i++) {
      const seedling = seed + i * 49;
      const from = i / 15 * width;
      const run = width * (.051 + random(seedling)*.095);
      const end = from*.73 + width*.093;
      const descent = drop * (.51 + random(seedling+7)*.48);
      const head = (random(seedling+37) - .45) * 14;
      polygon(ctx,[from,head,from+run,head+2,from+run*.91,descent*.39,end+run*.73,descent*.71,end+run*.22,descent,end,descent*.46,from+run*.11,descent*.23],i%4===1 ? frost : turquoise);
      if (i%4 !== 3) stroke(ctx,[from+run*.62,head+7,from+run*.48,descent*.37,end+run*.33,descent*.7,end+run*.19,descent*.87],i%2 ? light : frost,.6+random(seedling+18)*1.4);
    }
    polygon(ctx,[-6,1,width*.18,-8,width*.42,-10,width*.62,-4,width*.92,-2,width+4,9,width*.75,8,width*.51,4,width*.36,8,width*.24,3,width*.09,9],light);
    const bottom = drop + 6;
    polygon(ctx,[-width*.42,bottom+12,-width*.15,bottom+4,width*.16,bottom-8,width*.35,bottom-4,width*.62,bottom-7,width*.88,bottom-3,width*1.35,bottom+9,width*1.19,bottom+17,width*.35,bottom+18],frost);
    for (let i=0; i<10; i++) {
      const salt = seed + i * 19;
      const dx = (random(salt)*1.51-.29)*width;
      const dy = bottom + random(salt+8)*16-4;
      stroke(ctx,[dx,dy,dx+width*.14,dy-2,dx+width*.24,dy-1.1],i%3 ? light : deep,.7+random(salt+57));
    }
    ctx.restore();
  }

  function gullyPrint(ctx, l) {
    const snow = tone(0xa7b9b9,0xd8e2d5,l);
    const frost = tone(0x75969f,0xacbec0,l);
    const shale = tone(0x4b6a75,0x6e8d96,l);
    const dark = tone(0x2f505c,0x4f737c,l);
    etchedRock(ctx,westWall,-150,880,320,753,l);
    etchedRock(ctx,eastWall,710,470,350,395,l);

    polygon(ctx,[-145,470,11,457,62,469,123,450,166,457,202,435,250,430,301,405,359,414,396,393,420,397,450,375,485,369,521,385,543,408,508,401,468,409,426,421,390,421,362,449,291,448,244,471,182,476,140,490,64,486,-44,510,-145,515],shale);
    polygon(ctx,[179,364,227,373,276,338,335,355,371,325,413,337,458,320,500,344,546,348,570,374,612,386,629,415,612,412,587,401,560,390,537,371,493,372,463,343,438,354,418,352,399,370,373,353,346,373,325,369,304,378,263,362,227,384,199,379,173,386],frost);
    polygon(ctx,[370,326,412,337,458,321,502,345,546,348,565,365,533,361,495,365,467,337,448,341,431,348,414,347,395,356,371,340,341,355],snow);
    polygon(ctx,[500,370,521,387,508,406,528,417,511,439,521,451,502,474,507,488,488,514,432,521,442,495,429,485,448,467,455,445,473,428,464,419],dark);
    polygon(ctx,[539,409,561,409,602,418,612,431,653,440,678,463,700,477,714,494,752,533,673,529,647,499,617,480,594,480,572,457,552,450],shale);
    polygon(ctx,[410,427,441,418,457,426,432,433,412,455,381,457,358,472,314,472,361,451,382,453],frost);
    polygon(ctx,[1021,348,1056,369,1109,385,1153,436,1121,415,1090,410,1063,382,1030,367,1007,371,984,367,954,382,939,385,925,402,895,396,857,428,824,435,805,458,770,485,803,435,858,416,891,382,925,391,954,359,988,363],frost);
    polygon(ctx,[982,367,1018,350,1045,366,1033,371,1017,366,1000,375,979,372,954,388,942,386,927,398,911,395,950,369,962,369],snow);
    polygon(ctx,[903,406,925,401,908,420,909,442,887,465,889,475,859,500,843,517,815,533,765,534,817,491,840,486,865,454,882,448,869,442],dark);
    ctx.save();
    trace(ctx,westWall);
    ctx.clip();
    ctx.globalAlpha = .44;
    for (const [x,y,w] of [[44,427,44],[124,419,51],[187,400,39],[217,417,51],[285,378,35],[318,406,51],[372,371,44],[415,385,66],[444,369,48],[337,444,39],[342,462,54],[402,468,63],[377,494,56],[418,505,34],[497,451,36],[542,469,54],[607,491,39]]) {
      stroke(ctx,[x,y,x+w*.21,y-2,x+w*.45,y+1,x+w*.61,y+1,x+w,y+7],snow,.93);
      stroke(ctx,[x+6,y+3,x+w*.49,y+4,x+w*.55,y+7,x+w*.9,y+9],dark,1.1);
    }
    ctx.restore();

    polygon(ctx,[366,530,427,514,455,511,502,514,536,507,593,518,644,508,676,515,717,504,749,507,784,494,819,501,857,517,889,516,941,532,1016,542,1086,555,378,554],frost);
    polygon(ctx,[398,532,465,528,500,517,540,519,564,527,609,528,657,516,681,521,711,512,749,513,793,504,814,511,853,521,896,522,916,529,865,528,831,531,792,518,757,519,726,530,688,530,647,538,604,534,558,535,516,531,483,543,439,542],dark);
    icefall(ctx,498,390,109,122,597,l);
    icefall(ctx,597,417,45,93,104,l);
    icefall(ctx,812,455,38,58,188,l);
    icefall(ctx,886,408,65,103,269,l);

    for (let i=0;i<48;i++) {
      const seed = 334 + i*44;
      const x = 96 + random(seed)*974;
      const y = 517 + random(seed+71)*26;
      const run = 5 + random(seed+8)*25;
      ctx.globalAlpha = .36;
      stroke(ctx,[x,y,x+run*.37,y-2,x+run*.7,y-1,x+run,y-2],i%4 ? snow : dark,.55+random(seed+2));
    }
    ctx.globalAlpha = 1;
    for (const [x,y,h] of [[112,468,23],[185,438,26],[242,416,34],[264,415,19],[303,403,33],[324,407,22],[365,395,27],[402,393,24],[420,389,35],[447,377,25],[671,508,31],[706,518,36],[720,510,22],[757,508,23],[778,499,38],[802,493,17],[975,464,33],[1005,462,26],[1020,474,41],[1054,474,36],[1075,490,47],[1092,488,23],[1111,503,45],[1122,500,38]]) {
      pine(ctx,x,y,h,x,dark,frost);
    }
  }

  const slideWall = [2204,501,2270,471,2351,450,2394,426,2423,401,2460,406,2507,381,2535,343,2581,350,2618,323,2664,329,2718,286,2747,293,2788,249,2829,257,2867,215,2907,247,2934,232,2992,261,3025,310,3053,322,3089,374,3137,408,3225,494,3225,564,2204,564];
  const release = [2410,524,2470,507,2522,499,2562,480,2595,472,2634,442,2682,419,2706,391,2742,378,2762,347,2797,328,2809,302,2847,278,2867,247,2889,253,2876,279,2905,282,2918,299,2897,314,2885,340,2894,366,2858,392,2845,412,2810,427,2784,450,2741,451,2739,478,2697,489,2658,514,2605,520,2575,538,2462,548,2387,543];

  function railwayPrint(ctx, l) {
    const iron = tone(0x424b4d,0x535c59,l);
    const wood = tone(0x5c5851,0x887763,l);
    const dark = tone(0x343f41,0x575650,l);
    const rim = tone(0x90968d,0xb7aa95,l);
    const powder = tone(0x9caaa9,0xd7ddd1,l);
    const deck = x => 501 - (x-2360)*.052 + Math.sin(x*.027)*1.3;
    const bed = tone(0x69858e,0x9eb2b4,l);
    polygon(ctx,[2730,526,2750,514,2767,511,2784,515,2810,512,2826,514,2845,506,2865,506,2884,503,2907,505,2916,494,2934,497,2955,484,2972,484,2997,493,2979,499,2961,496,2930,508,2893,514,2855,515,2837,523,2804,530,2778,526,2752,534],bed);
    for (const [x,skew,h] of [[2400,-1,12],[2437,1,22],[2473,1,28],[2509,-1,35],[2546,0,42],[2583,2,47],[2621,1,53],[2658,1,53],[2692,-5,42],[2772,9,29],[2818,2,34],[2850,-2,25],[2887,-2,29],[2920,4,23],[2957,4,12]]) {
      const y = deck(x)+4;
      const f = Math.max(8,h*.26);
      polygon(ctx,[x-4,y,x,y,x-f+skew,y+h,x-f-5+skew,y+h+1],dark);
      polygon(ctx,[x+3,y,x+8,y+1,x+f+5+skew,y+h-2,x+f+skew,y+h],dark);
      stroke(ctx,[x-3,y+2,x-f-2+skew,y+h],wood,1.25);
      stroke(ctx,[x+5,y+2,x+f+2+skew,y+h-2],wood,1.4);
      stroke(ctx,[x-f*.59,y+9,x+f*.77+skew,y+h-4],dark,3);
      stroke(ctx,[x+f*.55,y+9,x-f*.7+skew,y+h-4],dark,2);
      const footing = x+skew;
      const bank = y+h-2;
      polygon(ctx,[footing-f-7,bank+3,footing-f+1,bank,footing-2,bank+1,footing+f-3,bank-1,footing+f+6,bank+1,footing+f+3,bank+3,footing,bank+4],powder);
    }
    for (const [left,right] of [[2331,2684],[2755,2962]]) {
      const rail = [];
      for (let x=left; x<right; x+=9) rail.push(x,deck(x));
      stroke(ctx,rail,dark,8);
      stroke(ctx,rail,wood,3.1);
      for (let x=left+2; x<right; x+=8) {
        const y = deck(x);
        stroke(ctx,[x-3,y+4,x+1,y-5],x%3 ? rim : wood,1.4);
      }
      stroke(ctx,rail.map((v,i) => i%2 ? v-3 : v),iron,1.9);
      stroke(ctx,rail.map((v,i) => i%2 ? v-4 : v),powder,.72);
    }
    const end = deck(2684);
    polygon(ctx,[2679,end-3,2696,end-2,2708,end+6,2717,end+9,2711,end+13,2690,end+6,2675,end+4],wood);
    stroke(ctx,[2679,end-4,2694,end-4,2699,end-1,2707,end+2],iron,2.1);
    stroke(ctx,[2758,deck(2758)-4,2742,deck(2758)-1,2739,deck(2758)+4,2729,deck(2758)+8],iron,1.8);

    for (const [x,h,lean] of [[2418,37,-3],[2594,52,1],[2826,48,-11],[2949,29,6]]) {
      const y = deck(x)+12;
      const tip = x+lean;
      polygon(ctx,[x-2,y,x+3,y,tip+2,y-h,tip-1,y-h],dark);
      stroke(ctx,[tip-7,y-h+6,tip+8,y-h+5],wood,2.2);
      stroke(ctx,[tip-6,y-h+6,tip-6,y-h+3],powder,1.5);
      stroke(ctx,[tip+7,y-h+5,tip+7,y-h+2],powder,1.5);
    }
    ctx.beginPath();
    ctx.moveTo(2410,472);
    ctx.quadraticCurveTo(2496,484,2589,449);
    ctx.quadraticCurveTo(2632,465,2665,459);
    ctx.strokeStyle = dark;
    ctx.lineWidth = .88;
    ctx.stroke();
  }

  function shelfPrint(ctx, l) {
    const granite = tone(0x536d79,0x78919a,l);
    const dark = tone(0x3d5970,0x63848f,l);
    const skim = tone(0x768e9c,0x9cb8bf,l);
    const snow = tone(0xa1b1b7,0xc8d8d4,l);
    const powder = tone(0xc2ccc5,0xe3e6d7,l);
    etchedRock(ctx,slideWall,2204,1021,215,2950,l);
    polygon(ctx,[2270,471,2351,450,2394,426,2423,401,2460,406,2507,381,2535,343,2581,350,2618,323,2664,329,2718,286,2747,293,2788,249,2829,257,2867,215,2907,247,2934,232,2992,261,3025,310,3053,322,3089,374,3137,408,3180,455,3134,432,3088,405,3061,364,3026,347,3007,323,2986,296,2956,282,2943,255,2933,252,2911,264,2876,242,2853,254,2833,276,2799,271,2783,295,2759,315,2723,308,2701,336,2664,355,2626,343,2604,359,2572,369,2547,362,2511,405,2464,429,2426,420,2404,448,2358,467,2320,469],skim);
    polygon(ctx,[2601,355,2620,329,2662,331,2718,286,2747,293,2788,249,2829,257,2867,215,2907,247,2934,232,2964,250,2939,247,2914,265,2871,234,2856,248,2835,273,2798,265,2783,287,2751,307,2723,298,2692,328,2665,344,2631,335],snow);
    polygon(ctx,[2892,256,2910,268,2930,258,2944,288,2977,296,2993,332,3026,353,3034,375,3074,406,3064,422,3022,396,3003,390,2986,364,2950,346,2946,319,2921,308,2910,286],granite);
    polygon(ctx,[2560,414,2590,381,2610,383,2634,363,2678,362,2654,377,2640,403,2616,410,2593,434,2559,443,2532,466,2475,471,2520,444,2542,442],dark);
    polygon(ctx,[2410,526,2484,502,2522,490,2579,479,2627,438,2676,414,2704,383,2734,373,2757,341,2790,324,2806,296,2838,275,2864,242,2886,249,2909,251,2920,288,2934,298,2902,332,2910,363,2865,401,2852,423,2818,432,2780,461,2748,465,2749,493,2704,500,2663,527,2623,532,2594,548,2427,551,2362,541],dark);
    polygon(ctx,release,snow);
    polygon(ctx,[2416,529,2481,511,2538,501,2575,486,2609,474,2641,449,2692,426,2718,393,2747,382,2778,342,2806,332,2824,303,2857,280,2857,297,2836,324,2829,340,2792,361,2771,392,2737,412,2725,439,2688,448,2660,472,2624,481,2599,503,2548,509,2503,527,2481,524,2438,537],powder);
    polygon(ctx,[2489,538,2540,525,2560,527,2624,508,2638,491,2675,483,2698,467,2736,455,2765,432,2798,424,2807,405,2840,395,2856,369,2878,355,2863,381,2860,396,2834,415,2824,433,2794,447,2773,452,2745,467,2740,481,2694,490,2661,515,2624,519,2576,539,2543,537],skim);
    stroke(ctx,[2797,329,2810,302,2847,278,2867,247,2889,253,2876,279,2905,282,2918,299],powder,2.6);
    stroke(ctx,[2800,322,2810,298,2844,275,2867,243,2892,249,2880,275,2907,279,2922,296],dark,1.7);
    ctx.save();
    trace(ctx,release);
    ctx.clip();
    for (let i=0; i<124; i++) {
      const id = 714+i*78;
      const t = random(id);
      const x = 2872-t*t*400+(random(id+3)-.5)*(86+t*253);
      const y = 248+t*317+(random(id+4)-.5)*36;
      const run = 4+random(id+64)*(16+t*24);
      ctx.globalAlpha = .17+random(id+4)*.29;
      stroke(ctx,[x,y,x-run*.38,y+run*.31,x-run*.56,y+run*.44,x-run,y+run*.64],i%5===0 ? dark : powder,.6+random(id+11)*1.41);
    }
    ctx.restore();
    for (const [x,y,h] of [[2248,501,29],[2286,491,43],[2311,490,29],[2361,488,26],[2382,483,28],[2432,474,31],[2448,478,22],[2499,466,27],[2530,445,21],[2561,444,30],[2594,421,28],[2628,436,30],[2943,425,33],[2966,427,52],[2981,444,34],[3020,444,50],[3035,460,39],[3054,455,52],[3095,464,48],[3129,483,39],[3147,478,49],[3168,502,35]]) {
      pine(ctx,x,y,h,x,dark,skim);
    }
    railwayPrint(ctx,l);
    for (let i=0; i<39; i++) {
      const id = 77+i*79;
      const x = 2455+random(id)*460;
      const y = 513+random(id+91)*32;
      const w = 3+random(id+8)*20;
      const h = 2+random(id+43)*12;
      polygon(ctx,[x-w,y,x-w*.38,y-h*.6,x+w*.22,y-h,x+w*.57,y-h*.61,x+w,y-1,x+w*.4,y+2],i%3 ? skim : granite);
      polygon(ctx,[x-w,y,x-w*.38,y-h*.6,x+w*.22,y-h,x+w*.57,y-h*.61,x+w*.34,y-h*.57,x-w*.32,y-h*.46],snow);
    }
  }

  const landmarkPrints = new Map();

  function placePrint(ctx, paint, origin, width, offset, l, alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const printLight = Math.round(l*24)/24;
    if (typeof document === "undefined") {
      ctx.translate(offset,0);
      paint(ctx,printLight);
    } else {
      let print = landmarkPrints.get(paint);
      if (!print) {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = 568;
        print = { canvas, light: -1 };
        landmarkPrints.set(paint,print);
      }
      if (print.light !== printLight) {
        const brush = print.canvas.getContext("2d");
        brush.clearRect(0,0,width,568);
        brush.save();
        brush.translate(-origin,0);
        paint(brush,printLight);
        brush.restore();
        print.light = printLight;
      }
      ctx.drawImage(print.canvas,offset+origin,0);
    }
    ctx.restore();
  }

  function smoothstep(t) {
    const p = Math.max(0,Math.min(1,t));
    return p*p*(3-2*p);
  }

  function whitebarks(ctx, view) {
    const { camera,light:l } = view;
    if (camera > 396) return;
    const shade = tone(0x344f58,0x67848a,l);
    const bark = tone(0x759498,0xc4c9b7,l);
    const snow = tone(0x9cacaa,0xd7dbcc,l);
    ctx.save();
    ctx.globalAlpha *= 1-smoothstep((camera-207)/189);
    ctx.translate(-camera*.9-10,0);
    const trees = [[-89,490,57],[-52,481,65],[35,483,59],[55,480,97],[98,485,76],[117,493,83],[154,498,62],[168,494,91],[237,491,104],[264,502,63],[299,486,47],[346,489,71],[374,476,44],[409,478,49],[436,482,76]];
    for (const [x,y,h] of trees) {
      const lean = (random(x+81)-.5)*h*.25;
      const tip = x+lean;
      const w = h*.029;
      polygon(ctx,[x-w,y,x+w,y,x+lean*.68+w*.55,y-h*.53,tip+w*.2,y-h,tip-w*.4,y-h*.96,x+lean*.73-w*.59,y-h*.52],bark);
      stroke(ctx,[x+w*.86,y,x+lean*.69+w*.53,y-h*.54,tip+w*.25,y-h*.95],shade,.7);
      for (let i=0;i<6;i++) {
        const id = x+i*79;
        const t = .27+i*.093;
        const bx = x+lean*t;
        const by = y-h*t;
        const branch = h*(.1+random(id)*.16)*(i%2 ? -1 : 1);
        stroke(ctx,[bx,by,bx+branch*.47,by-h*.089,bx+branch*.69,by-h*.104,bx+branch,by-h*.205],shade,.6+h*.011*(1-t));
        stroke(ctx,[bx+branch*.45,by-h*.088,bx+branch*.53,by-h*.148,bx+branch*.44,by-h*.201],shade,.55);
        stroke(ctx,[bx-w*.62,by-5,bx+w*.57,by-6.5],i%2 ? shade : snow,.86);
      }
    }
    ctx.restore();
  }

  function landmarks(ctx, view) {
    const { camera, light } = view;
    placePrint(ctx,gullyPrint,-180,1360,-camera+(camera-105)*.14,light,1-smoothstep((camera-317)/315));
    placePrint(ctx,shelfPrint,2194,1040,-camera+(camera-1825)*.15,light,smoothstep((camera-1240)/440));
    whitebarks(ctx,view);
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
    landmarks(ctx,view);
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
