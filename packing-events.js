'use strict';

const PackingEvents = (() => {
  const handDuration=30_000, lightsCelebration=2500, ribbonReward=4, legacyRibbonReward=8, goldenSeconds=45;
  const visibleRibbons=3;
  const ribbonOrder=[0,4,2,3,1,5];
  const colors=[
    {color:'red',name:'Красный',symbol:'●'},
    {color:'gold',name:'Жёлтый',symbol:'◆'},
    {color:'green',name:'Зелёный',symbol:'▲'},
    {color:'blue',name:'Синий',symbol:'■'}
  ];
  const colorIds=colors.map((_,index)=>index);
  const jamPreview=4000, jamReplay=2000;
  const catalog={
    ribbons:{title:'Россыпь лент',duration:15_000,art:'ribbon',
      target:'Вытянуть ленты',points:[[24,33],[50,33],[76,33],[24,65],[50,65],[76,65]]},
    golden:{title:'Золотая посылка',duration:12_000,art:'golden-parcel',
      target:'Поймать золотую посылку',points:[[50,59]],moving:true},
    lights:{title:'Огни на ёлке',hint:'Соедини огоньки одного цвета · клик ×1,5',duration:20_000,art:'bulb',doneArt:'bulb-lit',
      points:[[50,19],[40,36],[61,37],[31,57],[50,54],[70,57],[40,77],[62,78]],
      success:'Ёлка зажглась! За клик ×1,5 на 30 секунд.'},
    frost:{title:'Сбей иней',hint:'Сбей все снежинки, чтобы запустить автовыпуск',duration:null,art:'frost',
      target:'Убрать снежинку',points:Array.from({length:35},(_,i)=>[
        8+i%7*14+(Math.floor(i/7)%2)*1.5,11+Math.floor(i/7)*19.5+(i%3-1)*1.5]),negative:true,
      success:'Иней сбит. Автовыпуск снова работает.'},
    jam:{title:'Заело конвейер',hint:'Повтори порядок цветов',duration:20_000,art:'lever',doneArt:'lever-fixed',
      points:[[16,74],[39,74],[61,74],[84,74]],negative:true,
      success:'Конвейер снова работает в полную силу.'}
  };
  const ids=Object.keys(catalog);
  const hasId=id=>Object.hasOwn(catalog,id);
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const roll=(min,max,random)=>min+Math.floor(random()*(max-min+1));
  const ribbonScore=active=>active?.ribbons?.earned??0;
  const frostCount=(reduction=0)=>Math.round(catalog.frost.points.length*(100-reduction)/100);
  const targetCount=active=>active.id==='frost'?(active.snowflakes??frostCount()):catalog[active.id].points.length;
  const ribbonsPerCatch=effects=>ribbonReward+(effects?.ribbons??0);
  const goldenPayout=effects=>goldenSeconds+(effects?.golden??0);
  function hint(id,effects){
    if(id==='ribbons'){
      const count=ribbonsPerCatch(effects);
      return 'Нажимай на катушки · по '+count+(count===4?' ленты':' лент');
    }
    if(id==='golden')return 'Поймай посылку · '+goldenPayout(effects)+' с выпуска';
    return catalog[id]?.hint??'';
  }

  function restoreRibbons(saved,legacyHits=0){
    const order=saved?.order;
    const validOrder=Array.isArray(order)&&order.length===ribbonOrder.length&&
      new Set(order).size===ribbonOrder.length&&order.every(index=>ribbonOrder.includes(index));
    return {
      earned:integer(saved?.earned)?saved.earned:legacyHits*legacyRibbonReward,
      order:validOrder?order.slice():ribbonOrder.slice()
    };
  }

  function shuffle(items,random){
    for(let i=items.length-1;i>0;i--){
      const j=roll(0,i,random);
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }

  const startJam=random=>({order:shuffle(colorIds.slice(),random),peekUntil:jamPreview,retry:false});
  const jamPreviewing=(active,now)=>active?.id==='jam'&&now-active.at<active.jam.peekUntil;

  function restoreJam(source,hits,random){
    const order=source.jam?.order;
    const validOrder=Array.isArray(order)&&order.length===colors.length&&new Set(order).size===colors.length&&
      order.every(index=>colorIds.includes(index));
    if(!validOrder)return {id:'jam',at:source.at,hits:[],jam:startJam(random)};
    const peekUntil=integer(source.jam.peekUntil)?Math.min(source.jam.peekUntil,catalog.jam.duration):jamPreview;
    return {
      id:'jam',at:source.at,hits:hits.every((index,i)=>index===order[i])?hits:[],
      jam:{order:order.slice(),peekUntil,retry:source.jam.retry===true}
    };
  }

  const startLights=random=>({pattern:shuffle([...colorIds,...colorIds],random),selected:null});

  function restoreLights(source,hits,random){
    const pattern=source.lights?.pattern;
    const validPattern=Array.isArray(pattern)&&pattern.length===catalog.lights.points.length&&
      colorIds.every(color=>pattern.filter(item=>item===color).length===2);
    if(!validPattern)return {id:'lights',at:source.at,hits:[],lights:startLights(random)};
    const validHits=hits.length%2===0&&hits.every((index,i)=>i%2===1||pattern[index]===pattern[hits[i+1]]);
    if(validHits&&hits.length===pattern.length)return null;
    const progress=validHits?hits:[];
    const selected=source.lights.selected;
    return {id:'lights',at:source.at,hits:progress,lights:{
      pattern:pattern.slice(),
      selected:integer(selected)&&selected<pattern.length&&!progress.includes(selected)?selected:null
    }};
  }

  function restore(saved,now,random=Math.random){
    const source=saved?.active;
    const event=hasId(source?.id)?catalog[source.id]:null;
    let active=null;
    if(event&&integer(source.at)&&source.at>0&&source.at<=now){
      const snowflakes=source.id==='frost'&&integer(source.snowflakes)&&
        source.snowflakes>=5&&source.snowflakes<=frostCount()?source.snowflakes:event.points.length;
      const hits=Array.isArray(source.hits)?[...new Set(source.hits.filter(hit=>integer(hit)&&hit<snowflakes))]:[];
      if(source.id==='ribbons'){
        const legacyHits=hits.filter(index=>index<5).length;
        if(source.ribbons||legacyHits<5){
          active={id:source.id,at:source.at,hits:[],ribbons:restoreRibbons(source.ribbons,legacyHits)};
        }
      }else if(source.id==='jam'&&hits.length<event.points.length)active=restoreJam(source,hits,random);
      else if(source.id==='lights')active=restoreLights(source,hits,random);
      else if(hits.length<snowflakes){
        active={id:source.id,at:source.at,hits};
        if(source.id==='frost')active.snowflakes=snowflakes;
      }
    }
    const jamFrom=integer(saved?.jamFrom)&&saved.jamFrom<=now?saved.jamFrom:0;
    return {
      active,
      nextIn:integer(saved?.nextIn)&&saved.nextIn<=160_000?saved.nextIn:roll(70_000,100_000,random),
      bag:Array.isArray(saved?.bag)?[...new Set(saved.bag.filter(hasId))]:[],
      last:hasId(saved?.last)?saved.last:'',
      handUntil:integer(saved?.handUntil)&&saved.handUntil>now&&saved.handUntil<=now+handDuration?saved.handUntil:0,
      jamFrom,
      jamUntil:jamFrom&&integer(saved.jamUntil)&&saved.jamUntil>=jamFrom&&saved.jamUntil<=jamFrom+catalog.jam.duration?saved.jamUntil:0
    };
  }
  function current(state,now){
    const active=state.active;
    if(!active||now<active.at)return null;
    const duration=catalog[active.id].duration;
    return duration===null||now<active.at+duration?active:null;
  }
  function advance(state,now,delta,eligible,random=Math.random,effects){
    if(state.active){
      if(current(state,now))return '';
      const id=state.active.id;
      state.active=null;
      return 'scene-end:'+id;
    }
    if(!eligible)return '';
    state.nextIn=Math.max(0,state.nextIn-delta);
    if(state.nextIn)return '';
    const frostDisabled=effects?.frost===100;
    if(frostDisabled)state.bag=state.bag.filter(id=>id!=='frost');
    if(!state.bag.length)state.bag=ids.filter(id=>id!=='frost'||!frostDisabled);
    const candidates=state.bag.length>1?state.bag.filter(id=>id!==state.last):state.bag;
    const id=candidates[Math.floor(random()*candidates.length)];
    state.bag=state.bag.filter(item=>item!==id);
    state.last=id;
    state.active={id,at:now,hits:[]};
    if(id==='frost')state.active.snowflakes=frostCount(effects?.frost);
    if(id==='ribbons')state.active.ribbons=restoreRibbons();
    if(id==='lights')state.active.lights=startLights(random);
    state.nextIn=roll(100_000,160_000,random);
    if(id==='jam'){
      state.active.jam=startJam(random);
      state.jamFrom=now;
      state.jamUntil=now+catalog.jam.duration;
    }
    return 'scene-start:'+id;
  }
  function replayJam(state,now,retry=false){
    const active=current(state,now);
    if(active?.id!=='jam'||jamPreviewing(active,now))return false;
    active.hits=[];
    active.jam.peekUntil=Math.min(catalog.jam.duration,now-active.at+jamReplay);
    active.jam.retry=retry;
    return true;
  }

  function hit(state,index,now,effects){
    const active=current(state,now);
    if(!active)return null;
    const {id,hits}=active, event=catalog[id];
    if(id==='ribbons'){
      const {ribbons}=active;
      const slot=ribbons.order.indexOf(index);
      if(slot<0||slot>=visibleRibbons)return null;
      ribbons.order.splice(slot,1);
      ribbons.order.push(index);
      const reward=ribbonsPerCatch(effects);
      ribbons.earned+=reward;
      return {id,reward,next:ribbons.order[visibleRibbons-1],complete:false};
    }
    if(!integer(index)||index>=targetCount(active))return null;
    if(id==='lights'){
      if(hits.includes(index))return null;
      const {lights}=active;
      const previous=lights.selected;
      lights.selected=previous===null?index:null;
      if(previous===null||previous===index)return {id,complete:false};
      if(lights.pattern[previous]!==lights.pattern[index])return {id,complete:false,wrong:true};
      hits.push(previous,index);
      const complete=hits.length===event.points.length;
      if(complete){
        state.handUntil=now+handDuration;
        state.active=null;
      }
      return {id,complete};
    }
    if(id==='jam'){
      if(jamPreviewing(active,now))return null;
      if(index!==active.jam.order[hits.length]){
        replayJam(state,now,true);
        return {id,complete:false,count:0,wrong:true};
      }
    }else if(hits.includes(index))return null;
    hits.push(index);
    const complete=hits.length===targetCount(active);
    if(complete){
      state.active=null;
      if(id==='jam')state.jamUntil=now;
    }
    return {id,complete,count:hits.length};
  }
  function handFactor(state,now){
    return state.handUntil>now?1.5:1;
  }
  const lightsCelebrating=(state,now)=>state.handUntil-now>handDuration-lightsCelebration;
  const frostSeconds=(state,from,to)=>state.active?.id==='frost'?Math.max(0,to-Math.max(from,state.active.at))/1000:0;
  const productionFactor=(state,now)=>current(state,now)?.id==='frost'?0:
    (state.jamFrom<=now&&now<state.jamUntil ? .5 : 1);
  const lostSeconds=(state,from,to)=>frostSeconds(state,from,to)+
    Math.max(0,Math.min(to,state.jamUntil)-Math.max(from,state.jamFrom))/2000;

  function attach(state,layer,api){
    let displayed='', buttons=[], jamConsole;
    function render(active,now){
      const id=active?.id??'';
      if(displayed!==id){
        displayed=id;
        const points=id?catalog[id].points:[];
        const count=active?targetCount(active):0;
        const positions=count===points.length?points:Array.from({length:count},(_,i)=>
          points[Math.round(i*(points.length-1)/(count-1))]);
        buttons=positions.map(([x,y],i)=>{
          const button=document.createElement('button');
          button.type='button';
          button.className='packing-event-target';
          button.dataset.eventTarget=String(i);
          if(id==='jam')button.setAttribute('aria-label',colors[i].name+' рычаг');
          else if(id==='lights')button.setAttribute('aria-label',colors[active.lights.pattern[i]].name+' огонёк '+(i+1));
          else button.setAttribute('aria-label',catalog[id].target+(catalog[id].points.length>1?' '+(i+1):''));
          button.innerHTML=id==='frost'?'<span aria-hidden="true">'+['❄','❅','❆'][i%3]+'</span>':
            '<img alt="" width="144" height="144" draggable="false">';
          if(id==='jam'||id==='lights'){
            const color=colors[id==='jam'?i:active.lights.pattern[i]];
            button.dataset.eventColor=color.color;
            button.insertAdjacentHTML('beforeend','<span class="event-color-symbol" aria-hidden="true">'+color.symbol+'</span>');
          }
          button.style.left=x+'%';
          button.style.top=y+'%';
          return button;
        });
        jamConsole=id==='jam'?createJamConsole():null;
        layer.replaceChildren(...(jamConsole?[jamConsole.panel,...buttons]:buttons));
      }
      if(!active)return;
      const {hits}=active, event=catalog[id];
      const previewing=jamPreviewing(active,now);
      if(jamConsole)renderJamConsole(jamConsole,active,previewing);
      for(const [i,button] of buttons.entries()){
        const done=hits.includes(i);
        const ready=id==='ribbons'?active.ribbons.order.indexOf(i)<visibleRibbons:id==='jam'||!done;
        const selected=id==='lights'&&active.lights.selected===i;
        button.hidden=id==='ribbons'?!ready:done&&id!=='lights'&&id!=='jam';
        button.disabled=!ready;
        button.dataset.state=done?'done':selected?'selected':ready?'ready':'waiting';
        if(id==='jam')button.setAttribute('aria-disabled',String(previewing));
        if(id==='lights')button.setAttribute('aria-pressed',String(selected||done));
        if(id!=='frost'){
          const image=artPath(done&&event.doneArt?event.doneArt:event.art);
          if(button.firstElementChild.getAttribute('src')!==image)button.firstElementChild.src=image;
        }
      }
      if(event.moving){
        const elapsed=now-active.at;
        buttons[0].style.left=(50+Math.sin(elapsed/1020-1.3)*29)+'%';
        buttons[0].style.top=(59+Math.sin(elapsed/720)*12)+'%';
      }
    }
    layer.addEventListener('keydown',event=>{
      if(event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault();
    });
    layer.addEventListener('click',event=>{
      if(api.paused())return;
      const now=Date.now();
      if(event.target.closest('[data-jam-replay]')){
        if(replayJam(state,now))api.changed();
        return;
      }
      const button=event.target.closest('[data-event-target]');
      const active=current(state,now);
      if(!button||button.disabled||!active||jamPreviewing(active,now))return;
      api.settle(active.id==='frost'||active.id==='jam');
      const effects=api.effects();
      const result=hit(state,Number(button.dataset.eventTarget),now,effects);
      if(!result)return;
      const {id,complete}=result;
      let reward='';
      if(id==='ribbons')reward=api.addRibbons(result.reward);
      if(id==='golden')reward=api.collectGolden(goldenPayout(effects));
      if(id==='lights'&&result.wrong){
        reward='Другой цвет';
        api.notice('Для пары нужен огонёк такого же цвета.');
      }
      if(reward)api.feedback(button,reward);
      if(complete){
        api.notice(catalog[id].success??'Золотая посылка поймана · '+reward+'.');
      }
      const focused=document.activeElement===button;
      api.changed();
      if(focused&&id!=='jam'&&(id!=='lights'||button.disabled||complete)){
        const next=id==='ribbons'?buttons[result.next]:buttons.find(item=>!item.disabled);
        if(next)next.focus({preventScroll:true});
        else api.focusGift();
      }
    });
    return {render};
  }

  function createJamConsole(){
    const panel=document.createElement('div');
    panel.className='jam-console';
    panel.innerHTML='<div class="jam-console-heading"><strong aria-live="polite"></strong>'+
      '<button type="button" data-jam-replay>Показать снова</button></div>'+
      '<div class="jam-sequence" role="list" aria-label="Порядок цветов"></div>';
    const sequence=panel.querySelector('.jam-sequence');
    const steps=colors.map(()=>{
      const tile=document.createElement('span');
      tile.setAttribute('role','listitem');
      sequence.append(tile);
      return tile;
    });
    return {panel,steps,heading:panel.querySelector('strong'),replay:panel.querySelector('button')};
  }

  function renderJamConsole({panel,steps,heading,replay},active,previewing){
    const label=previewing?(active.jam.retry?'Порядок сбился. Запомни снова':'Запомни порядок'):'Повтори порядок';
    if(heading.textContent!==label)heading.textContent=label;
    panel.dataset.preview=String(previewing);
    replay.setAttribute('aria-disabled',String(previewing));
    for(const [i,tile] of steps.entries()){
      const shown=previewing||i<active.hits.length;
      const lever=colors[active.jam.order[i]];
      const symbol=shown?lever.symbol:'·';
      if(tile.textContent!==symbol)tile.textContent=symbol;
      tile.dataset.eventColor=shown?lever.color:'';
      tile.setAttribute('aria-label',shown?lever.name+' рычаг':'Шаг '+(i+1));
    }
  }

  const artPath=name=>'art/events/'+name+'.webp';
  return {restore,current,advance,hit,replayJam,handFactor,lightsCelebrating,productionFactor,lostSeconds,frostSeconds,
    ribbonScore,frostCount,targetCount,ribbonsPerCatch,goldenPayout,hint,catalog,attach,artPath};
})();
