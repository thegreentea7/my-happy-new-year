'use strict';

const GiftRain = (() => {
  const duration=25_000, bonus=3_000, auroraDuration=20_000;
  const classic={gap:2700,travel:3900,variation:210,lanes:[16,67,35,83,51,23,74]};
  const fast={gap:500,travel:1650,variation:110,lanes:[14,61,83,37,70,23,49,86]};
  const maxLegacyBoost=360_000;
  const roll=(min,max,random)=>min+Math.floor(random()*(max-min+1));
  const countdown=(remaining,delta,reduction=0)=>Math.max(0,remaining-Math.round(delta*100/(100-reduction)));
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const validRoute=id=>integer(id)&&id<9;
  const nextStamp=(state,postcards)=>postcards.find(id=>validRoute(id)&&!state.stamps.includes(id));
  const auroraActive=(state,now)=>Boolean(state.auroraAt&&now>=state.auroraAt&&now-state.auroraAt<auroraDuration);

  function restore(previous,now=Date.now(),random=Math.random){
    const saved=[1,2].includes(previous?.giftRain)?previous:null;
    const startedAt=saved&&integer(saved.startedAt)&&saved.startedAt<=now?saved.startedAt:0;
    const fastRain=!startedAt||saved.fastRain===true;
    const {gap,lanes}=fastRain?fast:classic;
    const boostUntil=saved&&integer(saved.boostUntil)&&saved.boostUntil>now&&saved.boostUntil<=now+maxLegacyBoost?saved.boostUntil:0;
    const caught=startedAt&&Array.isArray(saved.caught)?[...new Set(saved.caught.filter(id=>integer(id)&&id<Math.ceil((saved.giftRain===1?60_000:duration)/gap)))]:[];
    const stamps=Array.isArray(previous?.stamps)?[...new Set(previous.stamps.filter(validRoute))]:[];
    return {
      giftRain:2, stamps, startedAt, fastRain,
      pausedAt:saved&&integer(saved.pausedAt)&&saved.pausedAt<=now?saved.pausedAt:0,
      laneOffset:integer(saved?.laneOffset)&&saved.laneOffset<lanes.length?saved.laneOffset:startedAt%lanes.length,
      auroraAt:!startedAt&&saved&&integer(saved.auroraAt)&&saved.auroraAt<=now?saved.auroraAt:0,
      auroraIn:saved&&integer(saved.auroraIn)&&saved.auroraIn<=720_000?saved.auroraIn:roll(60_000,90_000,random),
      nextIn:saved&&integer(saved.nextIn)&&saved.nextIn<=720_000?saved.nextIn:roll(45_000,65_000,random),
      caught,
      paidCatches:startedAt?Math.min(caught.length,saved.giftRain===1?caught.length:(integer(saved.paidCatches)?saved.paidCatches:0)):0,
      boostFrom:boostUntil?now:0, boostUntil, scene:PackingEvents.restore(saved?.scene,now,random)
    };
  }
  function advance(state,now,delta,canStart,{route,random=Math.random,effects}={}){
    if(state.pausedAt)return '';
    if(state.startedAt){
      if(now-state.startedAt<duration)return '';
      const earned=(state.caught.length-state.paidCatches)*bonus;
      if(earned){
        if(state.boostUntil<=now){
          state.boostFrom=now;
          state.boostUntil=now;
        }
        state.boostUntil+=earned;
        state.paidCatches=state.caught.length;
      }
      state.startedAt=0;
      return 'end';
    }
    if(state.auroraAt){
      if(route!==undefined&&auroraActive(state,now))return '';
      state.auroraAt=0;
      return 'aurora-end';
    }
    if(state.scene.active)return PackingEvents.advance(state.scene,now,delta,false,random);
    if(!canStart)return '';
    state.nextIn=countdown(state.nextIn,delta,effects?.rain);
    if(route!==undefined){
      state.auroraIn=countdown(state.auroraIn,delta,effects?.aurora);
      if(!state.auroraIn){
        state.auroraAt=now;
        state.auroraIn=roll(480_000,720_000,random);
        return 'aurora-start';
      }
    }
    if(state.nextIn)return PackingEvents.advance(state.scene,now,delta,now>=state.boostUntil,random,effects);
    state.startedAt=now;
    state.fastRain=true;
    state.laneOffset=now%fast.lanes.length;
    state.caught=[];
    state.paidCatches=0;
    state.nextIn=roll(480_000,720_000,random);
    return 'start';
  }
  function captureStamp(state,route,now){
    if(!auroraActive(state,now)||!validRoute(route)||state.stamps.includes(route))return false;
    state.stamps.push(route);
    state.auroraAt=0;
    return true;
  }
  function falling(state,now){
    const elapsed=now-state.startedAt;
    if(!state.startedAt||elapsed<0||elapsed>=duration)return [];
    const {gap,travel,variation,lanes}=state.fastRain?fast:classic;
    const slot=Math.floor(elapsed/gap);
    const first=Math.max(0,slot-Math.ceil((travel+variation*2)/gap)+1);
    const gifts=[];
    for(let id=first;id<=slot;id++){
      const pace=travel+id%3*variation;
      const age=elapsed-id*gap;
      if(age>=pace||state.caught.includes(id))continue;
      gifts.push({id,x:lanes[(id+state.laneOffset)%lanes.length],progress:age/pace});
    }
    return gifts;
  }
  function catchGift(state,id,now){
    if(!falling(state,now).some(gift=>gift.id===id))return false;
    state.caught.push(id);
    return true;
  }
  function takeBoost(state,now){
    const ends=Math.min(now,state.boostUntil);
    const elapsed=Math.max(0,ends-state.boostFrom);
    if(elapsed)state.boostFrom=ends;
    return elapsed;
  }
  function setPaused(state,now,paused){
    const activeTime=state.pausedAt||now;
    const scene=PackingEvents.current(state.scene,activeTime);
    if(paused){
      if(state.pausedAt||!(state.startedAt&&now-state.startedAt<duration||auroraActive(state,now)||scene))return false;
      state.pausedAt=now;
      if(scene?.id==='jam')state.scene.jamUntil=now;
      return true;
    }
    if(!state.pausedAt)return false;
    const delay=Math.max(0,now-state.pausedAt);
    if(state.startedAt)state.startedAt+=delay;
    if(state.auroraAt)state.auroraAt+=delay;
    if(scene&&PackingEvents.catalog[scene.id].duration!==null){
      scene.at+=delay;
      if(scene.id==='jam'){
        state.scene.jamFrom=now;
        state.scene.jamUntil=scene.at+PackingEvents.catalog.jam.duration;
      }
    }
    state.pausedAt=0;
    return true;
  }
  const seconds=ms=>Math.max(0,Math.ceil(ms/1000));
  function attach(state,api){
    const stage=document.getElementById('gift-stage');
    const mainGift=document.getElementById('gift');
    const board=stage.closest('.pack-board');
    const layer=document.getElementById('gift-rain-targets');
    const hud=document.getElementById('gift-rain-hud');
    const title=document.getElementById('gift-rain-title');
    const time=document.getElementById('gift-rain-time');
    const score=document.getElementById('gift-rain-score');
    const boost=document.getElementById('gift-rain-boost');
    const effect=document.getElementById('packing-event-effect');
    const instruction=document.getElementById('packing-event-instruction');
    const emblem=document.getElementById('packing-event-emblem');
    const clock=document.getElementById('packing-event-clock');
    const notice=document.getElementById('gift-rain-notice');
    const seal=document.getElementById('aurora-seal');
    const postcard=document.getElementById('aurora-postcard');
    let earnedStamp;
    const buttons=new Map();
    const setText=(element,value)=>{if(element.textContent!==value)element.textContent=value;};
    let animation=0;
    const sceneView=PackingEvents.attach(state.scene,document.getElementById('packing-event-targets'),{
      focusGift:api.focusGift, settle:api.settle, feedback:showHit,
      effects:api.effects,
      paused:()=>Boolean(state.pausedAt),
      addRibbons:api.addRibbons, collectGolden:api.collectGolden,
      notice:text=>{notice.textContent=text;},
      changed:()=>{render();api.changed();}
    });

    function render(now=Date.now()){
      const eventTime=state.pausedAt||now;
      const active=Boolean(state.startedAt&&eventTime-state.startedAt<duration);
      const aurora=auroraActive(state,eventTime);
      const boosted=seconds(state.boostUntil-now);
      const scene=PackingEvents.current(state.scene,eventTime);
      const sceneId=scene?.id??'';
      const event=PackingEvents.catalog[sceneId];
      const handBoost=seconds(state.scene.handUntil-now);
      const gifts=active?falling(state,eventTime):[];
      hud.hidden=!active&&!boosted&&!aurora&&!scene&&!handBoost;
      const lit=!scene&&!active&&!aurora&&PackingEvents.lightsCelebrating(state.scene,now);
      const replacesGift=['golden','frost','ribbons','jam','lights'].includes(sceneId);
      const hideGift=active||replacesGift||lit;
      const focused=document.activeElement;
      const focusInEvent=layer.contains(focused);
      mainGift.hidden=hideGift;
      stage.toggleAttribute('data-lights-lit',lit);
      stage.toggleAttribute('data-rain-active',active);
      stage.classList.toggle('aurora-active',aurora);
      if(stage.dataset.packingEvent!==sceneId)stage.dataset.packingEvent=sceneId;
      const theme=sceneId||(aurora?'aurora':active||boosted?'rain':handBoost?'lights':'');
      if(board.dataset.eventTheme!==theme)board.dataset.eventTheme=theme;
      const icon=PackingEvents.artPath(event?.art??(aurora?'aurora-seal':theme==='lights'?'bulb-lit':'gift'));
      if(theme&&emblem.getAttribute('src')!==icon)emblem.src=icon;
      seal.hidden=!aurora;
      if(aurora){
        const elapsed=eventTime-state.auroraAt;
        seal.style.left=(50+Math.sin(elapsed/1450-1.2)*29)+'%';
        seal.style.top=(57+Math.sin(elapsed/980)*9)+'%';
      }
      const length=event?.duration??(aurora?auroraDuration:active?duration:0);
      const until=length?(scene?.at??(aurora?state.auroraAt:state.startedAt))+length:0;
      stage.toggleAttribute('data-event-playing',Boolean(length||scene));
      clock.hidden=!length;
      if(length)clock.style.setProperty('--remaining',Math.max(0,Math.min(1,(until-eventTime)/length)).toFixed(3));
      setText(title,event?.title??(aurora?'Северное сияние':active||boosted?'Подаркопад':'Огни на ёлке'));
      time.hidden=!until;
      setText(time,until?seconds(until-eventTime)+' с':'');
      const progress=sceneId==='ribbons'?'Лент: '+PackingEvents.ribbonScore(scene):
        sceneId==='lights'?'Пары '+scene.hits.length/2+' / '+event.points.length/2:
        sceneId==='jam'?'':
        event?(event.points.length>1?(sceneId==='frost'?'Сбито ':'')+scene.hits.length+' / '+PackingEvents.targetCount(scene):''):
        active?'Поймано '+state.caught.length:'';
      score.hidden=!progress;
      setText(score,progress);
      boost.hidden=!boosted;
      if(boosted)setText(boost,'Автовыпуск ×2 · '+boosted+' с');
      const eventEffect=sceneId==='jam'?'Автовыпуск −50%':sceneId==='frost'?'Выпуск −100%':
        handBoost?'За клик ×1,5 · '+handBoost+' с':'';
      effect.hidden=!eventEffect;
      setText(effect,eventEffect);
      const hint=event?PackingEvents.hint(sceneId,api.effects()):(aurora?'Поймай штамп для открытки':active?'Лови подарки · ×2 к выпуску после раунда':'');
      instruction.hidden=!hint;
      setText(instruction,hint);
      sceneView.render(scene,eventTime);
      for(const [id,button] of buttons){
        if(gifts.some(gift=>gift.id===id))continue;
        buttons.delete(id);
        button.remove();
      }
      for(const {id,x,progress} of gifts){
        let button=buttons.get(id);
        if(!button){
          button=document.createElement('button');
          button.type='button';
          button.className='gift-rain-target';
          button.dataset.rainGift=String(id);
          button.setAttribute('aria-label','Поймать падающий подарок');
          button.innerHTML='<img src="'+PackingEvents.artPath('gift')+'" alt="" width="144" height="144" draggable="false">';
          button.style.left=x+'%';
          button.style.setProperty('--still-y',(35+id%4*13)+'%');
          button.style.setProperty('--gift-hue',[0,35,280,325][id%4]+'deg');
          layer.append(button);
          buttons.set(id,button);
        }
        button.style.top=(progress*116-15)+'%';
      }
      if((hideGift&&focused===mainGift)||(!hideGift&&focused===stage)||
        (focusInEvent&&(!focused.isConnected||focused.hidden)))api.focusGift();
    }
    function paint(){
      animation=0;
      const now=Date.now();
      render(now);
      animate(now);
    }
    function animate(now){
      const scene=PackingEvents.current(state.scene,now);
      if(!state.pausedAt&&(state.startedAt&&now-state.startedAt<duration||auroraActive(state,now)||PackingEvents.catalog[scene?.id]?.moving)&&!document.hidden){
        animation=requestAnimationFrame(paint);
      }
    }
    seal.addEventListener('click',()=>{
      if(state.pausedAt)return;
      const route=api.nextStamp();
      if(!captureStamp(state,route,Date.now()))return;
      earnedStamp=route;
      notice.textContent='На открытке «'+api.routeName(route)+'» появился штамп «Северное сияние».';
      postcard.hidden=false;
      render();
      api.changed();
    });
    postcard.addEventListener('click',()=>api.openPostcard(earnedStamp));
    function showHit(button,text){
      const box=stage.getBoundingClientRect(), target=button.getBoundingClientRect();
      const feedback=document.createElement('span');
      feedback.className='gift-rain-hit';
      feedback.textContent=text;
      feedback.setAttribute('aria-hidden','true');
      feedback.style.left=Math.max(65,Math.min(box.width-65,target.left+target.width/2-box.left))+'px';
      feedback.style.top=Math.max(47,target.top-box.top)+'px';
      layer.append(feedback);
      setTimeout(()=>feedback.remove(),800);
    }
    layer.addEventListener('click',event=>{
      const gift=event.target.closest('[data-rain-gift]');
      if(!gift||state.pausedAt)return;
      const now=Date.now(), id=Number(gift.dataset.rainGift);
      if(!falling(state,now).some(target=>target.id===id))return;
      api.settle();
      if(!catchGift(state,id,now))return;
      render();
      api.changed();
    });
    render();
    return {
      pause(paused){
        if(Boolean(state.pausedAt)===paused)return false;
        if(state.scene.active?.id==='jam')api.settle(true);
        const changed=setPaused(state,Date.now(),paused);
        if(changed)render();
        return changed;
      },
      tick(delta,eligible){
        const now=Date.now(), rect=stage.getBoundingClientRect();
        const visible=rect.top+rect.height*.5>=0&&rect.bottom-rect.height*.5<=window.innerHeight;
        const ribbons=PackingEvents.ribbonScore(state.scene.active);
        const effects=api.effects();
        const phase=advance(state,now,delta,eligible&&visible,{route:api.nextStamp(),effects});
        const [action,id]=phase.split(':');
        if(action==='start'||action==='aurora-start'||action==='scene-start')postcard.hidden=true;
        if(action==='scene-start')notice.textContent=PackingEvents.catalog[id].title+'. '+PackingEvents.hint(id,effects)+'.';
        if(action==='scene-end')notice.textContent=id==='jam'?'Конвейер снова работает в полную силу.':
            id==='ribbons'?'Время вышло · собрано лент: '+ribbons+'.':
              PackingEvents.catalog[id].title+' · время вышло.';
        if(phase==='aurora-start')notice.textContent='Северное сияние! Поймай светящуюся печать, чтобы поставить штамп на открытку.';
        if(phase==='aurora-end')notice.textContent='Сияние погасло. Печать можно поймать, когда оно появится снова.';
        if(phase==='start')notice.textContent='Подаркопад! Лови падающие подарки. Каждый даёт 3 секунды двойного автовыпуска.';
        if(phase==='end')notice.textContent='Подаркопад окончен. Поймано подарков: '+state.caught.length+
          (state.caught.length?' · добавлено '+state.caught.length*bonus/1000+' с двойного автовыпуска.':'.');
        const handExpired=state.scene.handUntil>0&&state.scene.handUntil<=now;
        if(handExpired)state.scene.handUntil=0;
        if(!animation){
          render(now);
          animate(now);
        }
        return Boolean(phase)||handExpired;
      }
    };
  }
  return {restore,advance,falling,catchGift,takeBoost,nextStamp,captureStamp,setPaused,attach};
})();
