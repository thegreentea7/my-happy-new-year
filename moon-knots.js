'use strict';

const MoonKnots = (() => {
  const line = 1;
  const colors = [
    {name:'лиловая', mark:'☾'},
    {name:'красная', mark:'●'},
    {name:'голубая', mark:'✦'},
    {name:'изумрудная', mark:'◆'},
    {name:'янтарная', mark:'▲'},
    {name:'жемчужная', mark:'✿'}
  ];
  const directions = [
    {mask:1, reverse:4, dx:0, dy:-1, name:'север'},
    {mask:2, reverse:8, dx:1, dy:0, name:'восток'},
    {mask:4, reverse:1, dx:0, dy:1, name:'юг'},
    {mask:8, reverse:2, dx:-1, dy:0, name:'запад'}
  ];
  const levels = [
    {name:'Полумесяц', size:4, paths:[[4,5,6,7]], locks:[6]},
    {name:'Вишнёвый бархат', size:4, paths:[[0,1,5,6,10,11],[4,8,9,13,14,15]]},
    {name:'Серебряная лента', size:4, paths:[[0,4,5,6,7,3],[8,9,10,14,15]], locks:[5]},
    {name:'Двойная вязка', size:4, paths:[[0,1,2,6,10,11,15],[4,5,9,13,14]], locks:[6,9]},
    {name:'Ёлочная звезда', size:4, paths:[[0,4,5,6,7,3],[2,6,10,14]]},
    {name:'Рубиновая петля', size:5, paths:[[10,11,12,13,14,19],[2,7,12,17,22,23]], locks:[13]},
    {name:'Иней на ленте', size:5, paths:[[0,5,10,11,12,13,14,9,4],[2,7,12,17,22,23,24]], locks:[11,17]},
    {name:'Две орбиты', size:5, paths:[[5,6,7,8,9,4],[2,7,12,17,22,21,20],[10,11,16,15]], locks:[6]},
    {name:'Письмо при луне', size:5, paths:[[0,1,6,11,12,13,14,9,4],[2,7,12,17,22,23,24],[5,10,15,16,21,20]], locks:[11,17,16]},
    {name:'Три огонька', size:5, paths:[[0,5,6,7,8,9,4],[2,7,12,17,22,23,24],[10,11,16,15,20,21]], locks:[8,16]},
    {name:'Созвездие Минни', size:5, paths:[[5,6,7,8,9],[1,6,11,16,21,20],[3,8,13,14,19,24,23]], locks:[11,14]},
    {name:'Бант к полуночи', size:5, paths:[[0,5,6,7,8,9,4],[1,6,11,16,17,18,23,24],[3,8,13,14,19]], locks:[7,17,14]},
    ...MoonCampaign
  ];
  const legacyLevelCount=12;
  const bowBonuses=[
    {factor:1.5, stats:['click'], label:'Бонус к базовому клику'},
    {factor:1.75, stats:['production'], label:'Подарки от автопроизводства'},
    {factor:2, stats:['parts'], label:'Выпуск деталей для ателье'},
    {factor:2.25, stats:['click'], label:'Бонус к базовому клику'},
    {factor:2.5, stats:['orders'], label:'Подарки за новые заказы жителей'},
    {factor:2.75, stats:['production'], label:'Подарки от автопроизводства'},
    {factor:3, stats:['parts'], label:'Выпуск деталей для ателье'},
    {factor:3.25, stats:['offline'], label:'Подарки за время вне игры'},
    {factor:3.5, stats:['orders'], label:'Подарки за новые заказы жителей'},
    {factor:4, stats:['production'], label:'Подарки от автопроизводства'},
    {factor:5, stats:['click'], label:'Бонус к базовому клику'},
    {factor:6, stats:['click','production'], label:'Базовый клик и автовыпуск'}
  ];
  const bowMilestones=[1,5,10,18,26,36,48,60,72,84,93,100];
  const bowStats={click:'клик',production:'выпуск',parts:'детали',orders:'заказы',offline:'офлайн'};
  const bowUnlocked=(best,id)=>Boolean(bowBonuses[id]&&best[bowMilestones[id]-1]>0);
  const hasBow=best=>bowMilestones.some((_,id)=>bowUnlocked(best,id));
  function bowBoost(state,stat){
    const bow=bowBonuses[state.equippedBow];
    return bow?.stats.includes(stat)?bow.factor:1;
  }
  const dailyId=levels.length;
  const dailyReward=18;
  const {day,dateLabel,resetLabel}=WorkshopCalendar;
  const number = new Intl.NumberFormat('ru-RU');
  const bowEffect=id=>bowBonuses[id].label+' ×'+number.format(bowBonuses[id].factor);
  const plural = new Intl.PluralRules('ru-RU');
  const ribbonsText=n=>number.format(n)+' '+({one:'лента',few:'ленты',many:'лент'}[plural.select(n)]||'ленты');
  const movesText=n=>number.format(n)+' '+({one:'поворот',few:'поворота',many:'поворотов'}[plural.select(n)]||'поворота');
  const valid=n=>Number.isSafeInteger(n)&&n>=0;
  const levelReward=id=>Math.min(58,6+2*id);
  const button=(label,action,id,attrs='',disabled=false)=>'<button type="button" data-winter-action="games-moon-'+action+'" data-key="'+id+'"'+attrs+(disabled?' disabled':'')+'>'+label+'</button>';
  const bowArt=id=>'art/minigames/moon-bow-'+id+'.webp';
  const bowImage=id=>'<img class="moon-bow" src="'+bowArt(id)+
    '" alt="" width="144" height="144" loading="lazy">';
  const ribbonArt='art/minigames/moon-ribbons/';

  // One code point per move keeps all campaign drafts under the save size limit.
  const encodeTurns=turns=>turns.map(id=>String.fromCharCode(256+id)).join('');
  const decodeTurns=code=>Array.from(code||'',value=>value.charCodeAt(0)-256);
  const moveLimit=360;
  function restore(source){
    const best=levels.map((_,i)=>valid(source?.best?.[i])?source.best[i]:0);
    const past=source?.daily;
    const daily=valid(past?.day)&&valid(past?.best)&&past.best?{day:past.day,best:past.best}:null;
    const drafts={};
    const saved=source?.run;
    const priorDaily=saved?.id===legacyLevelCount&&valid(saved.day)&&saved.day>0;
    const last=valid(source?.last)&&source.last<=dailyId?source.last:
      priorDaily?dailyId:valid(saved?.id)&&saved.id<=dailyId?saved.id:null;
    for(const [id,code] of Object.entries(source?.drafts||{})){
      if(!/^(0|[1-9][0-9]?)$/.test(id)||Number(id)>=dailyId||typeof code!=='string')continue;
      const cleaned=code.replace(/[^\u0100-\u0150]/g,'').slice(0,moveLimit);
      if(cleaned)drafts[id]=cleaned;
    }
    const oldTurns=Array.isArray(saved?.turns)?encodeTurns(saved.turns.filter(id=>valid(id)&&id<81).slice(0,moveLimit)):'';
    if(saved?.day===0&&valid(saved.id)&&saved.id<dailyId&&oldTurns&&!drafts[saved.id])drafts[saved.id]=oldTurns;
    const dailyDraftDay=source?.dailyDraft?.day;
    const dailyDraftTurns=source?.dailyDraft?.turns;
    const dailyDraft=valid(dailyDraftDay)&&typeof dailyDraftTurns==='string'?
      {day:dailyDraftDay,turns:dailyDraftTurns.replace(/[^\u0100-\u0150]/g,'').slice(0,moveLimit)}:
      (priorDaily||saved?.id===dailyId)&&valid(saved.day)&&oldTurns?{day:saved.day,turns:oldTurns}:null;
    const legacyDaily=priorDaily?saved.day:valid(source?.legacyDaily)?source.legacyDaily:null;
    const equippedBow=valid(source?.equippedBow)&&bowUnlocked(best,source.equippedBow)?
      source.equippedBow:null;
    return {best,daily,drafts,dailyDraft,last,legacyDaily,equippedBow,pending:valid(source?.pending)?source.pending:0};
  }
  function step(from,to,size){
    const dx=to%size-from%size, dy=Math.floor(to/size)-Math.floor(from/size);
    return directions.find(dir=>dir.dx===dx&&dir.dy===dy)?.mask||0;
  }
  function rotateMask(mask,turns){
    return ((mask<<turns)|(mask>>(4-turns)))&15;
  }
  function dailyLevel(today,legacy){
    const pool=legacy?legacyLevelCount-4:levels.length-4;
    const base=levels[4+today%pool];
    const {size}=base;
    function transform(index){
      let x=index%size, y=Math.floor(index/size);
      if(Math.floor(today/8)%2)x=size-1-x;
      for(let i=0;i<Math.floor(today/16)%4;i++)[x,y]=[size-1-y,x];
      return y*size+x;
    }
    return {name:'Узор дня',size,paths:base.paths.map(path=>path.map(transform)),locks:(base.locks||[]).map(transform)};
  }
  function puzzle(id,today,legacy=false){
    const level=id===dailyId?dailyLevel(today,legacy):levels[id];
    const {size,paths,locks=[]}=level;
    const tiles=Array.from({length:size*size},()=>({tracks:[],locked:false,shift:0}));
    const starts=paths.map(path=>path[0]);
    paths.forEach((path,color)=>path.forEach((index,i)=>{
      const end=i===0||i===path.length-1;
      const mask=step(index,path[i-1],size)|step(index,path[i+1],size);
      tiles[index].tracks.push({color,mask});
      tiles[index].locked=end||locks.includes(index);
      if(end)tiles[index].end=i===0?'Катушка':'Подарок';
    }));
    function needed(tile){
      for(let turns=0;turns<4;turns++){
        if(tile.tracks.every(track=>rotateMask(track.mask,(tile.shift+turns)%4)===track.mask))return turns;
      }
      return 0;
    }
    let random=id===dailyId?(today^48371)>>>0:(id+1)*9471;
    let ideal=0;
    tiles.forEach((tile,index)=>{
      if(tile.locked||!tile.tracks.length)return;
      random=(Math.imul(random,1664525)+1013904223)>>>0;
      tile.shift=id===0?(index===5?1:0):(random>>>27)%4;
      ideal+=needed(tile);
    });
    if(!ideal){
      const tile=tiles.find(item=>item.tracks.length&&!item.locked);
      tile.shift=1;
      ideal=needed(tile);
    }
    const target=id===0?1:ideal+(id<5?2:3);
    return {id,today,name:level.name,size,tiles,starts,target};
  }
  function playfield(board,turns){
    const tiles=board.tiles.map(tile=>({...tile,tracks:tile.tracks.map(track=>({...track}))}));
    for(const index of turns){
      if(tiles[index]?.tracks.length&&!tiles[index].locked)tiles[index].shift=(tiles[index].shift+1)%4;
    }
    for(const tile of tiles)for(const track of tile.tracks)track.mask=rotateMask(track.mask,tile.shift);
    return tiles;
  }
  function connected(board,tiles){
    return board.starts.map((first,color)=>{
      const lit=new Set([first]);
      const queue=[first];
      for(let i=0;i<queue.length;i++){
        const index=queue[i], x=index%board.size,y=Math.floor(index/board.size);
        const mask=tiles[index].tracks.find(track=>track.color===color).mask;
        for(const dir of directions){
          if(!(mask&dir.mask))continue;
          const nextX=x+dir.dx,nextY=y+dir.dy;
          if(nextX<0||nextY<0||nextX>=board.size||nextY>=board.size)continue;
          const next=nextY*board.size+nextX;
          if(lit.has(next)||!tiles[next].tracks.some(track=>track.color===color&&(track.mask&dir.reverse)))continue;
          lit.add(next);
          queue.push(next);
        }
      }
      return lit;
    });
  }
  function solved(tiles,lit){
    return tiles.every((tile,index)=>tile.tracks.every(track=>lit[track.color].has(index)));
  }
  function renderTile(tile,index,lit,highlight){
    const id=' id="moon-tile-'+index+'"';
    if(!tile.tracks.length)return '<span class="moon-tile is-empty" aria-hidden="true">·</span>';
    const label='Клетка '+(index+1)+' · '+(tile.end?tile.end+' · ':'')+
      tile.tracks.map(track=>colors[track.color].name+' лента · '+directions.filter(dir=>track.mask&dir.mask).map(dir=>dir.name).join(', ')).join(' / ')+
      (tile.locked?' · закреплено':'');
    const pieces=tile.tracks.map(track=>{
      const kind=tile.end?'end':track.mask===5||track.mask===10?'straight':'curve';
      const base={end:2,straight:10,curve:6}[kind];
      const turns=[0,1,2,3].find(turn=>rotateMask(base,turn)===track.mask);
      const horizontal=track.mask===10;
      return '<span aria-hidden="true" class="moon-track ribbon-'+track.color+(lit[track.color].has(index)?' is-lit':'')+
        (horizontal?' is-horizontal':'')+(highlight>=0&&highlight!==track.color?' is-muted':'')+'"><img src="'+ribbonArt+track.color+'-'+kind+
        '.webp" alt="" width="81" height="81" class="moon-ribbon-piece" style="--ribbon-turn:'+turns*90+
        'deg"><i class="moon-joint">'+colors[track.color].mark+'</i></span>';
    }).join('');
    const decoration=(name,className)=>'<img class="'+className+'" src="'+ribbonArt+name+'.webp" alt="" width="48" height="48">';
    const end=tile.end?decoration(tile.end==='Катушка'?'spool':'gift','moon-end'):'';
    const pin=tile.locked&&!tile.end?decoration('pin','moon-pin'):'';
    const tileButton=button(pieces+end+pin,'rotate',index,id+' class="moon-tile'+(tile.end?' is-end':'')+
      (tile.tracks.length>1?' is-cross':'')+'" aria-label="'+label+'"',tile.locked);
    if(!tile.end)return tileButton;
    const color=tile.tracks[0].color;
    return '<div class="moon-end-cell">'+tileButton+
      button(colors[color].mark,'trace',color,' class="moon-track-toggle" aria-label="Подсветить ленту · '+colors[color].name+
        '" aria-pressed="'+(highlight===color)+'"')+'</div>';
  }

  function attach(state,api){
    const unlocked=()=>api.lineOwned()>0;
    const count=()=>state.best.filter(Boolean).length;
    const available=id=>id===dailyId?count()>=4:id>=0&&id<levels.length&&(id===0||state.best[id-1]>0);
    let chosen=state.last??Math.min(count(),levels.length-1);
    if(!available(chosen))chosen=0;
    const tabs=['Уровни','Банты','Правила'];
    const targets=[];
    let side=0, finished=null, shownDay=-1,highlight=-1, menuOpen=false;
    const bowOffer=document.getElementById('moon-bow-offer');
    let offeredBow=null;
    function equipBow(id){
      if(id===state.equippedBow||(id!==null&&!bowUnlocked(state.best,id)))return;
      state.equippedBow=id;
      api.toast?.(id===null?'Бант снят':'Активирован бант «'+levels[id].name+'»');
      api.changed();
    }
    function showBowOffer(id, fresh=false){
      if(bowOffer.open||id===state.equippedBow||!bowUnlocked(state.best,id))return;
      const current=state.equippedBow;
      offeredBow=id;
      bowOffer.querySelector('img').src=bowArt(id);
      bowOffer.querySelector('#moon-bow-title').textContent=(fresh?'Открыт бант «':'Бант «')+levels[id].name+'»';
      bowOffer.querySelector('#moon-bow-effect').textContent=bowEffect(id);
      bowOffer.querySelector('#moon-bow-current').textContent=current===null
        ?'Активируй бант, чтобы получить его бонус. Одновременно действует один бант.'
        :'Сейчас активен бант «'+levels[current].name+'» ('+bowEffect(current)+'). Хочешь заменить его?';
      bowOffer.querySelector('[value="keep"]').textContent=current===null?'Позже':'Оставить текущий';
      bowOffer.querySelector('[value="equip"]').textContent=current===null?'Активировать':'Заменить бант';
      bowOffer.returnValue='';
      bowOffer.showModal();
    }
    bowOffer.addEventListener('close',()=>{
      const id=offeredBow;
      offeredBow=null;
      if(id!==null&&bowOffer.returnValue==='equip')equipBow(id);
    });
    const boardFor=(id,today)=>puzzle(id,today,state.legacyDaily===today);
    function todayRun(id,today){
      return decodeTurns(id===dailyId?(state.dailyDraft?.day===today?state.dailyDraft.turns:''):state.drafts[id]);
    }
    function bestOf(id,today){
      return id===dailyId?(state.daily?.day===today?state.daily.best:0):state.best[id];
    }
    function pendingMarkup(){
      return state.pending?'<div class="moon-pending"><p>Лент к получению <strong>'+WorkshopNumbers.label(state.pending)+'</strong></p>'+
        button('Забрать ленты','claim',0,' class="moon-quiet"')+'</div>':'';
    }
    function deliver(){
      const credited=state.pending?api.reward(state.pending):0;
      state.pending-=credited;
      return credited;
    }
    function levelPanel(){
      const tilesMarkup=levels.map((level,id)=>{
        const best=state.best[id], allowed=available(id);
        const star=best&&best<=(targets[id]??=puzzle(id,0).target);
        const accessible='Узор '+(id+1)+' · '+(allowed?level.name:'Закрыт')+(state.drafts[id]?' · продолжить':star?' · пройден со звездой':best?' · пройден':'');
        return button('<b>'+String(id+1).padStart(2,'0')+'</b><span aria-hidden="true">'+(state.drafts[id]?'↻':star?'★':best?'✓':allowed?'✧':'▣')+'</span>',
          'level',id,' class="moon-level'+(best?' is-done':'')+'" aria-label="'+accessible+'" aria-pressed="'+(chosen===id)+'"',!allowed);
      }).join('');
      return '<div class="moon-levels" role="group" aria-label="Узоры кампании">'+tilesMarkup+'</div>';
    }
    function dailyPanel(today){
      const daily=bestOf(dailyId,today);
      return '<section class="moon-daily" aria-labelledby="moon-daily-title"><div><strong id="moon-daily-title">Узор дня</strong>'+
        '<span class="moon-daily-date">'+dateLabel(today)+'</span><small>'+
        (available(dailyId)?(daily?'Решён · '+movesText(daily):'+'+ribbonsText(dailyReward)+' за первое решение'):'Откроется после первых четырёх узоров')+
        '</small><small>'+resetLabel+'</small></div>'+button(todayRun(dailyId,today).length?'Продолжить':chosen===dailyId&&!finished?'На поле':daily?'Сыграть снова':'Играть','level',dailyId,
          ' class="moon-quiet" aria-label="Играть в узор дня" aria-pressed="'+(chosen===dailyId)+'"',!available(dailyId))+'</section>';
    }
    function collectionMarkup(){
      const collected=bowBonuses.filter((_,id)=>bowUnlocked(state.best,id)).length;
      const equipped=state.equippedBow;
      const active=equipped!==null
        ? '<div class="moon-equipped">'+bowImage(equipped)+'<div><small>Активный бант</small><strong>'+levels[equipped].name+
          '</strong><span>'+bowEffect(equipped)+'</span></div>'+
          button('Снять','unequip',0,' class="moon-quiet"')+'</div>'
        : '<p class="moon-equip-status">'+(collected?'Выбери бант, чтобы активировать его бонус.':'Первый бант откроется за узор 1.')+'</p>';
      return '<section class="moon-cabinet"><div class="moon-cabinet-head"><h3 tabindex="-1">Коллекция бантов</h3><span>'+
        collected+' / '+bowBonuses.length+'</span></div>'+active+
        '<ul class="seed-grid moon-bow-grid">'+bowBonuses.map((bonus,id)=>{
          const opened=bowUnlocked(state.best,id);
          const selected=equipped===id;
          const factor='×'+number.format(bonus.factor);
          const card=opened?button(bowImage(id)+'<span class="moon-bow-caption"><strong>'+levels[id].name+
            '</strong><small>'+factor+' · '+bonus.stats.map(stat=>bowStats[stat]).join(' и ')+'</small></span>'+
            (selected?'<span class="moon-bow-equipped">Активен</span>':''),'equip',id,
            ' class="seed-card moon-bow-card" aria-pressed="'+selected+'" aria-label="'+levels[id].name+' · '+bonus.label+' '+factor+'"'):
            '<div class="seed-card seed-locked moon-bow-card"><span class="garden-mystery" aria-hidden="true">?</span>'+
            '<span class="moon-bow-caption"><strong>Узор '+bowMilestones[id]+'</strong><small>Закрыт</small></span></div>';
          return '<li>'+card+'</li>';
        }).join('')+'</ul></section>';
    }
    function rules(){
      const icon=name=>'<img src="'+ribbonArt+name+'.webp" alt="" width="26" height="26">';
      return '<ol class="paper-rules">'+[
        [icon('0-curve')+'<b>↻</b>','Поверни ленту','Нажми на клетку, чтобы повернуть её на четверть оборота.'],
        [icon('spool')+'<b>→</b>'+icon('gift'),'Соедини концы','Проложи каждую ленту от катушки к подарку с тем же символом.'],
        [icon('pin'),'Обойди закреплённые клетки','Булавка удерживает клетку. На пересечении ленты идут одна над другой.'],
        ['<span class="paper-rule-stars">★</span>','Открой бант','За прохождение определённых уровней открываются банты. Активируй выбранный бант, чтобы получить его бонус. Одновременно действует один бант.'],
        ['<span class="paper-rule-stars">☾</span>','Выдели ленту','Нажми на маленький значок на одном из концов. Повторное нажатие покажет все ленты.']
      ].map(([art,heading,description])=>'<li><div class="paper-rule-picture" aria-hidden="true">'+art+
        '</div><div><strong>'+heading+'</strong><p>'+description+'</p></div></li>').join('')+'</ol>';
    }
    function boardMarkup(today){
      const board=boardFor(chosen,today), best=bestOf(chosen,today);
      const result=finished?.id===chosen&&(chosen!==dailyId||finished.day===today)?finished:null;
      const wonBow=result?.first?bowMilestones.indexOf(chosen+1):-1;
      const turns=result?result.turns:todayRun(chosen,today);
      const tiles=playfield(board,turns), lit=connected(board,tiles);
      const instruction=chosen===0&&!best&&!turns.length?'<p>Нажми на подсвеченную клетку, чтобы повернуть ленту.</p>':'';
      const reward=chosen===dailyId?dailyReward:levelReward(chosen);
      const progress=chosen===dailyId?dateLabel(today):
        'Узор '+(chosen+1)+' из '+levels.length;
      const boardSize=board.size+'×'+board.size;
      return '<section class="moon-play"><header class="moon-play-head"><div><small class="moon-board-index">'+progress+' · '+boardSize+
        '</small><h3 id="moon-pattern-title" tabindex="-1">'+board.name+'</h3>'+instruction+'</div>'+
        '<span class="moon-prize">'+(best?'Рекорд · '+movesText(best):'Первое решение · +'+ribbonsText(reward))+'</span></header>'+
        '<div class="moon-workbench"><div class="moon-board-slot" style="--moon-size:'+board.size+'">'+
        (result?'<div class="moon-win" role="status">'+(wonBow>=0?bowImage(wonBow):'<span class="moon-daily-sigil" aria-hidden="true">✦</span>')+
          '<div><strong>'+(turns.length<=board.target?'★ Узор собран':'Узор собран')+'</strong><p>'+movesText(turns.length)+' · '+
          (result.first?(wonBow>=0?'Новый бант · '+levels[wonBow].name:chosen===dailyId?'Узор дня решён':'Узор пройден'):'Рекорд · '+movesText(best))+'</p></div>'+
          '<div class="moon-win-actions">'+(wonBow>=0?button(wonBow===state.equippedBow?'К бантам':'Бонус банта',wonBow===state.equippedBow?'collection':'offer',wonBow,' class="moon-quiet"'):'')+
          (chosen<dailyId-1?button('Дальше','level',chosen+1,' class="moon-primary"'):
            wonBow<0?button('Коллекция','collection',0,' class="moon-primary"'):'')+'</div></div>':
          '<div class="moon-board'+(chosen===0&&!turns.length&&!best?' is-tutorial':'')+
          '" aria-label="Поле '+board.size+' на '+board.size+'">'+tiles.map((tile,index)=>renderTile(tile,index,lit,highlight)).join('')+'</div>')+
        '</div></div><div class="moon-controls"><span><strong>'+movesText(turns.length)+'</strong> <span class="moon-goal">· ★ до '+board.target+'</span></span>'+
        button('Отменить','undo',0,' class="moon-quiet"',!turns.length||Boolean(result))+
        button('Заново','reset',0,' class="moon-quiet"',!turns.length)+
        button('Меню узлов','menu',0,' class="moon-quiet moon-mobile-menu" aria-expanded="'+menuOpen+'" aria-controls="moon-sidebar"')+'</div></section>';
    }
    function markup(now){
      const today=day(now);
      shownDay=today;
      if(!unlocked()){
        const name=api.lineName();
        return '<section class="moon-game">'+hero()+'<div class="moon-locked"><h3>Мастерская закрыта</h3><p>'+
          (name?'Купи первую линию «'+name+'», чтобы собирать узоры и получать ленты для Подарочного ателье.':
            'Открой следующую производственную линию, чтобы попасть в мастерскую.')+'</p>'+
          button(name?'К линии Минни':'К производству','lines',0,' class="moon-primary"')+'</div>'+
          (hasBow(state.best)?collectionMarkup():'')+'</section>';
      }
      const bows=bowBonuses.filter((_,id)=>bowUnlocked(state.best,id)).length;
      return '<section class="moon-game arcade-game'+(menuOpen?' is-menu-open':'')+'">'+hero()+'<div class="garden-bonuses arcade-bonuses">'+
        '<span>Узоры <b>'+count()+' / '+levels.length+'</b></span><span>Банты <b>'+bows+' / '+bowBonuses.length+'</b></span></div>'+
        '<div class="arcade-layout">'+boardMarkup(today)+'<aside id="moon-sidebar" class="arcade-sidebar" aria-label="Меню Лунных узлов">'+
        '<div class="moon-menu-back">'+button('К полю','menu',1,' class="moon-quiet"')+'</div><nav class="puzzle-tabs" aria-label="Раздел лунной мастерской">'+tabs.map((label,id)=>
          button(label,'tab',id,' aria-pressed="'+(id===side)+'"')).join('')+'</nav>'+
        (side===0?dailyPanel(today):'')+
        '<div class="arcade-side-panel" id="moon-side-panel" data-panel="'+side+'">'+[levelPanel,collectionMarkup,rules][side]()+
        '</div>'+pendingMarkup()+'</aside></div></section>';
    }
    function hero(){
      return '<header class="moon-hero"><img src="art/minigames/moon-minnie.webp" width="1200" height="400" alt="Минни соединяет ленты на поле из поворотных плиток">'+
        '<div><h2>Лунные узлы Минни</h2><p>Соедини ленты и собери банты для подарков Неверлендам.</p></div></header>';
    }
    function persist(turns,today){
      const encoded=encodeTurns(turns);
      if(chosen===dailyId){
        if(!(state.dailyDraft?.day>today))state.dailyDraft=encoded?{day:today,turns:encoded}:null;
      }else if(encoded)state.drafts[chosen]=encoded;
      else delete state.drafts[chosen];
    }
    function move(index,today){
      if(finished)return;
      const board=boardFor(chosen,today);
      if(!board.tiles[index]?.tracks.length||board.tiles[index].locked)return;
      const previousTurns=todayRun(chosen,today);
      if(previousTurns.length>=moveLimit){
        api.tell('Лимит ходов. Отмени лишние повороты или начни узор заново.');
        return;
      }
      const turns=[...previousTurns,index];
      const tiles=playfield(board,turns);
      if(!solved(tiles,connected(board,tiles))){
        persist(turns,today);
        api.changed();
        return;
      }
      const previous=bestOf(chosen,today);
      const record=previous?Math.min(previous,turns.length):turns.length;
      const first=chosen===dailyId?(!state.daily||state.daily.day<today):!previous;
      if(chosen===dailyId){
        if(!state.daily||state.daily.day<=today)state.daily={day:today,best:record};
      }else state.best[chosen]=record;
      if(first)state.pending+=chosen===dailyId?dailyReward:levelReward(chosen);
      const credited=first?deliver():0;
      finished={id:chosen,day:today,turns,first};
      persist([],today);
      api.changed(credited?'Узор собран · на склад добавлено '+ribbonsText(credited):'Узор собран');
      if(first&&chosen!==dailyId){
        const newBow=bowMilestones.indexOf(chosen+1);
        if(newBow>=0)showBowOffer(newBow,true);
      }
    }
    function act(action,id,now){
      const today=day(now);
      if(action==='lines'){api.openLine();return;}
      if(action==='equip'){
        if(state.equippedBow===null)equipBow(id);
        else showBowOffer(id);
        return;
      }
      if(action==='unequip'){equipBow(null);return;}
      if(action==='offer'){showBowOffer(id,true);return;}
      if(!unlocked())return;
      if(action==='menu'){menuOpen=!menuOpen;api.refresh();return;}
      if(action==='tab'&&tabs[id]){
        side=id;
        api.refresh();
        return;
      }
      if(action==='collection'&&bowBonuses[id]){
        menuOpen=true;
        side=1;
        api.refresh();
        return;
      }
      if(action==='level'&&available(id)){
        menuOpen=false;
        chosen=id;
        side=0;
        finished=null;
        api.tell('');
        highlight=-1;
        state.last=id;
        api.changed();
        return;
      }
      if(action==='claim'){
        const credited=deliver();
        api.changed(credited?'На склад добавлено '+ribbonsText(credited):'На складе пока нет места для лент');
        return;
      }
      if(chosen===dailyId&&shownDay!==today){
        finished=null;
        api.refresh();
        return;
      }
      if(action==='trace'&&colors[id]){
        highlight=highlight===id?-1:id;
        api.refresh();
      }else if(action==='rotate')move(id,today);
      else if(action==='undo'&&!finished){
        persist(todayRun(chosen,today).slice(0,-1),today);
        api.changed();
      }else if(action==='reset'){
        finished=null;
        persist([],today);
        api.tell('');
        api.changed();
      }
    }
    function live(now){
      if(shownDay!==day(now)){
        if(chosen===dailyId)finished=null;
        api.refresh();
      }
    }
    return {markup,act,live};
  }
  return {line,restore,attach,bowBoost,dailyId,dailyReward};
})();
