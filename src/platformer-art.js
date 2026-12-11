// A fixed pixel grid keeps the explorer, scenery and landing edges on the same scale.
const width = 320;
const explorer = [
  '    ddddd     ',
  '   drrrrrd    ',
  '  drrhhrrrd   ',
  ' drrrrrrrrrdd ',
  '    dffed     ',
  '    dfffd     ',
  '  cccwwdd     ',
  ' cc dwwaad    ',
  ' c dwwwafed   ',
  '   dwbbbd     ',
  '    dbbbd     ',
];
const palette = { d: '#352943', r: '#9c405a', h: '#e57871', f: '#ffcea0', e: '#432c40',
  c: '#fc9365', w: '#69527d', a: '#aa795e', b: '#41405c' };

function scenery(ctx, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#9585c6');
  sky.addColorStop(.42, '#efb1ba');
  sky.addColorStop(.72, '#ffceaa');
  sky.addColorStop(1, '#a394bd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  const rect = (x,y,w,h,color) => { ctx.fillStyle = color; ctx.fillRect(x,y,w,h); };
  const horizon = Math.round(height * .48);
  for (let y = -17; y <= 17; y++) {
    const span = Math.round(Math.sqrt(18 * 18 - y * y));
    rect(206 - span, horizon - 22 + y, span * 2, 1, '#ffe4ad');
  }
  for (const [x,y,w] of [[22,24,37],[73,39,19],[173,18,24],[224,36,50],[279,14,17]]) {
    rect(x,y,w,2,'#eac5cf'); rect(x+6,y-2,Math.floor(w*.5),2,'#f2ced1');
  }
  function ridge(points, color) {
    for (let i = 1; i < points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      for (let x=x0; x<x1; x++) {
        const y=horizon+Math.floor(y0+(y1-y0)*(x-x0)/(x1-x0));
        rect(x,y,1,height-y,color);
      }
    }
  }
  ridge([[0,8],[28,-9],[47,0],[85,-32],[104,-16],[119,-22],[155,4],[184,-9],[204,-1],[240,-26],[264,-6],[286,-16],[320,2]], '#c594b4');
  // Angular snow shelves catch the last light on the far ridge.
  for (const [peak, rise, span] of [[85,-32,17], [240,-26,12], [286,-16,8]]) {
    for (let dx=0; dx<span; dx++) {
      const y=horizon+rise+Math.ceil(dx*.86);
      rect(peak+dx, y, 1, Math.ceil((span-dx)*.38), '#dfadbd');
    }
  }
  for (const [x,y] of [[52,35],[60,32],[69,37]]) {
    rect(x,y,2,1,'#a187a8'); rect(x+2,y+1,1,1,'#a187a8'); rect(x+3,y,2,1,'#a187a8');
  }
  ridge([[0,25],[24,8],[48,21],[78,9],[103,25],[138,-2],[149,6],[162,2],[190,26],[227,11],[248,26],[283,6],[320,22]], '#aa87a9');
  ridge([[0,48],[34,26],[52,35],[85,48],[116,35],[145,49],[191,31],[222,42],[259,30],[283,48],[320,27]], '#887895');
  for (let x=0; x<width; x+=3) {
    const base = Math.round(height*.84+6*Math.sin(x/32));
    const tall = 5+((x*17)%15);
    rect(x,base-tall,1,tall,'#776c88');
    rect(x-1,base-tall+3,3,tall-3,'#776c88');
    rect(x-2,base-tall+6,5,Math.max(tall-6,1),'#776c88');
    rect(x-2,base,5,height-base,'#776c88');
  }
}

export function platformerArt(canvas, layout, sideScrolling) {
  const ctx = canvas.getContext('2d');
  const background = document.createElement('canvas');
  const terrain = document.createElement('canvas');
  const bg = terrain.getContext('2d');
  const leftEdge = Math.min(...layout.map(([x, , span]) => x - span / 2)) - 0.7;
  const rightEdge = Math.max(...layout.map(([x, , span]) => x + span / 2)) + 0.7;
  const lowest = Math.min(...layout.map(([, y]) => y));
  const highest = Math.max(...layout.map(([, y]) => y));
  let scale;
  let originX;
  let originY;
  const px = x => Math.round(originX + x * scale);
  const py = y => Math.round(originY - y * scale);

  function resize(aspect) {
    canvas.width = background.width = width;
    canvas.height = background.height = terrain.height = Math.round(width / aspect);
    // Leave room above the highest platform for a full jump and below for the terrain.
    scale = sideScrolling ? Math.min(49, canvas.height / (highest - lowest + 3.25)) : 27;
    originX = sideScrolling ? -leftEdge * scale : width / 2;
    originY = sideScrolling ? canvas.height - (0.65 - lowest) * scale : canvas.height * 0.54;
    terrain.width = sideScrolling ? Math.max(width, Math.ceil((rightEdge - leftEdge) * scale)) : width;
    scenery(background.getContext('2d'), canvas.height);
    for (const [x,y,w] of layout) {
      const left=px(x-w/2), top=py(y), length=Math.round(w*scale);
      for (let i=0;i<length;i++) {
        const edge=Math.min(i,length-1-i);
        const depth=8+Math.round(Math.min(edge,12)*.9+4*Math.sin(i*.21)+3*Math.cos(i*.42));
        bg.fillStyle='#53425d'; bg.fillRect(left+i,top+2,1,depth);
        bg.fillStyle='#836079'; bg.fillRect(left+i,top+2,1,Math.floor(depth*.56));
        bg.fillStyle='#a47a82'; bg.fillRect(left+i,top+2,1,3+(i%13<6?2:0));
      }
      for(let i=5;i<length-3;i+=9) {
        bg.fillStyle='#b48b8b'; bg.fillRect(left+i,top+6+(i%4),4,1);
        bg.fillStyle='#58455e'; bg.fillRect(left+i+3,top+11,2,3);
        if(i%3===2) {
          bg.fillStyle='#527563'; bg.fillRect(left+i,top,1,8+i%8);
          bg.fillRect(left+i+1,top+6,2,2);
        }
        bg.fillStyle='#73966b'; bg.fillRect(left+i,top-2,1,3);
      }
      bg.fillStyle='#54725e'; bg.fillRect(left,top,length,3);
      bg.fillStyle='#b6c884'; bg.fillRect(left,top,length,1);
      for(let i=4;i<length-4;i+=17) {
        bg.fillStyle='#e1c888'; bg.fillRect(left+i,top-3,2,2);
      }
    }
  }
  function draw(x,y,move,facing,grounded,time,stars,goalX,goalY,carryingFlame) {
    const scroll = Math.max(0, Math.min(px(x) - width / 2, terrain.width - width));
    ctx.drawImage(background, 0, 0);
    ctx.save();
    ctx.translate(-scroll, 0);
    ctx.drawImage(terrain, 0, 0);
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    if (goalX !== null) {
      const gx=px(goalX+.38), gy=py(goalY);
      rect(gx-6,gy-3,12,3,'#665768'); rect(gx-2,gy-16,4,13,'#544352');
      rect(gx-4,gy-18,8,3,'#ac806c'); rect(gx-3,gy-25,6,7,'#624859');
      rect(gx-2,gy-24,4,5,'#ffd580'); rect(gx-1,gy-23,2,3,'#fff4bb');
      rect(gx-5,gy-26,10,2,'#614656'); rect(gx-3,gy-28,6,2,'#98676d'); rect(gx-1,gy-30,2,2,'#604656');
    }
    if (carryingFlame) {
      const campX = px(-4.35), campY = py(layout[0][1]);
      rect(campX-5,campY-2,10,2,'#604552');
      rect(campX-3,campY-4,6,2,'#a56655');
      rect(px(x)+facing*6,py(y)-10,3,3,'#ffc368');
      rect(px(x)+facing*6+1,py(y)-11,1,3,'#fff1af');
    }
    for(const star of stars.filter(star=>star.visible)) {
      const sx=px(star.x), sy=py(star.y)+Math.round(Math.sin(time*.004+star.x));
      rect(sx-2,sy-4,5,8,'#a76e53'); rect(sx-4,sy-2,9,4,'#a76e53'); rect(sx-1,sy-4,3,8,'#ffdc79'); rect(sx-3,sy-1,7,2,'#fff4b0');
    }
    ctx.save();
    ctx.translate(px(x),py(y));
    ctx.scale(facing,1);
    const stride=grounded && move ? Math.round(Math.sin(time*.024)*2) : 0;
    const lift=grounded ? 0 : -1;
    explorer.forEach((row,j)=>[...row].forEach((ink,i)=>{
      if(palette[ink]) rect(i-7,j-14+lift,1,1,palette[ink]);
    }));
    rect(-3-stride,-4+lift,3,4,'#392f44'); rect(1+stride,-4,3,4,'#493447');
    ctx.restore();
    ctx.restore();
  }
  return { resize, draw };
}
