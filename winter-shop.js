'use strict';

const WinterShop = (() => {
  const upgrades = {
    frost:{name:'Сбей иней', art:'frost', scene:'events/frost-street', label:'Снежинок за раунд',
      description:'Сбивай меньше снежинок, чтобы быстрее вернуть выпуск. На последнем уровне иней больше не появляется.',
      values:[10,15,20,25,30,35,40,55,70,86,100],
      prices:[6e3,18e3,54e3,160e3,480e3,1.4e6,4.2e6,20e6,140e6,1.2e9,12e9]},
    rain:{name:'Подаркопад', art:'gift', scene:'packing-market', label:'Ожидание между подаркопадами',
      description:'Подарки будут падать чаще.',
      values:[15,25,40], prices:[12e3,55e3,240e3]},
    ribbons:{name:'Россыпь лент', art:'ribbon', scene:'events/ribbon-cabinet', label:'Лент за одну катушку',
      description:'Получай больше лент для ателье за каждую вытянутую катушку.',
      values:[1,2,3], prices:[8e3,32e3,140e3]},
    golden:{name:'Золотая посылка', art:'golden-parcel', scene:'events/winter-workbench', label:'Выпуск мастерской в одной посылке',
      description:'Пойманная посылка сразу даёт больше подарков.',
      values:[15,30,45], prices:[18e3,75e3,320e3]},
    aurora:{name:'Северное сияние', art:'aurora-seal', scene:'postcards/aurora-port', label:'Ожидание северного сияния',
      description:'Сияние приходит раньше, если есть открытка без северной печати.',
      values:[15,25,40], prices:[25e3,100e3,400e3]}
  };
  const albumTitles=Object.fromEntries(WorkshopTrackAlbums.map(({id,title,artist})=>[id,artist?artist+' · '+title:title]));
  const trackSkins=Object.fromEntries(WorkshopTrackAlbums.flatMap(({id:album,tracks})=>
    tracks.map(({id,...track})=>['track-'+album+'-'+id,{
      ...track,album,art:'art/gift-skins/tracks/'+album+'/'+id+'.webp'
    }])
  ));
  const skins = {
    classic:{name:'Зимняя классика', art:'art/packing-present.webp', weight:800},
    miyeon:{name:'Миён · Жемчужный пион', art:'art/gift-skins/miyeon.webp', weight:400},
    minnie:{name:'Минни · Серебряная луна', art:'art/gift-skins/minnie.webp', weight:400},
    shuhua:{name:'Шухуа · Зимнее письмо', art:'art/gift-skins/shuhua.webp', weight:400},
    yuqi:{name:'Юци · Плюшевое тепло', art:'art/gift-skins/yuqi.webp', weight:400},
    soyeon:{name:'Соён · Полуночный ритм', art:'art/gift-skins/soyeon.webp', weight:350},
    idle:{name:'i-dle · Пять звёзд', art:'art/gift-skins/idle.webp', weight:150},
    soojin:{name:'Суджин · Бархатная роза', art:'art/gift-skins/soojin.webp', weight:300},
    snow:{name:'Серебряный снег', art:'art/gift-skins/snow.webp', weight:650},
    moon:{name:'Лунное золото', art:'art/gift-skins/moon.webp', weight:550},
    fir:{name:'Еловый бархат', art:'art/gift-skins/fir.webp', weight:500},
    rose:{name:'Розовый фарфор', art:'art/gift-skins/rose.webp', weight:450},
    aurora:{name:'Полярное сияние', art:'art/gift-skins/aurora.webp', weight:260},
    tangerine:{name:'Мандариновая ярмарка', art:'art/gift-skins/tangerine.webp', weight:650},
    gingerbread:{name:'Пряничный домик', art:'art/gift-skins/gingerbread.webp', weight:500},
    crystal:{name:'Хрустальный иней', art:'art/gift-skins/crystal.webp', weight:380},
    candy:{name:'Мятная карамель', art:'art/gift-skins/candy.webp', weight:500},
    fireworks:{name:'Полуночный фейерверк', art:'art/gift-skins/fireworks.webp', weight:260},
    cocoa:{name:'Какао с зефиром', art:'art/gift-skins/cocoa.webp', weight:500},
    library:{name:'Книжное Рождество', art:'art/gift-skins/library.webp', weight:425},
    cranberry:{name:'Клюквенный лёд', art:'art/gift-skins/cranberry.webp', weight:375},
    snowglobe:{name:'Снежный шар', art:'art/gift-skins/snowglobe.webp', weight:300},
    owl:{name:'Полярная сова', art:'art/gift-skins/owl.webp', weight:250},
    lanterns:{name:'Фонари на мосту', art:'art/gift-skins/lanterns.webp', weight:125},
    ruby:{name:'Рубиновая шкатулка', art:'art/gift-skins/ruby.webp', weight:750},
    stainedGlass:{name:'Ёлочный витраж', art:'art/gift-skins/stained-glass.webp', weight:248},
    winterHeart:{name:'Сердце зимы', art:'art/gift-skins/winter-heart.webp', weight:2},
    ...trackSkins
  };
  const themes = {
    classic:'Рождественская классика',
    lunar:'Лунная ночь',
    evergreen:'Еловый лес',
    blush:'Розовый рассвет',
    polar:'Полярная станция',
    dark:'Тёмная тема'
  };
  const sections={
    album:{title:'Альбом',threshold:300,art:'art/album/backdrops/flower-mail.webp',
      summary:'Собирай фабричные серии, чтобы открыть фоны и усилить станки.',
      intro:'На карточке серии написано, какие станки нужны и сколько каждого вида. Купи их в «Производстве → Линии», вернись в альбом и нажми «Собрать». Серия откроет фон для упаковки и навсегда повысит выпуск указанных станков.'},
    roulette:{title:'Скины',threshold:5_000_000,art:'art/shop/gift-pile.webp',
      summary:'Скины меняют только внешний вид большой коробки. Они не добавляют подарков за клик или за секунду.',
      intro:'Выбери бустер и посмотри, какие скины в нём выпадают. Нажми «Крутить», чтобы получить один за подарки. Повторы приносят жетоны для «Обмена». Чтобы применить полученный скин, открой «Мои скины» и нажми «Выбрать».'},
    toys:{title:'Игрушки',threshold:8_000_000,art:'art/shelf-toys/collection.webp',
      summary:'Игрушки живут на полке под большой коробкой и украшают мастерскую.',
      intro:'Выбери игрушку и проверь условие на карточке. Если указаны две линии, достаточно купить нужное количество станков одной из них. После первой покупки под большой коробкой появится полка. Игрушки не влияют на выпуск подарков.'}
  };
  const packs={
    classic:{name:'Зимняя классика',price:5_000_000,tokens:1,
      prizes:['classic','tangerine','rose','crystal','fireworks']},
    cozy:{name:'Уютная ярмарка',price:20_000_000,tokens:3,
      prizes:['gingerbread','cocoa','library','candy','fir','snow']},
    moonlight:{name:'Полярная ночь',price:60_000_000,tokens:8,
      prizes:['moon','aurora','cranberry','snowglobe','owl','lanterns']},
    members:{name:'i-dle и Суджин',price:150_000_000,tokens:20,
      prizes:['miyeon','minnie','soyeon','yuqi','shuhua','soojin','idle']},
    rare:{name:'Зимние редкости',price:500_000_000,tokens:60,
      prizes:['ruby','stainedGlass','winterHeart']}
  };
  for(const [id,skin] of Object.entries(trackSkins))packs[skin.pack].prizes.push(id);
  const prizePacks=Object.fromEntries(Object.values(packs).flatMap(pack=>pack.prizes.map(id=>[id,pack])));
  const skinViews={packs:'Бустеры',albums:'По альбомам',owned:'Мои скины',exchange:'Обмен'};
  const integer=new Intl.NumberFormat('ru-RU');
  const odds=new Intl.NumberFormat('ru-RU',{style:'percent',maximumFractionDigits:2});
  const reelSideCount=4;
  const totalWeight=pack=>pack.prizes.reduce((total,id)=>total+skins[id].weight,0);
  const validTokens=value=>Number.isSafeInteger(value)&&value>=0;

  function restore(saved){
    const levels=Object.fromEntries(Object.entries(upgrades).map(([id,{prices}])=>{
      const level=saved?.levels?.[id];
      return [id,Number.isInteger(level)&&level>0?Math.min(level,prices.length):0];
    }));
    const owned=['classic',...Object.keys(skins).filter(id=>id!=='classic'&&Array.isArray(saved?.owned)&&saved.owned.includes(id))];
    const lastPrize=owned.includes(saved?.lastPrize)?saved.lastPrize:null;
    const lastPrizeRepeated=Boolean(lastPrize&&saved?.lastPrizeRepeated===true);
    const access={};
    for(const id of Object.keys(sections)){
      const entry=saved?.access?.[id];
      if(entry?.unlocked===true){
        access[id]={unlocked:true,announced:entry.announced===true,introduced:entry.introduced===true};
      }
    }
    return {levels,owned,equipped:owned.includes(saved?.equipped)?saved.equipped:'classic',
      theme:Object.hasOwn(themes,saved?.theme)?saved.theme:'classic',
      tokens:validTokens(saved?.tokens)?saved.tokens:0,lastPrize,lastPrizeRepeated,
      lastPrizeTokens:lastPrizeRepeated&&validTokens(saved?.lastPrizeTokens)?
        Math.min(prizePacks[lastPrize].tokens,saved.lastPrizeTokens):0,
      toys:WorkshopToys.restore(saved?.toys),access};
  }
  function unlockSections(state,balance,hasSeries=false){
    const used={album:hasSeries,roulette:state.owned.length>1||state.lastPrize!==null||state.tokens>0,
      toys:state.toys.owned.length>0};
    let changed=false;
    for(const [id,section] of Object.entries(sections)){
      if(state.access[id]||(!used[id]&&balance<section.threshold))continue;
      state.access[id]={unlocked:true,announced:used[id],introduced:false};
      changed=true;
    }
    return changed;
  }
  function effects(state){
    const value=id=>upgrades[id].values[state.levels[id]-1]??0;
    return {frost:value('frost'),rain:value('rain'),ribbons:value('ribbons'),golden:value('golden'),aurora:value('aurora')};
  }
  function effectText(id,value){
    switch(id){
      case 'frost': return value===100?'Иней отключён':String(PackingEvents.frostCount(value));
      case 'ribbons': return String(PackingEvents.ribbonsPerCatch({ribbons:value}));
      case 'golden': return PackingEvents.goldenPayout({golden:value})+' с';
      default: return value?'−'+value+'%':'Обычное';
    }
  }
  function drawPrize(pack,random=Math.random){
    let ticket=Math.floor(random()*totalWeight(pack));
    for(const id of pack.prizes){
      ticket-=skins[id].weight;
      if(ticket<0)return id;
    }
    return pack.prizes.at(-1);
  }
  function spin(state,packId,spend,random=Math.random){
    if(!Object.hasOwn(packs,packId))return null;
    const pack=packs[packId];
    if(!spend(pack.price))return null;
    const id=drawPrize(pack,random);
    const repeated=state.owned.includes(id);
    const tokens=repeated?Math.min(pack.tokens,Number.MAX_SAFE_INTEGER-state.tokens):0;
    if(!repeated)state.owned.push(id);
    state.tokens+=tokens;
    state.lastPrize=id;
    state.lastPrizeRepeated=repeated;
    state.lastPrizeTokens=tokens;
    return {id,repeated,tokens};
  }
  function exchangeCost(id){
    return prizePacks[id].tokens*(id==='winterHeart'?20:id==='stainedGlass'?12:8);
  }
  function exchange(state,id){
    if(!Object.hasOwn(prizePacks,id)||state.owned.includes(id))return false;
    const cost=exchangeCost(id);
    if(state.tokens<cost)return false;
    state.tokens-=cost;
    state.owned.push(id);
    return true;
  }

  function attachThemes(state,changed){
    const grid=document.getElementById('account-theme-grid');
    const notice=document.getElementById('account-theme-notice');
    grid.innerHTML=Object.entries(themes).map(([id,name])=>
      '<button class="account-theme-choice" type="button" data-select-theme="'+id+'" aria-pressed="'+(state.theme===id)+'">'+
      '<span class="winter-theme-sample" data-theme-palette="'+id+'" aria-hidden="true">'+
      '<span class="winter-theme-layout"><i></i><i></i><i></i></span></span>'+
      '<strong>'+name+'</strong></button>').join('');
    grid.addEventListener('click',event=>{
      const button=event.target.closest('[data-select-theme]');
      const id=button?.dataset.selectTheme;
      if(!Object.hasOwn(themes,id)||state.theme===id)return;
      state.theme=id;
      for(const choice of grid.querySelectorAll('[data-select-theme]')){
        choice.setAttribute('aria-pressed',String(choice===button));
      }
      notice.textContent='Выбрана тема «'+themes[id]+'».';
      changed();
    });
  }

  function attach(state,api){
    const dialog=document.getElementById('winter-shop');
    const tabs=document.getElementById('winter-shop-tabs');
    const tabButtons=[...tabs.querySelectorAll('[data-shop-view]')];
    const content=document.getElementById('winter-shop-content');
    const toys=document.getElementById('shop-toys');
    const album=document.getElementById('shop-album');
    const notice=document.getElementById('winter-shop-notice');
    const locked=document.getElementById('shop-locked');
    const intro=document.getElementById('shop-intro');
    const unlockNotice=document.getElementById('shop-unlock-notice');
    const unlockLink=document.getElementById('shop-unlock-link');
    const exchangedHere=new Set();
    let view='roulette', activeView='', pendingUnlock, skinView='packs', packId='classic', albumFilter='', shown='', spinning=false, reelMotion;
    const selectable=id=>id==='album'||Boolean(state.access[id]);

    function reelCards(ids){
      return ids.map(id=>'<div class="roulette-slot"><img src="'+skins[id].art+'" alt="" width="512" height="512"></div>').join('');
    }

    function reelWindow(pack,id){
      const {prizes}=pack;
      const position=prizes.indexOf(id);
      return Array.from({length:reelSideCount*2+1},(_,i)=>
        prizes[(position+i-reelSideCount+prizes.length*reelSideCount)%prizes.length]);
    }

    function chooseSkinButton(id,titleId){
      return '<button class="buy" type="button" data-select-skin="'+id+'" aria-describedby="'+titleId+'">Выбрать</button>';
    }

    function skinCard(id){
      const skin=skins[id], owned=state.owned.includes(id), titleId='winter-skin-'+id;
      const price=skinView==='exchange'?exchangeCost(id):0;
      const chance=odds.format(skin.weight/totalWeight(prizePacks[id]));
      return '<article class="winter-shop-card roulette-prize'+(id==='winterHeart'||id==='stainedGlass'||skin.pack==='rare'?' is-rare':'')+'" aria-labelledby="'+titleId+'">'+
        (owned?'<span class="roulette-owned-mark" role="img" aria-label="Есть в коллекции">✓</span>':'')+
        '<img src="'+skin.art+'" alt="" width="512" height="512" loading="lazy">'+
        '<h4 id="'+titleId+'">'+skin.name+'</h4>'+
        (skin.album?'<p class="roulette-skin-album">'+albumTitles[skin.album]+'</p>':'')+
        '<p class="roulette-odds">Шанс '+chance+'</p>'+
        (state.equipped===id?'<p class="winter-shop-owned" tabindex="-1">Выбран</p>':
          owned?chooseSkinButton(id,titleId):price?
            '<button class="buy" type="button" data-exchange-skin="'+id+'" aria-describedby="'+titleId+'"'+
            (state.tokens<price?' disabled':'')+'>Обменять · '+integer.format(price)+' жет.</button>':
            skinView==='albums'?'<button type="button" class="buy" data-track-pack="'+skin.pack+'" aria-describedby="'+titleId+'">'+
              packs[skin.pack].name+' ↗</button>':'')+'</article>';
    }

    function packChooser(){
      return '<nav class="roulette-packs" aria-label="Бустеры со скинами">'+Object.entries(packs).map(([id,pack])=>
        '<button type="button" class="roulette-pack" data-skin-pack="'+id+'" aria-pressed="'+(id===packId)+'">'+
        '<span class="roulette-pack-art" aria-hidden="true">'+[pack.prizes[0],pack.prizes.at(-1)].map(prize=>
          '<img src="'+skins[prize].art+'" alt="" width="512" height="512">').join('')+'</span>'+
        '<strong>'+pack.name+'</strong><span>'+api.amount(pack.price)+'</span></button>').join('')+'</nav>';
    }

    function packContent(){
      const pack=packs[packId];
      const winner=pack.prizes.includes(state.lastPrize)?state.lastPrize:null;
      const result=winner?'<div class="roulette-outcome"><img src="'+skins[winner].art+'" alt="" width="62" height="62">'+
        '<div class="roulette-outcome-copy"><div class="roulette-outcome-meta">'+
        '<span>'+(state.lastPrizeRepeated?'Повтор':'Выпал скин')+'</span>'+
        (state.lastPrizeTokens?'<b>+'+integer.format(state.lastPrizeTokens)+' жет.</b>':'')+'</div>'+
        '<p class="roulette-result" id="roulette-result">'+skins[winner].name+'</p>'+
        (skins[winner].album?'<p class="roulette-outcome-album">'+albumTitles[skins[winner].album]+'</p>':'')+'</div>'+
        (winner===state.equipped?'<span class="roulette-outcome-current">Выбран</span>':chooseSkinButton(winner,'roulette-result'))+'</div>':'';
      return packChooser()+'<div class="roulette-machine"><div class="roulette-reel" aria-hidden="true"><div class="roulette-track" style="--reel-start:'+reelSideCount+'">'+
        reelCards(reelWindow(pack,winner??pack.prizes[0]))+'</div></div>'+
        '<div class="roulette-controls"><div class="roulette-spin-action">'+
        '<button class="buy roulette-spin" type="button" data-roulette-spin data-price="'+pack.price+'">'+
        '<img src="'+skins.classic.art+'" alt="" width="28" height="28"><span>Крутить</span>'+
        '<strong>'+api.amount(pack.price)+'</strong></button>'+
        '<p>За повтор <b>+'+integer.format(pack.tokens)+' жет.</b></p></div>'+result+'</div></div>'+
        '<div class="roulette-collection"><h3>Что может выпасть</h3><span>'+
        pack.prizes.filter(id=>state.owned.includes(id)).length+' / '+pack.prizes.length+'</span></div>'+
        '<div class="roulette-prizes">'+pack.prizes.map(skinCard).join('')+'</div>';
    }

    function albumOptions(albumIds){
      const groups=new Map();
      for(const {id,title,artist='i-dle'} of WorkshopTrackAlbums){
        if(!albumIds.has(id))continue;
        if(!groups.has(artist))groups.set(artist,[]);
        groups.get(artist).push('<option value="'+id+'"'+(id===albumFilter?' selected':'')+'>'+title+'</option>');
      }
      return [...groups].map(([artist,options])=>'<optgroup label="'+artist+'">'+options.join('')+'</optgroup>').join('');
    }

    function rouletteContent(){
      const menu='<p class="shop-skin-note">'+sections.roulette.summary+'</p>'+
        '<header class="roulette-toolbar"><nav aria-label="Разделы скинов">'+Object.entries(skinViews).map(([id,name])=>
        '<button class="winter-button" type="button" data-skin-view="'+id+'" aria-pressed="'+(id===skinView)+'">'+name+'</button>'
      ).join('')+'</nav><strong>Жетоны · '+integer.format(state.tokens)+'</strong></header>';
      if(skinView==='packs')return '<section class="shop-roulette">'+menu+packContent()+'</section>';
      const byAlbum=skinView==='albums';
      const ids=byAlbum?Object.keys(trackSkins):skinView==='owned'?state.owned:
        Object.keys(prizePacks).filter(id=>!state.owned.includes(id)||exchangedHere.has(id));
      const albumsWithCards=new Set(ids.map(id=>skins[id].album).filter(Boolean));
      const filter=albumsWithCards.size?'<label class="roulette-album-filter">Релиз <select id="roulette-album-filter">'+
        (byAlbum?'':'<option value="">Все скины</option>')+albumOptions(albumsWithCards)+'</select></label>':'';
      const filteredIds=albumFilter?ids.filter(id=>skins[id].album===albumFilter):ids;
      const description=skinView==='owned'?'<p class="roulette-caption">В коллекции '+state.owned.length+' из '+Object.keys(skins).length+'</p>':
        byAlbum?'':'<p class="roulette-caption">Получай жетоны за повторы и обменивай их на скин по своему выбору.</p>';
      const cards=filteredIds.length?'<div class="roulette-prizes">'+filteredIds.map(id=>skinCard(id)).join('')+'</div>':
        '<p class="roulette-caption">Все скины уже собраны.</p>';
      return '<section class="shop-roulette">'+menu+filter+description+cards+'</section>';
    }

    function updateUnlockNotice(){
      const next=Object.keys(sections).find(id=>state.access[id]&&!state.access[id].announced);
      if(next===pendingUnlock)return;
      pendingUnlock=next;
      unlockNotice.hidden=!next;
      if(!next)return;
      const section=sections[next];
      unlockNotice.dataset.section=next;
      document.getElementById('shop-unlock-image').src=section.art;
      document.getElementById('shop-unlock-title').textContent='Открыт раздел «'+section.title+'»';
      document.getElementById('shop-unlock-text').textContent='Для открытия нужно '+api.amount(section.threshold)+'.';
      document.getElementById('shop-unlock-summary').textContent=section.summary;
      unlockLink.textContent='Открыть «'+section.title+'»';
    }

    function introduce(section){
      const entry=state.access[view];
      if(entry.introduced||intro.open)return;
      document.getElementById('shop-intro-image').src=section.art;
      document.getElementById('shop-intro-title').textContent=section.title;
      document.getElementById('shop-intro-summary').textContent=section.summary;
      document.getElementById('shop-intro-text').textContent=section.intro;
      intro.showModal();
      entry.introduced=true;
      api.save();
    }

    function update(){
      updateUnlockNotice();
      if(!dialog.open)return;
      const available=Boolean(state.access[view]);
      const panelKey=view+':'+available;
      for(const button of tabButtons){
        button.disabled=!selectable(button.dataset.shopView);
      }
      if(activeView!==panelKey){
        activeView=panelKey;
        dialog.dataset.view=available?view:'locked';
        for(const button of tabButtons){
          button.setAttribute('aria-pressed',String(button.dataset.shopView===view));
        }
        content.hidden=!available||view!=='roulette';
        toys.hidden=!available||view!=='toys';
        album.hidden=!available||view!=='album';
        locked.hidden=available;
        content.scrollTop=0;
        album.scrollTop=0;
        const section=sections[view];
        if(available){
          api.viewChanged(view);
          introduce(section);
        }else{
          document.getElementById('shop-locked-image').src=section.art;
          document.getElementById('shop-locked-title').textContent=section.title;
          document.getElementById('shop-locked-goal').textContent='Накопи '+api.amount(section.threshold)+' на балансе';
          document.getElementById('shop-locked-summary').textContent=section.summary;
        }
      }
      if(content.hidden||spinning)return;
      const signature=JSON.stringify([skinView,packId,albumFilter,state.owned,state.equipped,state.tokens,
        state.lastPrize,state.lastPrizeRepeated,state.lastPrizeTokens]);
      if(shown!==signature){
        shown=signature;
        content.innerHTML=rouletteContent();
      }
      const currentBalance=api.balance();
      content.querySelectorAll('[data-price]').forEach(button=>button.disabled=currentBalance<BigInt(button.dataset.price));
    }

    async function playRoulette(){
      if(spinning||!state.access.roulette)return;
      const pack=packs[packId];
      const previous=pack.prizes.includes(state.lastPrize)?state.lastPrize:pack.prizes[0];
      const result=spin(state,packId,api.spend);
      if(!result)return;
      const {id,repeated,tokens}=result;
      spinning=true;
      for(const control of content.querySelectorAll('button'))control.disabled=true;
      content.querySelector('.roulette-spin span').textContent='Крутим…';
      notice.textContent='';
      api.changed();
      const track=content.querySelector('.roulette-track');
      if(track&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const passing=Array.from({length:18},()=>drawPrize(pack));
        const start=reelWindow(pack,previous);
        const finish=reelWindow(pack,id);
        track.innerHTML=reelCards([...start,...passing,...finish]);
        const target=start.length+passing.length+reelSideCount;
        const position=index=>'translateX(calc(-'+index+' * var(--roulette-slot)))';
        reelMotion=track.animate([{transform:position(reelSideCount)},{transform:position(target)}],
          {duration:4200,easing:'cubic-bezier(.12,.48,.23,1)',fill:'forwards'});
        await reelMotion.finished.catch(()=>{});
        reelMotion=null;
      }
      spinning=false;
      shown='';
      notice.textContent=(repeated?'Выпал повтор «':'Выпал скин «')+skins[id].name+'».'+
        (tokens?' Жетоны +'+integer.format(tokens)+'.':'');
      update();
      if(dialog.open&&view==='roulette'){
        const next=content.querySelector('.roulette-outcome button')??content.querySelector('[data-roulette-spin]:not(:disabled)');
        next?.focus({preventScroll:true});
      }
    }

    function selectView(next){
      if(!selectable(next))next=Object.keys(sections).find(id=>state.access[id])??'album';
      if(next!==view)reelMotion?.cancel();
      view=next;
      activeView='';
      update();
    }
    function open(next=view){
      notice.textContent='';
      if(!dialog.open)dialog.showModal();
      selectView(next);
    }
    const shopButton=document.getElementById('winter-shop-open');
    shopButton.addEventListener('click',()=>open());
    function acknowledgeUnlock(openSection){
      const id=pendingUnlock;
      if(!id)return;
      state.access[id].announced=true;
      api.save();
      updateUnlockNotice();
      if(openSection)open(id);
      else (pendingUnlock?unlockLink:shopButton).focus({preventScroll:true});
    }
    unlockLink.addEventListener('click',()=>acknowledgeUnlock(true));
    document.getElementById('shop-unlock-dismiss').addEventListener('click',()=>acknowledgeUnlock(false));
    dialog.addEventListener('close',()=>{
      if(intro.open)intro.close();
      reelMotion?.cancel();
    });
    tabs.addEventListener('click',event=>{
      const button=event.target.closest('[data-shop-view]');
      if(!button||button.disabled||button.dataset.shopView===view)return;
      selectView(button.dataset.shopView);
    });
    content.addEventListener('change',event=>{
      if(event.target.id!=='roulette-album-filter')return;
      albumFilter=event.target.value;
      update();
      content.querySelector('#roulette-album-filter')?.focus({preventScroll:true});
    });
    content.addEventListener('click',event=>{
      if(content.hidden||!state.access.roulette)return;
      const button=event.target.closest('button:not(:disabled)');
      if(!button)return;
      if(button.hasAttribute('data-roulette-spin')){
        void playRoulette();
        return;
      }
      const {selectSkin,skinView:nextView,skinPack,trackPack,exchangeSkin}=button.dataset;
      if(nextView||skinPack||trackPack){
        if(nextView){
          if(nextView!==skinView)exchangedHere.clear();
          skinView=nextView;
          albumFilter=nextView==='albums'?WorkshopTrackAlbums[0].id:'';
        }
        if(trackPack)skinView='packs';
        if(skinPack||trackPack)packId=skinPack??trackPack;
        update();
        content.scrollTop=0;
        content.querySelector(nextView?'[data-skin-view="'+nextView+'"]':'[data-skin-pack="'+packId+'"]')?.focus({preventScroll:true});
        return;
      }
      if(exchangeSkin){
        if(!exchange(state,exchangeSkin))return;
        const scrollTop=content.scrollTop;
        exchangedHere.add(exchangeSkin);
        notice.textContent='Скин «'+skins[exchangeSkin].name+'» добавлен в коллекцию.';
        api.changed();
        content.scrollTop=scrollTop;
        content.querySelector('[data-select-skin="'+exchangeSkin+'"]')?.focus({preventScroll:true});
        return;
      }
      const inOutcome=Boolean(button.closest('.roulette-outcome'));
      if(Object.hasOwn(skins,selectSkin)){
        if(!state.owned.includes(selectSkin))return;
        state.equipped=selectSkin;
        notice.textContent='Выбран скин «'+skins[selectSkin].name+'».';
      }else return;
      api.changed();
      if(inOutcome){
        content.querySelector('[data-roulette-spin]:not(:disabled)')?.focus({preventScroll:true});
        return;
      }
      const card=document.getElementById('winter-skin-'+selectSkin)?.closest('article');
      (card?.querySelector('button:not(:disabled), .winter-shop-owned')||tabs.querySelector('[aria-pressed="true"]')).focus({preventScroll:true});
    });
    return {open,update};
  }
  return {restore,unlockSections,effects,effectText,upgrades,skins,packs,spin,exchange,exchangeCost,attach,attachThemes};
})();
