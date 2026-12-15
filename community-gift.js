'use strict';

const CommunityGift = (() => {
  const readyImages=new Map();
  const thumbnails=new Map();
  const requested=new WeakMap();

  function image(src){
    if(!readyImages.has(src)){
      readyImages.set(src,new Promise(resolve=>{
        const picture=new Image();
        picture.onload=()=>resolve(picture);
        picture.onerror=()=>resolve(null);
        picture.src=src;
      }));
    }
    return readyImages.get(src);
  }

  function fill(ctx,color,x,y,width,height){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,width,height);
  }

  function panel(ctx,texture,ribbon,face){
    const {x,y,horizontal,vertical,width,height,shade,edge}=face;
    ctx.save();
    ctx.translate(x,y);
    ctx.transform(horizontal[0],horizontal[1],vertical[0],vertical[1],0,0);
    fill(ctx,'#ebc5c3',0,0,width,height);
    if(texture){
      const source=Math.min(texture.width,texture.height);
      ctx.filter='saturate(1.28) contrast(1.06)';
      ctx.drawImage(texture,(texture.width-source)/2,(texture.height-source)/2,source,source,0,0,width,height);
      ctx.filter='none';
    }
    fill(ctx,shade,0,0,width,height);

    if(edge==='side'){
      fill(ctx,'#522c4b40',0,10,width,2);
      fill(ctx,'#f7d6a222',0,0,width,2);
    }else if(ribbon){
      const first=Math.floor(width/2)-6;
      fill(ctx,'#4f264a60',first-1,0,14,height);
      fill(ctx,ribbon,first,0,12,height);
      fill(ctx,'#fff8da83',first+1,0,2,height);
      fill(ctx,'#331c4250',first+10,0,2,height);
      fill(ctx,'#fae8b63d',0,1,width,2);
      if(edge==='front'){
        fill(ctx,'#602b4348',0,11,width,2);
        fill(ctx,'#fffae35e',0,10,width,1);
      }
    }
    ctx.strokeStyle='#513044';
    ctx.lineWidth=1;
    ctx.strokeRect(.5,.5,width-1,height-1);
    ctx.restore();
  }

  function redraw(canvas,texture,bow,satin){
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(canvas.width/160,0,0,canvas.height/142,0,0);
    ctx.clearRect(0,0,160,142);
    ctx.imageSmoothingEnabled=false;

    const w=78, h=57, x=31, y=62, right=x+w;
    const depth=22, rise=16;
    ctx.fillStyle='#2e193d24';
    ctx.beginPath();
    ctx.ellipse(80,125,60,9,0,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#2e193d2e';
    ctx.beginPath();
    ctx.ellipse(80,124,47,5,0,0,Math.PI*2);
    ctx.fill();

    panel(ctx,texture,satin,{x:right,y,horizontal:[1,-rise/depth],vertical:[0,1],width:depth,height:h,
      shade:'#39234248',edge:'side'});
    panel(ctx,texture,satin,{x:x+depth,y:y-rise,horizontal:[1,0],vertical:[-depth/rise,1],width:w,height:rise,
      shade:'#fff5d749',edge:'top'});
    panel(ctx,texture,satin,{x,y,horizontal:[1,0],vertical:[0,1],width:w,height:h,
      shade:'#50304716',edge:'front'});
    if(bow)ctx.drawImage(bow,x+w/2-31,17,70,70);
  }

  function paint(canvas,wrapping,ribbon){
    if(!wrapping||!ribbon)return;
    const signature=[wrapping.id,ribbon.id].join('/');
    if(requested.get(canvas)===signature)return;
    requested.set(canvas,signature);
    Promise.all([image(wrapping.src),ribbon.src?image(ribbon.src):null]).then(([texture,bow])=>{
      if(requested.get(canvas)===signature)redraw(canvas,texture,bow,ribbon.color);
    });
  }

  function thumbnail(wrapping,ribbon){
    const signature=[wrapping.id,ribbon.id].join('/');
    if(!thumbnails.has(signature)){
      thumbnails.set(signature,Promise.all([image(wrapping.src),ribbon.src?image(ribbon.src):null]).then(([texture,bow])=>{
        const canvas=document.createElement('canvas');
        canvas.width=96;
        canvas.height=85;
        redraw(canvas,texture,bow,ribbon.color);
        const cropped=document.createElement('canvas');
        cropped.width=67;
        cropped.height=70;
        cropped.getContext('2d').drawImage(canvas,14,8,67,70,0,0,67,70);
        return cropped.toDataURL();
      }));
    }
    return thumbnails.get(signature);
  }

  function scatter(count,width,height){
    if(!count||width<=0||height<=0)return {size:0,points:[]};
    let seed=184729;
    const random=()=>{
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    };
    const looks=()=>({tilt:(random()-.5)*25,scale:.83+random()*.17});
    let size=Math.min(62,height*.66,Math.sqrt(width*height/count)*.84);
    let points=[];
    // Keep the same sequence at a given size so new arrivals do not reshuffle older boxes.
    while(points.length<count){
      points=[];
      seed=184729;
      const cells=new Map();
      const spacing=size*1.04;
      const stride=1+Math.ceil(width/spacing);
      const inset=size/2;
      for(let index=0;index<count;index++){
        for(let attempt=0;attempt<120;attempt++){
          const spread=Math.min(1,.45+index*.082+attempt*.024);
          const x=width/2+(random()-.5)*(width-size)*spread;
          const y=height/2+(random()-.5)*(height-size)*spread;
          const gx=Math.floor(x/spacing), gy=Math.floor(y/spacing);
          let free=true;
          for(let dy=-1;dy<=1&&free;dy++){
            for(let dx=-1;dx<=1;dx++){
              const neighbor=cells.get((gy+dy)*stride+gx+dx);
              if(neighbor&&Math.abs(neighbor.x-x)<spacing&&Math.abs(neighbor.y-y)<spacing){
                free=false;
                break;
              }
            }
          }
          if(!free)continue;
          cells.set(gy*stride+gx,{x,y});
          points.push({x:x-inset,y:y-inset,...looks()});
          break;
        }
        if(points.length<=index)break;
      }
      if(points.length<count)size*=.89;
    }
    return {size,points};
  }

  return {paint,thumbnail,scatter};
})();
