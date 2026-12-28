'use strict';

const WorkshopToys = (() => {
  const standardPrice=8_000_000;
  const waterCapacity=3;
  const milestones=[
    {total:1_000_000n,name:'миллион'},
    {total:1_000_000_000n,name:'миллиард'},
    {total:1_000_000_000_000n,name:'триллион'},
    {total:1_000_000_000_000_000n,name:'квадриллион'}
  ];
  const propPositions={gift:25,water:55,bed:82};
  const toys={
    miyeon:{name:'Кролик Миён',walk:'hop',reaction:'hop',lines:[[0,100],[6,50]],price:standardPrice},
    soyeon:{name:'Лев Соён',walk:'stride',reaction:'roar',lines:[[2,100],[8,50]],price:standardPrice},
    minnie:{name:'Мышь Минни',walk:'scurry',reaction:'spin',lines:[[1,100],[7,50]],price:standardPrice},
    yuqi:{name:'Жираф Юци',walk:'stride',reaction:'bow',lines:[[3,100],[9,50]],price:standardPrice},
    shuhua:{name:'Волк Шухуа',walk:'stride',reaction:'wag',lines:[[4,100],[10,50]],price:standardPrice},
    soojin:{name:'Лиса Суджин',walk:'scurry',reaction:'wag',lines:[],price:2_000_000_000_000}
  };
  const ids=Object.keys(toys);
  const art=id=>'art/shelf-toys/'+id+'.webp';
  const shelfPosition=position=>Math.min(89,Math.max(11,position));

  const speech={
    miyeon:{
      lines:['Я проверила лежанку. Удобно. Пять морковок из пяти.',
        'Я подержу ленточку. Только сначала поймай меня!',
        'Если подарок зашуршал, это точно упаковка. Я тут ни при чём.'],
      bedtime:'Разбуди меня, когда повесят съедобные игрушки.',
      celebration:'Ура, первый %s подарков! Завяжем на нём самый большой бант.'
    },
    soyeon:{
      lines:['Клик, клик, пауза. Отлично, у нас уже есть припев.',
        'Я не рычу. Это басы на репетиции.',
        'Коробка хорошо звучит. Подозреваю, внутри ещё одна коробка.'],
      bedtime:'У меня антракт. Если что, я репетирую храп.',
      celebration:'Первый %s подарков! С такой цифрой пора выходить на бис.'
    },
    minnie:{
      lines:['Лунный узел? Конечно, умею. Только бы хвост в него не вплести.',
        'Если кому-то приснится сыр, разбудите меня. Я тоже хочу.',
        'Если наклонить подарок, он шуршит. Значит, точно вкусный.'],
      bedtime:'Ещё пять минуточек. Луна пока высоко.',
      celebration:'Первый %s подарков! Даже луна заглянула поздравить.'
    },
    yuqi:{
      lines:['Хочешь, повешу звезду? Мне и табуретка не нужна.',
        'В прогнозе на сегодня снег. Я вижу чуть дальше остальных.',
        'Шарф длинный, чтобы можно было укрыться вдвоём.'],
      bedtime:'Наконец-то нашлось место, где моя шея помещается целиком.',
      celebration:'Первый %s подарков! Даже мне с моей высоты всей стопки не видно.'
    },
    shuhua:{
      lines:['Я охраняю ёлку. Да, лёжа. Это проверенный метод.',
        'У меня чуткий нос. Печенье в коробке могу найти с трёх шагов.',
        'Один раз вою, и праздник начинается. Два раза вою, и пора пить какао.'],
      bedtime:'Я на страже. Глаза закрыты для маскировки.',
      celebration:'Первый %s подарков! Сейчас завою так, что вся площадь услышит.'
    },
    soojin:{
      lines:['Это не снег на пледе. Просто кончик моего хвоста.',
        'Кто взял красную ленту? Очень хороший вопрос. Смотри, какой у меня бант!',
        'Под моим хвостом теплее, чем под любым пледом. Проверено.'],
      bedtime:'Займу только половинку. Хвосту, конечно, нужна вторая.',
      celebration:'Первый %s подарков! Теперь можно открыть припасённое печенье.'
    }
  };

  function restore(saved){
    const owned=ids.filter(id=>Array.isArray(saved?.owned)&&saved.owned.includes(id));
    // The old collection always gave away the rabbit. Keep it alongside any paid draws.
    if(!saved?.version&&owned.length===1&&owned[0]==='miyeon')owned.pop();
    const seen=saved?.celebratedThrough;
    const celebratedThrough=Number.isInteger(seen)&&seen>=0&&seen<=milestones.length?seen:null;
    const room=restoreRoom(saved?.room);
    return {version:1,owned,selected:owned.includes(saved?.selected)?saved.selected:owned[0]??null,celebratedThrough,room};
  }

  function restoreRoom(saved){
    const asleep=saved?.asleep===true;
    const position=asleep?propPositions.bed:Number.isFinite(saved?.position)?shelfPosition(saved.position):40;
    const water=Number.isInteger(saved?.water)?Math.max(0,Math.min(waterCapacity,saved.water)):0;
    return {position,asleep,water};
  }

  function unlocked(toy,lineCount){
    return !toy.lines.length||toy.lines.some(([line,count])=>lineCount(line)>=count);
  }

  function buy(state,id,lineCount,spend){
    if(!Object.hasOwn(toys,id)||state.owned.includes(id))return false;
    const toy=toys[id];
    if(!unlocked(toy,lineCount)||!spend(toy.price))return false;
    state.owned.push(id);
    state.selected??=id;
    return true;
  }

  function advanceMilestones(state,total){
    const reached=milestones.filter(({total:goal})=>total>=goal).length;
    if(state.celebratedThrough===null){
      state.celebratedThrough=reached;
      return null;
    }
    if(reached<=state.celebratedThrough)return null;
    state.celebratedThrough=reached;
    return state.selected?milestones[reached-1].name:null;
  }

  function attach(root,{autoplay=false,room=restoreRoom(),name,changed=()=>{}}={}){
    root.innerHTML='<div class="toy-yard"><button class="toy-floor" type="button" aria-label="Позвать игрушку на полку" title="Нажми на полку, чтобы позвать игрушку"></button>'+
      '<button class="toy-prop" type="button" data-prop="gift" style="--prop-x:'+propPositions.gift+'%" aria-label="Позвать игрушку к подарку" title="Позвать игрушку к подарку">'+
      '<img src="'+art('play-gift')+'" alt="" width="256" height="256" draggable="false"></button>'+
      '<button class="toy-prop" type="button" data-prop="water" style="--prop-x:'+propPositions.water+'%" title="Наполнить миску водой">'+
      '<img src="'+art('water-bowl')+'" alt="" width="256" height="160" draggable="false"><span class="toy-water" aria-hidden="true"></span></button>'+
      '<button class="toy-prop" type="button" data-prop="bed" style="--prop-x:'+propPositions.bed+'%" aria-label="Уложить игрушку на лежанку" title="Перетащи игрушку на лежанку или нажми на неё">'+
      '<img src="'+art('bed')+'" alt="" width="320" height="128" draggable="false"></button>'+
      '<button class="toy-actor" type="button" title="Поговорить, погладить или перетащить игрушку">'+
      '<span class="toy-sprite"><img class="toy-rest" alt="" width="256" height="256" draggable="false">'+
      '<img class="toy-step" alt="" width="256" height="256" draggable="false">'+
      '<img class="toy-nap" alt="" width="256" height="160" draggable="false"></span>'+
      '<span class="toy-mood" aria-hidden="true"></span><span class="toy-hearts" aria-hidden="true"></span></button></div>'+
      '<div class="toy-story"><p class="toy-speech" role="status" aria-atomic="true"></p></div>';
    const yard=root.querySelector('.toy-yard');
    const actor=yard.querySelector('.toy-actor');
    const image=actor.querySelector('.toy-rest');
    const step=actor.querySelector('.toy-step');
    const nap=actor.querySelector('.toy-nap');
    const mood=actor.querySelector('.toy-mood');
    const hearts=actor.querySelector('.toy-hearts');
    const bubble=root.querySelector('.toy-speech');
    const props=Object.fromEntries([...yard.querySelectorAll('[data-prop]')].map(button=>[button.dataset.prop,button]));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let id, walkTimer, actionTimer, idleTimer, speechTimer;
    let gesture=null, suppressClick=false, celebrating=false;
    let lineIndex=0, idleMoves=0;

    function say(text,celebration=false){
      if(celebrating&&!celebration)return;
      clearTimeout(speechTimer);
      celebrating=celebration;
      bubble.toggleAttribute('data-celebration',celebration);
      bubble.textContent=text;
      if(celebration)speechTimer=setTimeout(()=>{
        celebrating=false;
        bubble.removeAttribute('data-celebration');
      },10000);
    }

    function chat(){
      const {lines}=speech[id];
      say(lines[lineIndex++%lines.length]);
    }

    function celebrate(milestone){
      if(id)say(speech[id].celebration.replace('%s',milestone),true);
    }

    function showWater(){
      props.water.dataset.water=room.water;
      props.water.setAttribute('aria-label','Наполнить миску водой. '+(room.water?'Порций воды: '+room.water+' из '+waterCapacity:'Миска пуста'));
    }

    function showSleep(value){
      actor.toggleAttribute('data-asleep',value);
      props.bed.setAttribute('aria-label',value?'Разбудить игрушку':'Уложить игрушку на лежанку');
      mood.textContent=value?'zZ':'';
    }

    function currentPosition(){
      const bounds=yard.getBoundingClientRect();
      return bounds.width?(actor.getBoundingClientRect().left+actor.offsetWidth/2-bounds.left)/bounds.width*100:room.position;
    }

    function stop(){
      clearTimeout(walkTimer);
      clearTimeout(actionTimer);
      clearTimeout(idleTimer);
      delete yard.dataset.behavior;
      delete actor.dataset.walking;
      mood.textContent=room.asleep?'zZ':'';
    }

    function placeAt(position){
      actor.style.setProperty('--walk-duration','0ms');
      actor.style.left=position+'%';
    }

    function seat(position,asleep=false){
      stop();
      room.position=position;
      room.asleep=asleep;
      placeAt(position);
      showSleep(asleep);
      changed();
      if(asleep)say(speech[id].bedtime);
      else schedule();
    }

    function schedule(delay=12500+Math.random()*8000){
      clearTimeout(idleTimer);
      if(!autoplay||room.asleep||gesture)return;
      idleTimer=setTimeout(()=>{
        if(document.hidden||!yard.getClientRects().length||(document.querySelector('dialog[open]')&&!yard.closest('dialog[open]'))){
          schedule();
          return;
        }
        if(room.water){
          approach('water');
          return;
        }
        idleMoves++;
        if(idleMoves%3===0)approach('gift');
        else{
          if(idleMoves%2===0)chat();
          if(!reduced.matches)walkTo(currentPosition()<50?72:31);
          else schedule();
        }
      },delay);
    }

    function act(key){
      if(key==='bed'){
        seat(propPositions.bed,true);
        return;
      }
      if(key==='water'&&!room.water){
        schedule();
        return;
      }
      yard.dataset.behavior=key==='pet'?toys[id].reaction:key;
      if(key==='pet')chat();
      if(key==='gift'){
        yard.style.setProperty('--push-direction',actor.dataset.direction==='left'?-1:1);
        say('Что там внутри? Сейчас попробую развязать бант.');
      }
      if(key==='water'){
        room.water--;
        showWater();
        changed();
        say(room.water?'Глоток воды, и можно снова играть.':'Вся вода выпита. Наполни миску нажатием.');
      }
      actionTimer=setTimeout(()=>{
        stop();
        schedule();
      },key==='water'?1250:1500);
    }

    function walkTo(position,key){
      if(!id||room.asleep)return;
      const from=currentPosition();
      stop();
      placeAt(from);
      // Commit the starting position so a new walk can interrupt an earlier transition.
      actor.getBoundingClientRect();
      const to=shelfPosition(position);
      const distance=Math.abs(to-from);
      const duration=distance<2||reduced.matches?0:Math.min(1500,Math.round(distance*16+120));
      if(distance>=2)actor.dataset.direction=to<from?'left':'right';
      actor.style.setProperty('--walk-duration',duration+'ms');
      actor.style.left=to+'%';
      if(duration)actor.dataset.walking='';
      const finish=()=>{
        delete actor.dataset.walking;
        if(key==='gift'||key==='water')actor.dataset.direction=propPositions[key]<to?'left':'right';
        if(key)act(key);
        else schedule();
      };
      if(duration)walkTimer=setTimeout(finish,duration);
      else finish();
    }

    function approach(key){
      const offset=Math.min(17,(actor.offsetWidth/2+props[key].offsetWidth/5)/yard.clientWidth*100);
      const side=currentPosition()<=propPositions[key]?-1:1;
      walkTo(propPositions[key]+side*offset,key);
    }

    function fillBowl(){
      if(room.water<waterCapacity){
        room.water=waterCapacity;
        showWater();
        changed();
      }
      if(!room.asleep&&!actor.hasAttribute('data-walking')&&!yard.dataset.behavior){
        say('Свежая вода! Подойду попить чуть позже.');
        schedule(4000+Math.random()*3000);
      }
    }

    function heart(){
      const icon=document.createElement('span');
      icon.className='toy-heart';
      icon.textContent='♥';
      icon.style.left=(28+Math.random()*44)+'%';
      hearts.append(icon);
      setTimeout(()=>icon.remove(),950);
    }

    function overBed(x,y){
      const bounds=props.bed.getBoundingClientRect();
      return x>=bounds.left-7&&x<=bounds.right+7&&y>=bounds.top-15&&y<=bounds.bottom+7;
    }

    actor.addEventListener('pointerdown',event=>{
      if(!id||gesture||!event.isPrimary||event.button!==0)return;
      const position=currentPosition();
      stop();
      placeAt(position);
      gesture={pointer:event.pointerId,position,wasAsleep:room.asleep,bounds:actor.getBoundingClientRect(),
        startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,
        lastHeart:0,stroked:false,dragging:false};
      suppressClick=false;
      actor.setPointerCapture(event.pointerId);
    });

    actor.addEventListener('pointermove',event=>{
      if(event.pointerId!==gesture?.pointer)return;
      const {clientX:x,clientY:y}=event;
      const g=gesture;
      if(Math.hypot(x-g.startX,y-g.startY)<6&&!g.dragging&&!g.stroked)return;
      const {left,right,top,bottom}=g.bounds;
      if(g.dragging||x<left-7||x>right+7||y<top-12||y>bottom+14){
        if(!g.dragging){
          g.dragging=true;
          showSleep(false);
          actor.dataset.dragging='';
        }
        if(Math.abs(x-g.x)>=4)actor.dataset.direction=x<g.x?'left':'right';
        g.x=x;
        const bounds=yard.getBoundingClientRect();
        placeAt(shelfPosition((x-bounds.left)/bounds.width*100));
        const lift=Math.min(34,Math.max(0,bounds.bottom-y-actor.offsetHeight*.55));
        actor.style.setProperty('--toy-lift',lift+'px');
        props.bed.toggleAttribute('data-drop-target',overBed(x,y));
      }else if(Math.hypot(x-g.x,y-g.y)>=4&&performance.now()-g.lastHeart>=135){
        g.stroked=true;
        g.lastHeart=performance.now();
        g.x=x;
        g.y=y;
        heart();
      }
    });

    function finishGesture(event){
      if(event.pointerId!==gesture?.pointer)return;
      const {dragging,stroked,position,wasAsleep}=gesture;
      gesture=null;
      suppressClick=dragging||stroked;
      delete actor.dataset.dragging;
      actor.style.removeProperty('--toy-lift');
      props.bed.removeAttribute('data-drop-target');
      if(dragging&&event.type==='pointerup'){
        const {clientX:x,clientY:y}=event;
        if(overBed(x,y)){
          seat(propPositions.bed,true);
          return;
        }
        const bounds=yard.getBoundingClientRect();
        if(x>=bounds.left&&x<=bounds.right&&y>=bounds.top&&y<=bounds.bottom){
          seat(shelfPosition((x-bounds.left)/bounds.width*100));
          return;
        }
      }
      if(dragging){
        placeAt(position);
        showSleep(wasAsleep);
      }
      if(stroked&&!dragging&&!room.asleep)chat();
      schedule();
    }

    actor.addEventListener('pointerup',finishGesture);
    actor.addEventListener('pointercancel',finishGesture);
    actor.addEventListener('lostpointercapture',finishGesture);

    yard.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button||!id)return;
      if(button===props.water){
        fillBowl();
        return;
      }
      if(button===props.bed){
        if(room.asleep){
          seat(propPositions.bed-14);
          chat();
        }else walkTo(propPositions.bed,'bed');
        return;
      }
      if(room.asleep)return;
      if(button===actor){
        if(!event.detail||!suppressClick)walkTo(currentPosition(),'pet');
        return;
      }
      if(button===props.gift){
        approach('gift');
        return;
      }
      const bounds=yard.getBoundingClientRect();
      walkTo(event.detail?(event.clientX-bounds.left)/bounds.width*100:50);
    });
    yard.addEventListener('keydown',event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      if(!room.asleep)walkTo(currentPosition()+(event.key==='ArrowLeft'?-15:15));
    });

    function show(next){
      if(id===next)return;
      id=next;
      stop();
      hearts.replaceChildren();
      clearTimeout(speechTimer);
      celebrating=false;
      lineIndex=0;
      idleMoves=0;
      if(!id)return;
      yard.dataset.walk=toys[id].walk;
      actor.dataset.direction='right';
      placeAt(room.position);
      showSleep(room.asleep);
      showWater();
      image.src=art(id);
      step.src=art(id+'-walk');
      nap.src=art(id+'-nap');
      actor.setAttribute('aria-label','Поиграть с игрушкой «'+toys[id].name+'»');
      if(name)name.textContent=toys[id].name;
      if(room.asleep)say(speech[id].bedtime);
      else chat();
      schedule();
    }
    return {show,stop,celebrate};
  }

  function attachCollection(state,{balance,amount,spend,changed,lineCount,lineName,lineIcon}){
    const panel=document.getElementById('shop-toys');
    const dialog=panel.closest('dialog');
    const content=document.getElementById('toy-collection-content');
    const notice=document.getElementById('toy-collection-notice');
    function update(){
      if(!dialog.open||panel.hidden)return;
      const funds=balance();
      for(const button of content.querySelectorAll('[data-buy-toy]')){
        const toy=toys[button.dataset.buyToy];
        const ready=unlocked(toy,lineCount);
        const card=button.closest('.toy-card');
        for(const row of card.querySelectorAll('[data-line]')){
          const have=lineCount(Number(row.dataset.line));
          const goal=Number(row.dataset.goal);
          const count=have+' / '+goal;
          const progress=row.querySelector('b');
          if(progress.textContent!==count)progress.textContent=count;
          row.toggleAttribute('data-complete',have>=goal);
        }
        const needsGifts=funds<BigInt(toy.price);
        button.disabled=!ready||needsGifts;
        button.title=ready?(needsGifts?'Не хватает подарков':''):'Выполни условие по одной из линий';
      }
    }

    function conditions(toy){
      if(!toy.lines.length)return '<p class="toy-price-only">Доступна за подарки</p>';
      return '<ul class="toy-requirements" aria-label="Достаточно одной из линий">'+toy.lines.map(([line,goal])=>
        '<li data-line="'+line+'" data-goal="'+goal+'"><img src="'+lineIcon(line)+'" alt="" width="24" height="24">'+
        '<span>'+lineName(line)+'</span><b></b></li>').join('')+'</ul>';
    }

    function render(){
      content.innerHTML='<div class="toy-shop-hero"><img src="'+art('collection')+'" width="1440" height="600" '+
        'alt="Кролик, лев, мышь, жираф, волк и лиса в новогодней мастерской">'+
        '<div class="toy-purchase-guide"><p>Для покупки игрушки достаточно выполнить <strong>одно из двух условий по линиям</strong> на её карточке. Лиса Суджин доступна за подарки.</p>'+
        (!state.selected?'<p>Первая покупка откроет полку под упаковкой подарков.</p>':'')+'</div></div>'+
        '<div class="toy-catalog">'+ids.map(id=>{
          const toy=toys[id];
          const title='toy-card-'+id;
          const owned=state.owned.includes(id);
          return '<article class="winter-shop-card toy-card" data-toy="'+id+'" aria-labelledby="'+title+'">'+
            '<div class="toy-portrait"><img src="'+art(id)+'" alt="" width="256" height="256" loading="lazy">'+
            (owned?'<span class="roulette-owned-mark" role="img" aria-label="Есть в коллекции">✓</span>':'')+'</div>'+
            '<h4 id="'+title+'">'+toy.name+'</h4>'+
            (state.selected===id?'<p class="winter-shop-owned" tabindex="-1">На полке</p>':owned?
              '<button class="buy" type="button" data-place-toy="'+id+'" aria-describedby="'+title+'">Поселить</button>':
              conditions(toy)+'<button class="buy" type="button" data-buy-toy="'+id+'" aria-describedby="'+title+'">Купить · '+amount(toy.price)+'</button>')+'</article>';
        }).join('')+'</div>';
      update();
    }

    function focusCard(id){
      content.querySelector('[data-toy="'+id+'"] .buy, [data-toy="'+id+'"] .winter-shop-owned')?.focus({preventScroll:true});
    }

    function report(text){
      notice.hidden=false;
      notice.textContent=text;
    }

    function open(){
      notice.hidden=true;
      notice.textContent='';
      render();
      content.scrollTop=0;
    }
    content.addEventListener('click',event=>{
      const button=event.target.closest('button:not(:disabled)');
      if(!button)return;
      const {buyToy,placeToy}=button.dataset;
      if(buyToy){
        const first=!state.selected;
        if(!buy(state,buyToy,lineCount,spend))return;
        render();
        report(first?'Полка открыта. На ней поселилась игрушка «'+toys[buyToy].name+'».':
          'Игрушка «'+toys[buyToy].name+'» добавлена в коллекцию.');
        changed();
        focusCard(buyToy);
      }else if(state.owned.includes(placeToy)&&state.selected!==placeToy){
        state.selected=placeToy;
        render();
        report('На полке теперь '+toys[placeToy].name+'.');
        changed();
        focusCard(placeToy);
      }
    });
    return {open,update};
  }

  return {restore,buy,unlocked,advanceMilestones,art,toys,attach,attachCollection};
})();
