'use strict';

const CommunityGift = (() => {
  const classic='art/packing-present.webp';
  const skins={
    snowman:'snowglobe', seals:'miyeon', snow:'crystal', lantern:'lanterns',
    bows:'minnie', music:'soyeon', post:'shuhua', moon:'moon', rabbit:'yuqi',
    lights:'stained-glass', train:'ruby'
  };

  function artFor(wrapping){
    return Object.hasOwn(skins,wrapping)?'art/gift-skins/'+skins[wrapping]+'.webp':classic;
  }

  function paint(container,wrapping,ribbon){
    const art=artFor(wrapping?.id);
    const signature=JSON.stringify([art,ribbon?.src]);
    if(container.dataset.design===signature)return;
    container.dataset.design=signature;
    const image=document.createElement('img');
    image.className='community-gift-picture';
    image.src=art;
    image.alt='';
    image.draggable=false;
    const pieces=[image];
    if(ribbon?.src){
      const bow=document.createElement('img');
      bow.className='community-gift-ribbon';
      bow.src=ribbon.src;
      bow.alt='';
      bow.draggable=false;
      pieces.push(bow);
    }
    container.replaceChildren(...pieces);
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

  return {artFor,paint,scatter};
})();
