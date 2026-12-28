'use strict';

const WinterActivities = (() => {
  const members=['Миён','Минни','Соён','Юци','Шухуа'];
  const experienceLimit=70;
  const colors=['#e68299','#b5a2e6','#e6a17f','#e0a675','#8ac5ad'];
  const parts=[
    {name:'Коробки',image:'boxes',lines:[0,6],time:22},
    {name:'Ленты',image:'ribbons',lines:[1,7],time:24},
    {name:'Ярлыки',image:'tags',lines:[2,8],time:24},
    {name:'Игрушки',image:'toys',lines:[3,9],time:26},
    {name:'Открытки',image:'cards',lines:[4,10],time:24}
  ];
  const partGames=[
    {name:'Раскрой Миён',screen:5,goal:'5 раскроев',target:5,count:g=>g.miyeon.best.filter(Boolean).length},
    {name:'Лунные узлы',screen:2,goal:'12 узлов',target:12,count:g=>g.moon.best.filter(Boolean).length},
    {name:'Репетиция полуночи',screen:3,goal:'80% точности',target:80,count:g=>Math.max(0,...g.rhythm.best)},
    {name:'Бюро Юци',screen:4,goal:'4 дела',target:4,count:g=>g.yuqi.best.filter(Boolean).length},
    {name:'Оранжерея Шухуа',screen:0,goal:'3 новых сорта',target:3,count:g=>g.garden.discovered.length}
  ];
  function handProgress(game){
    const games=partGames.map(goal=>({...goal,progress:Math.min(goal.target,goal.count(game.winter.games))}));
    const stations=parts.map(({lines:[,line]})=>({line,done:Boolean(game.owned[line]&&game.levels[line]>=1)}));
    const percent=game.winter.introOrder?10+2*games.filter(goal=>goal.progress>=goal.target).length+stations.filter(station=>station.done).length:0;
    return {games,stations,percent};
  }
  const recipes=[
    {name:'Лунная коробка',image:'moon-box',parts:[3,3,1,0,0],color:'#c5a8e7'},
    {name:'Тёплая посылка',image:'warm-parcel',parts:[3,1,1,2,1],color:'#f0a78b'},
    {name:'Открытка под сиянием',image:'aurora-card',parts:[2,3,2,0,4],color:'#83cab7'},
    {name:'Полуночный набор',image:'midnight-set',parts:[5,4,4,3,3],color:'#f0cb83'},
    {name:'Фонарный набор',image:'lantern-set',parts:[2,3,1,0,0],color:'#dc9963',description:'Золотой фонарик в коробке с еловой веточкой.'},
    {name:'Заячья посылка',image:'rabbit-parcel',parts:[3,2,1,2,1],color:'#cd805f',description:'Красный кролик Юци в коробке с бархатным бантом.'},
    {name:'Набор первого снега',image:'first-snow',parts:[2,2,1,0,3],color:'#a8a7d9',description:'Сиреневая коробка со снежинкой и зимней открыткой.'}
  ];
  const itemIcon=(path,size=24)=>'<img src="art/'+path+'.webp" alt="" width="'+size+'" height="'+size+'" loading="lazy">';
  const factoryIcon=(item,size)=>itemIcon('factory/'+item.image,size);
  const wrappedGiftIcon='events/gift';
  const routes=[
    {name:'Ёлочная площадь',place:'Под огнями ёлки уже ждут первые подарки',cargo:[12,0,0,0],seconds:75,lines:[5],cards:0,pin:[22,77],reward:[2,4],
      postcard:'tree-square',scene:'Айдл наряжают ёлку и дарят друг другу подарки на заснеженной ярмарке.'},
    {name:'Лунная бухта',place:'Маяк сторожит серебряную дорожку на воде',cargo:[24,20,0,0],seconds:240,lines:[5,7],cards:1,pin:[34,35],reward:[5,6],
      postcard:'moon-bay',scene:'Под светом маяка Айдл завязывают лунный бант на подарке.'},
    {name:'Заснеженный перевал',place:'У горного домика как раз пора лепить снеговика',cargo:[0,42,18,0,0,0,20],seconds:480,lines:[5,9,10],cards:2,pin:[44,67],reward:[10,8],
      postcard:'snow-pass',scene:'Айдл лепят снеговика среди заснеженных гор.'},
    {name:'Порт северного сияния',place:'Над тихой гаванью загорается небо',cargo:[0,0,64,55],seconds:900,lines:[11],cards:3,pin:[63,44],reward:[18,10],
      postcard:'aurora-port',scene:'Айдл смотрят на северное сияние с причала.'},
    {name:'Огни Неверлендов',place:'Бумажные фонарики несут желания над крышами',cargo:[40,48,54,71],seconds:1500,lines:[13],cards:4,pin:[74,78],reward:[30,12],
      postcard:'neverland-lights',scene:'Айдл запускают бумажные фонарики над заснеженным городком.'},
    {name:'Рассветная обсерватория',place:'Выше облаков встречают первый рассвет года',cargo:[0,70,94,105],seconds:2400,lines:[15],cards:5,pin:[87,39],reward:[45,16],
      postcard:'observatory',scene:'Айдл встречают рассвет у телескопа в заснеженной горной обсерватории.'},
    {name:'Новый год для Неверлендов',place:'Последний экспресс увезёт подарки от всех пяти мастерских',cargo:[80,100,120,150],
      seconds:2700,lines:[17],cards:5,pin:[90,72],reward:[60,20],
      postcard:'new-year-for-neverlands-chibi',scene:'Пять участниц i-dle провожают новогодний экспресс с коробками, лентами, ярлыками, красным кроликом и ёлочкой.'},
    {name:'Фонарная мастерская',place:'За станционными окнами тиснят бумагу и ткут ленты с полумесяцами',
      cargo:[20,28,0,0,16],seconds:360,stations:[6,7],cards:0,from:1,pin:[22,48],reward:[8,7],
      miniGoals:[
        ['Миён','5 раскроев',5,g=>g.miyeon.best.filter(Boolean).length,5],
        ['Минни','12 лунных узоров',12,g=>g.moon.best.filter(Boolean).length,2]
      ],
      postcard:'lantern-workshop',scene:'Миён и Минни работают у станков, а Соён, Юци и Шухуа помогают упаковать подарки в мастерской у фонарей.'},
    {name:'Ярмарка на станции',place:'У праздничных лавок ждут ёлочки, открытки и красных кроликов',
      cargo:[0,36,32,28,0,24],seconds:720,stations:[8,9,10],cards:0,from:2,pin:[55,83],reward:[15,9],
      miniGoals:[
        ['Соён','Песня с точностью 80%',1,g=>g.rhythm.best.slice(3).some(score=>score>=80)?1:0,3],
        ['Юци','8 дел',8,g=>g.yuqi.best.filter(Boolean).length,4],
        ['Шухуа','5 новых сортов',5,g=>g.garden.discovered.length,0]
      ],
      postcard:'station-market',scene:'Пять участниц i-dle собирают для ярмарки подарки с ярлыками, красным кроликом, ёлочками и открытками.'}
  ];
  // Route IDs are part of saved trips and collections. New branches follow the existing finale.
  const finale=6;
  const railCapacity=8;
  const validRoute=id=>Number.isInteger(id)&&id>=0&&id<routes.length;
  const savedRoutes=value=>Array.isArray(value)?value.filter(validRoute).slice(0,railCapacity):[];
  const routeOrder=routes.map((_,id)=>id).sort((a,b)=>routes[a].seconds-routes[b].seconds);
  const routeMarker=id=>String(routeOrder.indexOf(id)+1).padStart(2,'0');
  const routeMiniGoals=[
    ['Миён','8 раскроев',8,g=>g.miyeon.best.filter(Boolean).length,5],
    ['Минни','10 лунных узоров',10,g=>g.moon.best.filter(Boolean).length,2],
    ['Соён','1 песня на 60%',1,g=>g.rhythm.best.slice(3).filter(score=>score>=60).length,3],
    ['Юци','5 дел',5,g=>g.yuqi.best.filter(Boolean).length,4],
    ['Шухуа','3 новых сорта',3,g=>g.garden.discovered.length,0]
  ];
  const productionOptions={
    6:{3:{part:2,line:8,target:240}},
    7:{2:{part:1,line:7,target:180}},
    8:{3:{part:2,line:8,target:150}}
  };
  const productionStations=[[7,1],[8,2]];
  function routeChecks(id,game){
    const route=routes[id];
    const gameGoals=id===finale?routeMiniGoals:route.miniGoals??[];
    const mini=gameGoals.map(([member,label,target,get,screen])=>{
      const count=get(game.winter.games);
      const option=productionOptions[id]?.[screen];
      const countFromStation=game.winter.stationProduction?.[option?.line]??0;
      const kept=Boolean(option&&(game.winter.manufactured?.[option.part]??0)>=option.target);
      const alternative=option?{...option,count:kept?option.target:countFromStation,
        ready:Boolean(game.owned?.[option.line])&&(kept||countFromStation>=option.target)}:null;
      return {member,label,target,count,screen,alternative,done:count>=target||Boolean(alternative?.ready)};
    });
    const stations=(route.stations??[]).map(line=>({
      line, target:2, count:game.owned[line]?(game.levels[line]??0)+1:0
    }));
    return {mini,stations};
  }
  function previousUnfinished(id,postcards){
    const from=routes[id].from;
    if(from!==undefined)return postcards.includes(from)?-1:from;
    for(let route=0;route<id;route++)if(!postcards.includes(route))return route;
    return -1;
  }
  function routeIsUnlocked(id,game,delivered=game.winter.postcards){
    const route=routes[id];
    const {mini,stations}=routeChecks(id,game);
    return previousUnfinished(id,delivered)<0&&
      (route.lines??[]).every(line=>game.owned[line])&&game.series.length>=route.cards&&
      mini.every(check=>check.done)&&stations.every(({count,target})=>count>=target);
  }
  const bookedRoute=(state,id)=>state.trip?.id===id||state.tripQueue.includes(id)||state.arrivedTrips.includes(id);
  const crateSpace=(state,recipe)=>Math.max(0,Number.MAX_SAFE_INTEGER-state.crates[recipe]-
    state.tripQueue.reduce((sum,id)=>sum+(routes[id].cargo[recipe]??0),0));
  const recipeCosts=(id,game)=>WorkshopBoosts.recipeCosts(recipes[id].parts,id,game);
  function craftCapacity(id,game,cost=recipeCosts(id,game)){
    const state=game.winter;
    return cost.reduce((limit,needed,part)=>needed?Math.min(limit,Math.floor(state.parts[part]/needed)):limit,
      crateSpace(state,id));
  }
  const factoryRouteFor=(requested,state)=>Number.isInteger(requested)&&routes[requested]?requested:state.pinnedRoute;
  const routeSetShortage=(route,recipe,state)=>route===null?0:
    Math.max(0,(routes[route].cargo[recipe]??0)-state.crates[recipe]);
  function routeCargoPlan(id,game){
    const state=game.winter;
    const required=parts.map(()=>0);
    const sets=routes[id].cargo.flatMap((need,recipe)=>{
      if(!need)return [];
      const have=Math.min(need,state.crates[recipe]);
      const missing=need-have;
      const cost=recipeCosts(recipe,game);
      cost.forEach((amount,part)=>{required[part]+=amount*missing;});
      const craftable=Math.min(missing,craftCapacity(recipe,game,cost));
      return [{recipe,name:recipes[recipe].name,have,need,missing,craftable}];
    });
    const missingParts=parts.flatMap(({name},part)=>{
      const missing=Math.max(0,required[part]-state.parts[part]);
      return missing?[{part,name,missing}]:[];
    });
    return {sets,missingSets:sets.filter(set=>set.missing>0),missingParts};
  }
  function routeBatch(route,game,priority=null){
    if(route===null)return {items:[],spent:parts.map(()=>0)};
    const available=[...game.winter.parts];
    const sets=routeCargoPlan(route,game).missingSets;
    const first=sets.find(set=>set.recipe===priority);
    const order=first?[first,...sets.filter(set=>set!==first)]:sets;
    const items=[];
    for(const set of order){
      const cost=recipeCosts(set.recipe,game);
      const count=cost.reduce((limit,need,part)=>need?Math.min(limit,Math.floor(available[part]/need)):limit,
        Math.min(set.missing,crateSpace(game.winter,set.recipe)));
      if(!count)continue;
      cost.forEach((need,part)=>{available[part]-=need*count;});
      items.push({recipe:set.recipe,name:set.name,count});
    }
    return {items,spent:available.map((left,id)=>game.winter.parts[id]-left)};
  }
  function pinnedCargoLoss(game,cargo){
    const state=game.winter,id=state.pinnedRoute;
    if(id===null||bookedRoute(state,id))return [];
    const needParts=parts.map(()=>0);
    for(const set of routeCargoPlan(id,game).missingSets){
      recipeCosts(set.recipe,game).forEach((amount,part)=>{needParts[part]+=amount*set.missing;});
    }
    return cargo.flatMap(([kind,item,count])=>{
      const need=kind==='crates'?routes[id].cargo[item]??0:needParts[item];
      const have=state[kind][item];
      const lost=Math.min(need,have)-Math.min(need,Math.max(0,have-count));
      return lost?[{name:(kind==='crates'?recipes:parts)[item].name,lost}]:[];
    });
  }
  const residentOrders=[
    {title:'Тепло для соседей',author:'Неверленды с Хвойной улицы',text:'Отнесём гостинцы тем, кто встречает праздники дома.',kind:'crates',item:1,count:3,min:900,seconds:95},
    {title:'Две луны на двоих',author:'Неверленды из книжной лавки',text:'Одна коробка для нашей ночной смены, другая для друзей.',kind:'crates',item:0,count:2,min:550,seconds:60},
    {title:'Гирлянды для катка',author:'Неверленды с городского катка',text:'Хотим украсить бортики до вечерних танцев на льду.',kind:'parts',item:1,count:100,min:700,seconds:75},
    {title:'Ярлычки для подарков',author:'Неверленды с ярмарки',text:'У каждой посылки должно быть своё подписанное место.',kind:'parts',item:2,count:100,min:750,seconds:82},
    {title:'Коробки к чаепитию',author:'Неверленды из чайной',text:'Разложим по ним пряники для гостей зимней ярмарки.',kind:'parts',item:0,count:65,min:420,seconds:45},
    {title:'Сияние в конверте',author:'Неверленды с ночной почты',text:'Пусть друзья из соседнего города тоже увидят наше сияние.',kind:'crates',item:2,count:2,min:1100,seconds:110},
    {title:'Цветочная партия',author:'Неверленды из цветочной лавки',text:'Миён, нужны коробки для маленьких букетов на ярмарку.',kind:'parts',item:0,count:90,min:850,seconds:88,member:0,xp:5},
    {title:'Банты с лунной пылью',author:'Неверленды у маяка',text:'Минни, сделай ленты для подарков тем, кто зажигает маяк.',kind:'parts',item:1,count:110,min:1050,seconds:104,member:1,xp:6},
    {title:'Бирки для дискотеки',author:'Неверленды с зимней сцены',text:'Соён, по твоим ярлычкам мы разложим подарки артистам.',kind:'parts',item:2,count:120,min:1200,seconds:120,member:2,xp:7},
    {title:'Кролики для ёлки',author:'Неверленды с площади',text:'Юци, твои красные кролики займут почётное место под ёлкой.',kind:'parts',item:3,count:75,min:1300,seconds:133,member:3,xp:8},
    {title:'Почта для родных',author:'Неверленды с Почтового переулка',text:'Шухуа, собери открытки для тех, кто празднует вдали от дома.',kind:'parts',item:4,count:85,min:1400,seconds:146,member:4,xp:9},
    {title:'Посылка в соседний дом',author:'Соседи по Мандариновому переулку',text:'Накрываем стол на весь подъезд. Принеси коробки для гостинцев!',kind:'parts',item:0,count:8,min:210,seconds:28},
    {title:'Печенье для школьной ярмарки',author:'Школьный клуб',text:'У нас уже остывают имбирные звёздочки. Осталось красиво их упаковать.',kind:'parts',item:0,count:16,min:380,seconds:40},
    {title:'Подарки к первому снегу',author:'Неверленды с Ёлочной площади',text:'Завернём в коробки маленькие игрушки и оставим под общей ёлкой.',kind:'parts',item:0,count:24,min:540,seconds:52},
    {title:'Узелки для катка',author:'Команда зимнего катка',text:'Соберём призы для тех, кто сегодня впервые встал на коньки.',cargo:[['parts',0,12],['parts',1,15]],min:950,seconds:90,member:1,xp:6},
    {title:'Тихий концерт у ёлки',author:'Музыканты с площади',text:'Подпишем подарки слушателям и перевяжем их лентами в цвет сцены.',cargo:[['parts',1,18],['parts',2,24]],min:1200,seconds:115,member:2,xp:7},
    {title:'Кролики с адресами',author:'Дежурные на зимней почте',text:'Каждому кролику нужна открытка, чтобы он точно знал дорогу домой.',cargo:[['parts',3,16],['parts',4,20]],min:1450,seconds:140,member:3,xp:8},
    {title:'Подарки на ночной поезд',author:'Проводницы экспресса',text:'Часть гостинцев поедет пассажирам, остальные достанутся тем, кто встречает поезд.',cargo:[['crates',0,4],['crates',1,3]],min:1800,seconds:165,member:0,xp:9},
    {title:'Ярмарка перед полуночью',author:'Хозяйки подарочных лавок',text:'К последним покупкам положим открытку, а детям оставим праздничные наборы.',cargo:[['crates',2,5],['crates',3,3]],min:2100,seconds:195,member:4,xp:10}
  ];
  const residentCargo=order=>order.cargo??[[order.kind,order.item,order.count]];
  const residentReady=(state,order)=>residentCargo(order).every(([kind,item,count])=>state[kind][item]>=count);
  const residentDelay=90*60*1000;
  const quickOrders=[
    {title:'Коробки к чаю',art:4,text:'Соседи хотят раздать гостям имбирное печенье.',cargo:[['parts',0,4]],min:120,seconds:18},
    {title:'Ленты для катка',art:14,text:'Перевяжем подарки для ребят с катка.',cargo:[['parts',0,4],['parts',1,5]],min:170,seconds:24},
    {title:'Бирки для почты',art:'quick-tags',text:'На почте ждут подписи для маленьких посылок.',cargo:[['parts',2,5]],min:210,seconds:28},
    {title:'Посылка с кроликом',art:16,text:'Одна посылка нужна до отправления вечернего поезда.',cargo:[['crates',5,1]],min:280,seconds:34},
    {title:'Открытки для соседей',art:'quick-cards',text:'Оставим по поздравлению в каждом подъезде.',cargo:[['parts',4,4]],min:320,seconds:38}
  ];
  function quickOrder(game,now){
    const state=game.winter;
    if(!state.residentRound||state.quickOrderRound>=state.residentRound||!(state.resident?.nextAt>now))return null;
    const available=quickOrders.filter(order=>order.cargo.every(([kind,id,need])=>kind==='crates'?
      state.crates[id]>=need:state.parts[id]>=need||id===0||parts[id].lines.some(line=>game.owned[line])));
    return available[(state.residentRound-1)%available.length]??null;
  }
  const letterChance=.5;
  function claimQuickOrder(game,now){
    const order=quickOrder(game,now);
    if(!order||!residentReady(game.winter,order))return null;
    const state=game.winter;
    for(const [kind,item,count] of residentCargo(order))state[kind][item]-=count;
    state.quickOrderRound=state.residentRound;
    return order;
  }
  function residentSelection(game){
    const {winter,owned}=game;
    if(!owned.slice(1,5).some(Boolean))return [11,12,13];
    const partAvailable=id=>id===0||parts[id].lines.some(line=>owned[line]);
    const eligible=residentOrders.flatMap((order,id)=>{
      const available=residentCargo(order).every(([kind,item,count])=>winter[kind][item]>=count||
        (kind==='parts'?partAvailable(item):recipeCosts(item,game).every((need,part)=>!need||partAvailable(part))));
      return available?[id]:[];
    });
    const pools=[
      eligible.filter(id=>residentOrders[id].kind==='parts'&&residentOrders[id].member===undefined),
      eligible.filter(id=>residentOrders[id].kind==='crates'||residentOrders[id].cargo),
      eligible.filter(id=>residentOrders[id].member!==undefined)
    ];
    const result=[];
    for(const pool of pools){
      const available=pool.filter(id=>!result.includes(id));
      const choices=available.length?available:eligible.filter(id=>!result.includes(id));
      if(choices.length)result.push(choices[winter.residentRound%choices.length]);
    }
    return result;
  }
  function residentOffers(game){
    const order=game.winter.resident;
    if(order?.nextAt!==null)return residentSelection(game);
    return order.offers??[order.id,...residentSelection(game).filter(id=>id!==order.id).slice(0,2)];
  }
  function residentMail(state,random=Math.random){
    const remaining=replyIds.filter(id=>!state.letters.includes(id));
    if(!remaining.length)return null;
    if(state.letters.length&&state.residentLetterMisses<2&&random()>=letterChance){
      state.residentLetterMisses++;
      return null;
    }
    const id=remaining[Math.floor(random()*remaining.length)];
    state.residentLetterMisses=0;
    state.letters.push(id);
    return id;
  }
  const episodes=[
    {member:0,goal:15,clicks:25,cargo:0},
    {member:1,goal:20,clicks:35,cargo:0},
    {member:2,goal:25,clicks:45,cargo:1},
    {member:3,goal:30,clicks:55,cargo:1},
    {member:4,goal:35,clicks:65,cargo:2}
  ];
  // IDs 0–4 belonged to the placeholder letters and must not be reused.
  const replies={
    5:{title:"Здоровья, счастья и тепла",from:"from sharli / from mira",channel:"miyeonsgf",
      art:"sharli-mira",alt:"Миён запечатывает розовое письмо в зимнем ателье",envelope:4,
      body:"всем привет дорогие друзья! в следующем году я хочу пожелать вам крепкого здоровья, а также быть счастливыми и дружными\nя считаю это ключевые качества, которые нужно сохранить в себе🥹\n\nвсем коллекционерам хочу пожелать закрытия всех своих вишек в будущем году!\nа главное получайте удовольствие от того, что вы делаете, ведь в нашем деле это очень важно!\n\nлюбите друг друга и давайте жить в мире и согласии, так как в нашем трудном и порой жестоком мире важно сохранять хотя бы капельку добра, чтобы обеспечить грядущим поколениям хорошее будущее❤️\n\nвсем здоровья, счастья и тепла!\nваша шарли / мира"},
    6:{title:"Новые страницы в биндере",from:"From yours lover Fikkus Ss❤️❤️",channel:"filkusSsLife",
      art:"fikkus",alt:"Миён держит открытый биндер с фотокартами у ёлки",envelope:1,
      body:"Всех с наступающим новым годом!!!🎄\nПусть новый, 2027 год никогда вас не расстраивает и приносит только положительные эмоции не только в картоне, но и в личной жизни🎅\nПусть ваши самые заветные и искренние желания исполняются, а странички в биндерах пополняются новыми картами все чаще и чаще🎊\nОбязательно следите за своим здоровьем, в наше время это очень важно, про ментальное здоровье тоже не забывайте🎉\nВсегда помните, что у вас есть родственники и друзья, которые всегда готовы вас поддержать и помочь вам даже в самой сложной жизненной ситуации, даже в самой далекой точке Земли, не бойтесь писать им и просить помощи🍊\nДелайте все, что в ваших силах и возможностях, не пытайтесь прыгать выше головы ради кого-то, только если это действительно важно, или делать из-за жалости к чувствам или дальнейшим отношениям человека🌲\nОтдыхайте столько, сколько вам необходимо, не переусердствуйте на работе или учебе, хорошие мысли могут прийти если просто выдохнуть и расслабиться🦌\n\nЕще раз с новым годом, я всегда буду с вами))🎄🎄🎄"},
    7:{title:"В кругу близких",from:"мео",channel:"kartonmeo",
      art:"meo",alt:"Соён ставит сургучную печать на бордовый конверт",envelope:3,
      body:"я очень надеюсь, что 2027 год вы проведете в кругу близких людей, думаю, это самое важное :) ну а так, удачи всем в продвижении коллекции, легкого поиска вишек!"},
    8:{title:"Исполнения вишек",from:"от платона ^-^",channel:"mimiyeonx",
      art:"platon",alt:"Миён опускает розовое письмо в ящик на снежной ярмарке",envelope:2,
      body:"хочу чтобы у всех ребят, коллекционеров сбывались их цели и мечты на грядущий год, исполнения вишек :>"},
    9:{title:"Та самая вишка",from:"алёна",channel:"godblessthesweetie",
      art:"alyona",alt:"Минни завязывает лунную ленту на сиреневом конверте",envelope:0,
      body:"С новым годом!\nЭтот год был непростым… Однако очень насыщенным!\nВ новом году желаю Вам исполнить хотелки, купить ту самую вишку и получить карточки биаса в альбоме. Однако самое главное - я желаю всем картонщикам не выгореть за следующий год. Всегда важно любить своё дело, вдохновлять и удивлять!"},
  };
  const replyIds=Object.keys(replies).map(Number);
  const tabs=[['map','Рейсы'],['factory','Подарочное ателье'],['contract','Заказы'],['arcade','Мини-игры'],['letters','Письма']];
  const int=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
  const unique=(values,max)=>Array.isArray(values)?[...new Set(values.filter(v=>Number.isSafeInteger(v)&&v>=0&&v<max))]:[];
  const array=(values,n,max)=>Array.from({length:n},(_,i)=>int(values?.[i],max));
  const availableExperience=(state,member,points)=>Math.min(points,experienceLimit-state.experience[member]);
  function grantExperience(state,member,points){
    const granted=availableExperience(state,member,points);
    state.experience[member]+=granted;
    return granted;
  }
  const projectState=item=>({index:int(item?.index,4),step:int(item?.step,2),progress:int(item?.progress)});
  function savedWeeklyOrder(entry){
    const choice=int(entry.choice,1);
    const tier=int(entry.tier,4);
    return {week:entry.week,choice,tier,bonus:int(entry.bonus,160)||priorWeeklyBonuses[tier][choice]};
  }
  function restoreWeeklyHistory(valid,completed){
    const records=new Map();
    for(const entry of Array.isArray(valid.weeklyHistory)?valid.weeklyHistory:[]){
      if(!completed.includes(entry?.week))continue;
      if(Number.isInteger(entry.legacy)){
        records.set(entry.week,{week:entry.week,legacy:int(entry.legacy,4),bonus:entry.bonus===50?50:0,xp:entry.xp===undefined?22:int(entry.xp,22)});
      } else {
        records.set(entry.week,{...savedWeeklyOrder(entry),xp:entry.xp===undefined?undefined:int(entry.xp,experienceLimit)});
      }
    }
    const recent=valid.weekly;
    if(completed.includes(recent?.week)&&!records.has(recent.week)){
      records.set(recent.week,savedWeeklyOrder(recent));
    }
    const legacy=valid.contract;
    if(legacy?.done&&completed.includes(legacy.week)&&!records.has(legacy.week)){
      records.set(legacy.week,{week:legacy.week,legacy:int(legacy.index,4),bonus:0});
    }
    return [...records.values()];
  }
  function restore(source={}){
    const valid=source&&typeof source==='object'?source:{};
    const active=valid.trip;
    const postcards=unique(valid.postcards,routes.length);
    const contractWeeks=unique(valid.contractWeeks,10000);
    const letters=Array.isArray(valid.letters)?
      [...new Set(valid.letters.filter(id=>Number.isSafeInteger(id)&&Object.hasOwn(replies,id)))]:[];
    const oldResident=valid.resident;
    const residentDone=oldResident?.nextAt>0||oldResident?.finished!=null;
    const resident=Number.isInteger(oldResident?.id)&&residentOrders[oldResident.id]
      ? {id:oldResident.id,gifts:int(oldResident.gifts,Number.MAX_SAFE_INTEGER),
        nextAt:residentDone?int(oldResident.nextAt,Number.MAX_SAFE_INTEGER):null,
        letter:letters.includes(oldResident.letter)?oldResident.letter:null}
      : null;
    if(resident?.nextAt===null){
      const offers=unique(oldResident.offers,residentOrders.length).slice(0,3);
      if(offers.includes(resident.id))resident.offers=offers;
    }
    return {
      partRewards:array(valid.partRewards,5), introOrder:valid.introOrder===true||residentDone,
      manufactured:array(valid.manufactured,5,Number.MAX_SAFE_INTEGER),
      stationProduction:Object.fromEntries(productionStations.map(([line])=>[line,int(valid.stationProduction?.[line],Number.MAX_SAFE_INTEGER)])),
      stationWork:Object.fromEntries(productionStations.map(([line,part])=>{
        const work=valid.stationWork?.[line];
        return [line,Number.isFinite(work)&&work>=0&&work<parts[part].time?work:0];
      })),
      guideCollapsed:valid.guideCollapsed===true,
      parts:array(valid.parts,5,9999), work:parts.map((part,id)=>{
        const work=valid.work?.[id];
        return Number.isFinite(work)&&work>=0&&work<part.time?work:0;
      }), crates:array(valid.crates,recipes.length,Number.MAX_SAFE_INTEGER),
      postcards, letters,
      pinnedRoute:Number.isInteger(valid.pinnedRoute)&&valid.pinnedRoute>=0&&valid.pinnedRoute<routes.length?valid.pinnedRoute:null,
      readLetters:Array.isArray(valid.readLetters)?
        letters.filter(id=>valid.readLetters.includes(id)):[...letters],
      resident:resident?.nextAt===0?null:resident,
      residentRound:int(valid.residentRound??Number(residentDone),Number.MAX_SAFE_INTEGER),
      quickOrderRound:int(valid.quickOrderRound,Number.MAX_SAFE_INTEGER),
      residentLetterMisses:letters.length?int(valid.residentLetterMisses,2):0,
      routeRewards:routes.map((_,id)=>{
        const value=valid.routeRewards?.[id];
        return postcards.includes(id)&&WorkshopNumbers.readGiftTotal(value)!==null?value:null;
      }),
      routeRuns:routes.map((_,id)=>postcards.includes(id)?Math.max(1,int(valid.routeRuns?.[id],Number.MAX_SAFE_INTEGER)):0),
      trip:validRoute(active?.id)&&Number.isSafeInteger(active.arrival)&&active.arrival>0
        ? {id:active.id,arrival:active.arrival}:null,
      tripQueue:savedRoutes(valid.tripQueue),
      arrivedTrips:savedRoutes(valid.arrivedTrips),
      experience:array(valid.experience,5,experienceLimit), orders:unique(valid.orders,5),
      games:WinterGames.restore(valid.games),
      contract:valid.contract?.started===true&&valid.contract.done!==true&&Number.isSafeInteger(valid.contract.week)&&
        valid.contract.week>=0&&!contractWeeks.includes(valid.contract.week)
        ? {...projectState(valid.contract),week:valid.contract.week,started:true}:null,
      contractWeeks, weeklyHistory:restoreWeeklyHistory(valid,contractWeeks),
      weekly:Number.isSafeInteger(valid.weekly?.week)&&valid.weekly.week>=0
        ? {...savedWeeklyOrder(valid.weekly),
          clickStart:int(valid.weekly.clickStart,Number.MAX_SAFE_INTEGER),produced:int(valid.weekly.produced,9999)}:null,
      weeklyClickPercent:int(valid.weeklyClickPercent),
      permanentProductionBonus:valid.permanentProductionBonus===10||valid.festival===true?10:0
    };
  }
  const chapterStart=Date.UTC(2026,10,22,19);
  const week=()=>Math.max(0,Math.floor((Date.now()-chapterStart)/604800000));
  const weeklyNames=['Ярмарка цветочных коробок','Лунные ленты для маяка','Посылки в ритме','Тепло для зимней почты','Открытки для Неверлендов'];
  const weeklyTiers=[
    {parts:[40,75],sets:[3,6],copies:5,clicks:80,xp:[12,16],bonus:[10,15]},
    {parts:[175,300],sets:[10,18],copies:8,clicks:140,xp:[16,20],bonus:[14,20]},
    {parts:[600,1000],sets:[30,50],copies:18,clicks:250,xp:[20,25],bonus:[18,26]},
    {parts:[1500,3000],sets:[100,180],copies:30,clicks:450,xp:[25,32],bonus:[24,34]},
    {parts:[5000,7500],sets:[450,1000],copies:60,clicks:800,xp:[32,40],bonus:[32,44]}
  ];
  const priorWeeklyBonuses=[[50,65],[60,80],[75,100],[95,125],[125,160]];
  const weekEndFormat=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Yekaterinburg'});
  const quantity=(values,need)=>need.every((item,i)=>values[i]>=item);
  const subtract=(values,need,count=1)=>need.forEach((item,i)=>{values[i]-=item*count;});
  const statusText=(done,total)=>done+' / '+total;
  const integerFormat=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
  const partRateLabel=value=>WorkshopNumbers.label(value,true);
  const fmt=n=>integerFormat.format(Math.floor(n));
  const letterTheme=id=>replies[id].envelope;
  const escapeText=text=>text.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const secondsLeft=n=>Math.max(0,Math.ceil(n/1000));
  const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  const pill=text=>'<span class="winter-pill">'+text+'</span>';
  const button=(text,action,id,disabled=false)=>'<button type="button" class="winter-button" data-winter-action="'+action+'" data-key="'+id+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
  const still=(name,alt)=>'<img class="winter-still" src="art/'+name+'.webp" alt="'+alt+'" width="1100" height="733">';
  const envelopeArt=reply=>'<img class="letter-preview" src="art/letters/envelopes/'+reply.art+'.webp" width="540" height="360" alt="Запечатанный новогодний конверт" loading="lazy">';
  const card=(title,inside,marks='',extra='')=>'<article class="winter-card '+extra+'"><h3>'+title+'</h3>'+marks+inside+'</article>';
  const progress=(value,max,label)=>'<progress value="'+value+'" max="'+max+'" aria-label="'+label+'"></progress>';

  function stockReward(state,part,amount){
    state.partRewards[part]+=amount;
    const granted=Math.min(9999-state.parts[part],state.partRewards[part]);
    state.partRewards[part]-=granted;
    state.parts[part]+=granted;
    return {granted,pending:state.partRewards[part]};
  }

  function attach(game,api){
    const state=game.winter;
    const dialog=document.getElementById('winter-dialog');
    const content=document.getElementById('winter-content');
    const message=document.getElementById('winter-message');
    const introDialog=document.getElementById('mini-game-intro');
    const introButton=introDialog.querySelector('button');
    let introGame=null;
    const detailDialog=document.getElementById('winter-detail');
    const detailContent=document.getElementById('winter-detail-content');
    const detailMessage=document.getElementById('winter-detail-message');
    const lockNotice=document.getElementById('winter-rail-lock');
    const hasExpress=()=>Boolean(game.owned[5]);
    const deliveredRoutes=()=>[...state.postcards,...state.arrivedTrips];
    const aheadOfQueue=()=>state.trip?[...deliveredRoutes(),state.trip.id]:deliveredRoutes();
    const plannedRoutes=()=>[...aheadOfQueue(),...state.tripQueue];
    const railSpaces=()=>railCapacity-state.arrivedTrips.length-state.tripQueue.length-Number(Boolean(state.trip));
    const canBook=id=>railSpaces()>0&&routeIsUnlocked(id,game,plannedRoutes())&&quantity(state.crates,routes[id].cargo);
    function canCancelTrip(index){
      const planned=aheadOfQueue();
      return state.tripQueue.every((id,i)=>{
        if(i===index)return true;
        if(previousUnfinished(id,planned)>=0)return false;
        planned.push(id);
        return true;
      });
    }
    function startNextTrip(at){
      const id=state.tripQueue.shift();
      if(id===undefined)return false;
      state.trip={id,arrival:at+routes[id].seconds*1000};
      return true;
    }
    function advanceTrips(now){
      if(!hasExpress())return false;
      let advanced=!state.trip&&startNextTrip(now);
      while(state.trip&&state.trip.arrival<=now){
        const {id,arrival}=state.trip;
        state.arrivedTrips.push(id);
        state.trip=null;
        startNextTrip(arrival);
        advanced=true;
      }
      if(advanced)schedule();
      return advanced;
    }
    function expressStatus(now){
      if(!hasExpress())return null;
      if(state.trip)return {text:clock(secondsLeft(state.trip.arrival-now)),label:'До прибытия: '+routes[state.trip.id].name};
      const ready=state.arrivedTrips.length;
      return ready?{text:'Награды · '+ready,label:'Рейсов прибыло: '+ready}:{text:'На станции',label:'Экспресс на станции'};
    }
    let detailMode='', detailKey='', detailTrigger=null;
    let view=hasExpress()?'map':'contract', paintKey='', factoryRoute=null;
    let rewardPreview=null;
    let refreshNeeded=true, displayedContractWeek=-1, displayedResidentWait=false;
    let batchRoute=null, batchPriority=null;
    let choosingResident=false, gardenSeedScroll=0, plushAlbumScroll=null;
    const moonScrollPositions=new Map();
    const workshopScrollPositions=new Map();

    function announce(text){
      const target=detailDialog.open?detailMessage:message;
      target.textContent=text;
      target.hidden=!text;
    }
    const toast=document.getElementById('winter-toast');
    let toastTimer;
    function showToast(text){
      clearTimeout(toastTimer);
      toast.textContent=text;
      toast.hidden=false;
      toastTimer=setTimeout(()=>{toast.hidden=true;},2800);
    }
    function schedule(){
      refreshNeeded=true;
    }
    function rewardParts(part,amount){
      const result=stockReward(state,part,amount);
      if(result.granted)credit('parts',result.granted,part);
      return result;
    }
    function workshopPuzzle(line,part){
      return {
        owned:()=>game.owned[line],
        openLine:()=>{
          dialog.close();
          requestAnimationFrame(()=>api.openLine(line));
        },
        pending:()=>state.partRewards[part],
        reward:amount=>rewardParts(part,amount),
        rewardContext:()=>part===3?toyRouteProgress():part===0&&state.games.miyeon.best.filter(Boolean).length>=5?
          'В ателье каждый набор требует на 1 коробку меньше.':'',

        changed,
        refresh:()=>{schedule();refresh();}
      };
    }
    const mini=WinterGames.attach(state.games,{
      balance:()=>game.balance,rate:api.rate,
      gameUnlocked:id=>WinterGames.isUnlocked(game.owned,id),
      lineOwned:()=>game.owned[WinterGames.gardenLine],
      openLine:id=>{
        dialog.close();
        requestAnimationFrame(()=>api.openLine(id,true));
      },
      moon:{
        lineOwned:()=>game.owned[MoonKnots.line],
        lineName:()=>api.line(MoonKnots.line),
        openLine:()=>{
          dialog.close();
          requestAnimationFrame(()=>api.openLine(MoonKnots.line));
        },
        reward:amount=>{
          const ribbons=Math.min(9999-state.parts[1],amount);
          state.parts[1]+=ribbons;
          if(ribbons)credit('parts',ribbons,1);
          return ribbons;
        },

        changed,toast:showToast,
        tell:announce,
        refresh:()=>{schedule();refresh();}
      },
      rhythm:{
        lineOwned:()=>game.owned[MidnightRehearsal.line],
        lineName:()=>api.line(MidnightRehearsal.line),
        openLine:()=>{
          dialog.close();
          requestAnimationFrame(()=>api.openLine(MidnightRehearsal.line));
        },
        reward:amount=>{
          const tags=Math.min(9999-state.parts[2],amount);
          state.parts[2]+=tags;
          if(tags)credit('parts',tags,2);
          return tags;
        },

        changed,
        tell:announce,
        refresh:()=>{schedule();refresh();}
      },
      plush:workshopPuzzle(WorkshopPuzzles.plushLine,3),
      paper:{...workshopPuzzle(WorkshopPuzzles.paperLine,0),root:content},
      gardenReward:()=>rewardParts(4,20),

      focusBed:()=>content.querySelector('#garden-detail-title')?.focus({preventScroll:true}),
      focusGardenPanel:()=>(content.querySelector('#garden-panel-title')||content.querySelector('#garden-panel-scroll'))?.focus(),
      focusSeedInfo:id=>content.querySelector('[data-winter-action="games-seed-info"][data-key="'+id+'"]')?.focus({preventScroll:true}),
      spend:api.spend, sell:api.sell,
      changed,
      tell:announce,
      refresh:()=>{schedule();refresh();}
    });
    function showMiniIntroduction(){
      if(view!=='arcade'||introGame!==null)return;
      const intro=mini.introduction();
      if(!intro)return;
      introGame=intro.id;
      introDialog.querySelector('img').src='art/minigames/'+intro.art+'.webp';
      document.getElementById('mini-game-intro-title').textContent=intro.title;
      document.getElementById('mini-game-intro-instruction').textContent=intro.instruction;
      document.getElementById('mini-game-intro-reward').textContent=intro.reward;
      introButton.textContent=intro.start;
      introDialog.showModal();
    }
    function dismissMiniIntroduction(){
      if(introGame!==null&&dialog.open&&view==='arcade')mini.dismissIntroduction(introGame);
    }
    introDialog.querySelector('form').addEventListener('submit',dismissMiniIntroduction);
    introDialog.addEventListener('cancel',dismissMiniIntroduction);
    introDialog.addEventListener('close',()=>{
      const id=introGame;
      introGame=null;
      if(!dialog.open||view!=='arcade')return;
      const target=id===5?content.querySelector('#paper-board-title'):null;
      (target||content.querySelector('.mini-tabs [aria-pressed="true"]'))?.focus({preventScroll:true});
    });
    const noGardenBonus={click:0,production:0};
    const gardenBonus=()=>game.owned[WinterGames.gardenLine]?
      WinterGames.gardenBonus(state.games.garden,Date.now()):noGardenBonus;
    const bowBoost=stat=>MoonKnots.bowBoost(state.games.moon,stat);
    const orderRewardBoost=()=>bowBoost('orders');
    document.addEventListener('visibilitychange',()=>{
      mini.advance(Date.now(),false);
      if(document.hidden&&mini.pauseRhythm()){schedule();refresh();}
    });

    const routeExperience=points=>members.reduce((total,_,member)=>total+availableExperience(state,member,points),0);
    const experienceText=points=>points?' · +'+fmt(points)+' опыта суммарно':'';
    const memberExperienceText=(member,points)=>points?' · '+members[member]+' +'+fmt(points)+' опыта':'';
    const routePartBonuses=id=>id===7?[0,1]:id===8?[3,4]:[];
    const estimatedRouteGifts=id=>Math.min(Number.MAX_SAFE_INTEGER,Math.floor(api.rate()*routes[id].reward[0]*60));
    const ratePerMinute=({power,cycle})=>60*power/cycle;
    const rateText=value=>WorkshopNumbers.compact(value,true);
    function routeBonusChanges(id,received){
      return routePartBonuses(id).map(part=>{
        const before=ratePerMinute(partProduction(part,false));
        const after=ratePerMinute(partProduction(part,true));
        const current=received?before:ratePerMinute(partProduction(part));
        const target=received?after:current*1.2;
        return parts[part].name+' · '+(current>0?rateText(current)+' → '+rateText(target)+' шт./мин':'+20% к выпуску');
      });
    }
    function grantRouteReward(id,first,newDelivery=false){
      const [,xp]=routes[id].reward;
      const balance=game.balance;
      const oldRate=api.rate();
      api.earn(estimatedRouteGifts(id));
      const gifts=game.balance-balance;
      const experience=first?routeExperience(xp):0;
      if(first){
        state.routeRewards[id]=WorkshopNumbers.saveGiftTotal(gifts);
        members.forEach((_,member)=>grantExperience(state,member,xp));
      }
      const newRate=api.rate();
      const upgrades=newDelivery&&first?routeBonusChanges(id,true):[];
      if(newRate>oldRate)upgrades.push('Выпуск подарков · '+rateText(oldRate)+' → '+rateText(newRate)+'/с');
      return 'Получено '+api.gifts(gifts)+experienceText(experience)+'.'+
        (upgrades.length?' Постоянно: '+upgrades.join(' · ')+'.':'');
    }
    function orderCompleted(member){
      if(!state.orders.includes(member))state.orders.push(member);
      grantExperience(state,member,12);
      schedule();
    }
    function credit(kind,value,id){
      const project=state.contract;
      if(project){
        const episode=episodes[project.index];
        if(kind==='parts'&&project.step===0&&id===episode.member)project.progress=Math.min(episode.goal*2,project.progress+value);
        if(kind==='clicks'&&project.step===1)project.progress=Math.min(episode.clicks+25,project.progress+value);
      }
      const active=state.weekly;
      if(kind==='parts'&&active?.week===week()&&!state.contractWeeks.includes(active.week)){
        const spec=weeklySpec(active.week,active.tier,active.choice);
        if(id===spec.member)active.produced=Math.min(spec.parts,active.produced+value);
      }
    }
    function partProduction(id,routeBonusOverride){
      const part=parts[id];
      const [base,advanced]=part.lines.map(line=>game.owned[line]);
      const routeBonus=routeBonusOverride??((id<=1&&state.postcards.includes(7))||((id===3||id===4)&&state.postcards.includes(8)));
      const multiplier=bowBoost('parts')*WorkshopPuzzles.partBoost(state.games,id)*(routeBonus?1.2:1);
      return {base,advanced,power:(base+3*advanced)*multiplier,cycle:part.time,multiplier};
    }
    function lineParts(line){
      const id=parts.findIndex(part=>part.lines.includes(line));
      if(id<0)return null;
      const {base,advanced,cycle,multiplier}=partProduction(id);
      const power=parts[id].lines[0]===line?base:3*advanced;
      return {name:parts[id].name.toLowerCase(),rate:60*power*multiplier/cycle};
    }
    function produce(seconds){
      const received=[];
      for(const [line,part] of productionStations){
        if(!game.owned[line])continue;
        const {advanced,multiplier,cycle}=partProduction(part);
        const work=state.stationWork[line]+3*advanced*multiplier*seconds;
        state.stationWork[line]=work%cycle;
        state.stationProduction[line]=Math.min(Number.MAX_SAFE_INTEGER,state.stationProduction[line]+Math.floor(work/cycle));
      }
      for(let i=0;i<parts.length;i++){
        const {power,cycle}=partProduction(i);
        const work=state.work[i]+power*seconds;
        const units=Math.floor(work/cycle);
        state.work[i]=work%cycle;
        const pending=state.partRewards[i]?rewardParts(i,0).granted:0;
        if(units||pending){
          const added=Math.min(9999-state.parts[i],units);
          state.parts[i]+=added;
          if(added+pending)received.push(parts[i].name.toLowerCase()+' +'+fmt(added+pending));
          if(units)credit('parts',units,i);
        }
      }
      return received;
    }
    function routeRequirementItems(id,taken){
      const route=routes[id];
      const before=previousUnfinished(id,plannedRoutes());
      const requirements=before<0?[]:[{icon:'postcards/'+routes[before].postcard,text:'Заверши рейс «'+routes[before].name+'»',
        link:button('К рейсу','jump-route',before),label:'К рейсу',open:()=>openView('map',before)}];
      for(const line of route.lines??[]){
        const done=Boolean(game.owned[line]);
        requirements.push({icon:'lines/line-'+line,text:done?api.lineName(line):'Купи «'+api.lineName(line)+'»',
          done,link:button('К линии','route-line',line),label:'К линии',open:()=>api.openLine(line,true)});
      }
      if(game.series.length<route.cards){
        requirements.push({series:true,icon:'factory/aurora-card',text:'Фабричные серии · '+statusText(game.series.length,route.cards),
          link:button('В альбом','route-album',0),label:'В альбом',open:api.openAlbum});
      }
      if(!taken){
        const {mini,stations}=routeChecks(id,game);
        for(const {line,count,target} of stations){
          requirements.push({icon:'lines/line-'+line,text:api.lineName(line)+' · уровень '+Math.min(count,target)+' / '+target,
            done:count>=target,link:button('К станку','route-station',line),label:'К станку',open:()=>api.stationAction(line)?.action()});
        }
        for(const {member,label,count,target,screen,alternative,done} of mini){
          const progress=target===1?'': ' · '+statusText(Math.min(count,target),target);
          const option=alternative?' или '+productionOptionText(alternative):'';
          const alternativeLink=alternative?button('К станку','route-line',alternative.line):'';
          const icon=['minigames/garden','upgrades/gold-bell','minigames/moon-bow-0','upgrades/rhythm-tag','minigames/bureau/rabbit-front','upgrades/wrapping-shears'][screen];
          requirements.push({icon,text:member+' · '+label+progress+option,
            done,link:'<div class="route-condition-links">'+button('К мини-игре','open-game',screen)+alternativeLink+'</div>',
            label:'К мини-игре',open:()=>openMiniGame(screen),
            alternative:alternative?{label:'К линии',open:()=>api.openLine(alternative.line,true)}:null});
        }
      }
      return requirements;
    }
    function productionOptionText({part,count,target,line}){
      const station=api.lineName(line);
      const {advanced,cycle,multiplier}=partProduction(part);
      const wait=advanced&&count<target?Math.ceil(((target-count)*cycle-state.stationWork[line])/(3*advanced*multiplier)):0;
      return station+' · '+parts[part].name.toLowerCase()+' '+statusText(Math.min(count,target),target)+
        (wait?' · '+shortDuration(wait):'');
    }
    function routeRequirements(id,taken){
      const requirements=routeRequirementItems(id,taken).filter(item=>!item.series&&!item.done);
      if(!requirements.length)return '';
      return '<section class="route-conditions" id="route-conditions-'+id+'">'+
        '<h4 tabindex="-1">Условия рейса <span>Осталось '+requirements.length+'</span></h4>'+
        '<ul class="route-requirements">'+requirements.map(item=>'<li><span class="route-condition-copy"><img src="art/'+item.icon+
          '.webp" alt="" width="24" height="24" loading="lazy"><span>'+item.text+'</span></span>'+
          (item.link??'')+'</li>').join('')+'</ul></section>';
    }
    function routeSeriesProgress(route){
      if(game.series.length>=route.cards)return '';
      const next=api.nextSeriesName?.();
      return '<div class="route-series-progress"><p><strong>Фабричные серии</strong> <b>'+game.series.length+' / '+route.cards+
        '</b></p>'+(next?'<small>Ближайшая · '+next+'</small>':'')+button('В альбом','route-album',0)+'</div>';
    }
    function routeImage(route){
      return '<img src="art/postcards/'+route.postcard+'.webp" alt="'+route.scene+'" width="1200" height="800">';
    }
    function routePictureControls(id,taken,pinned){
      const pinIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 3 6 6-3 1-3 4v3l-2 2-3.5-3.5L4 21l-1-1 5.5-5.5L5 11l2-2h3l4-3 1-3Z"/></svg>';
      const zoomIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.75"/><path d="m15 15 5 5M8 10.5h5m-2.5-2.5v5"/></svg>';
      const label=pinned?'Открепить рейс':'Закрепить рейс';
      const pin='<span class="route-picture-control route-picture-pin"><button type="button" class="route-art-button" data-winter-action="pin-route" data-key="'+id+
        '" aria-pressed="'+pinned+'" aria-label="'+label+' «'+routes[id].name+'»" aria-describedby="route-pin-tip-'+id+'">'+pinIcon+'</button>'+
        '<span class="route-art-tip" id="route-pin-tip-'+id+'" role="tooltip"><strong>'+label+'</strong>'+
        '<span>Груз закреплённого рейса виден в ателье.</span></span></span>';
      const zoom=taken?'<span class="route-picture-control route-picture-zoom"><button type="button" class="route-art-button" data-winter-action="open-postcard" data-key="'+id+
        '" aria-label="Увеличить открытку «'+routes[id].name+'»" aria-haspopup="dialog">'+zoomIcon+'</button>'+
        '<span class="route-art-tip" aria-hidden="true">Увеличить открытку</span></span>':'';
      return pin+zoom;
    }
    function routeCard(route,id){
      const taken=state.postcards.includes(id), canDepart=canBook(id);
      const planned=state.tripQueue.filter(route=>route===id).length;
      const receipt=state.routeRewards[id];
      const [minutes,xp]=route.reward;
      const cover=taken?routeImage(route):'<div class="route-sealed"><span class="route-lock" aria-hidden="true"></span><strong>Открытка закрыта</strong><small>Откроется после рейса</small></div>';
      const cargo='<ul class="illustrated-list route-cargo">'+route.cargo.map((need,i)=>{
        if(!need)return '';
        const recipe=recipes[i], have=state.crates[i];
        const shortage='Не хватает '+fmt(need-have)+' шт.';
        const amount=have<need?
          '<a href="#craft-set-'+i+'" data-winter-action="open-factory-recipe" data-key="'+i+'" data-route="'+id+'" class="item-row-value" title="'+shortage+'" aria-label="Собрать набор «'+recipe.name+'» · '+shortage+'">'+fmt(have)+' / '+fmt(need)+' · Собрать</a>':
          '<b class="item-row-value">'+fmt(need)+' шт.</b>';
        return '<li>'+factoryIcon(recipe,24)+'<span>'+recipe.name+'</span>'+amount+'</li>';
      }).join('')+'</ul>';
      const productionBonus=minutes===1?'1 минуту':minutes<5?minutes+' минуты':minutes+' минут';
      const partBonuses=taken?routePartBonuses(id).map(part=>parts[part].name+' · +20% к выпуску'):routeBonusChanges(id,false);
      const reward='<div class="route-reward-control"><button type="button" class="route-reward-button" data-winter-action="reward-preview" data-key="'+id+
        '" aria-label="Награда за рейс" title="Награда за рейс" aria-controls="route-reward-'+id+'" aria-expanded="'+(rewardPreview===id)+'" aria-describedby="route-reward-'+id+'">'+
        '<img src="art/events/gift.webp" width="21" height="21" alt=""></button>'+
        '<div class="route-reward'+(taken?' received':'')+'" id="route-reward-'+id+'"><b>Примерно '+api.giftLabel(estimatedRouteGifts(id))+'</b>'+
        '<span>'+productionBonus+' выпуска. Сумма рассчитывается при получении награды.</span>'+
        '<span>'+(receipt===null?'За первый рейс · открытка и взнос для общей ёлки'+experienceText(routeExperience(xp)):
          'Доставок · '+fmt(state.routeRuns[id])+' · за первый рейс получено '+api.giftLabel(receipt))+'</span>'+
        (partBonuses.length?'<span class="route-workshop-bonus">'+(taken?'Действует постоянно · ':'После первого рейса · ')+partBonuses.join(' · ')+'</span>':'')+'</div></div>';
      const buttons=(planned?'<p class="route-current">В очереди · '+planned+'</p>':'')+
        button(state.trip?'В очередь':taken?'Отправить повторно':'Отправить экспресс','depart',id,!canDepart);
      const pinned=state.pinnedRoute===id;
      const stamp=game.events?.stamps.includes(id)?
        '<span class="route-picture-stamp" tabindex="0" role="img" aria-label="Штамп «Северное сияние»" title="Штамп «Северное сияние»">'+
        '<img src="art/events/aurora-seal.webp" width="22" height="22" alt=""></span>':'';
      const footer=buttons+(taken&&receipt===null?button('Забрать первую награду','route-reward',id):'');
      return '<article class="winter-card route-card'+(taken?' route-unlocked':'')+(pinned?' route-pinned':'')+'" id="rail-stop-'+id+'"><div class="route-cover">'+cover+
        '<div class="route-picture-tools">'+routePictureControls(id,taken,pinned)+reward+stamp+'</div></div><div class="route-card-body">'+
        '<div class="route-card-head"><span class="route-card-marker" aria-hidden="true">'+routeMarker(id)+'</span><h3 tabindex="-1">'+route.name+'</h3><div class="route-time-wrap"><time tabindex="0" datetime="PT'+route.seconds+'S" aria-describedby="rail-time-'+id+'">'+clock(route.seconds)+'</time>'+
        '<span class="route-time-tip" id="rail-time-'+id+'" role="tooltip">Время в пути · '+clock(route.seconds)+'</span></div></div>'+
        '<p class="route-place">'+route.place+'</p>'+routeSeriesProgress(route)+
        '<h4>Груз для рейса</h4>'+cargo+routeRequirements(id,taken)+
        (canDepart&&state.pinnedRoute!==id?pinnedWarning(route.cargo.flatMap((count,recipe)=>count?[['crates',recipe,count]]:[])):'')+
        '<div class="route-footer">'+footer+'</div></div></article>';
    }
    function railMap(){
      const unlocked=state.postcards.length;
      const track=routes.slice(1).map((route,i)=>{
        const id=i+1;
        const [x1,y1]=routes[route.from??i].pin,[x2,y2]=route.pin,mid=(x1+x2)/2;
        const status=state.arrivedTrips.includes(id)?'track-visited':state.trip?.id===id?'track-active':
          state.postcards.includes(id)?'track-visited':'';
        const branch=route.from===undefined?'':' track-branch';
        return '<path class="'+status+branch+'" d="M '+x1+' '+y1+' C '+mid+' '+y1+' '+mid+' '+y2+' '+x2+' '+y2+'" vector-effect="non-scaling-stroke"/>';
      }).join('');
      const stops=routeOrder.map(id=>{
        const route=routes[id];
        const complete=state.postcards.includes(id), arrived=state.arrivedTrips.includes(id);
        const underway=!arrived&&state.trip?.id===id, marker=routeMarker(id);
        const status=(route.from===undefined?'':'дополнительный маршрут · ')+(arrived?'прибыл':underway?'в пути':
          state.tripQueue.includes(id)?'в очереди':complete?'открытка получена':'открытка закрыта');
        const classes=(underway?' in-transit':arrived||complete?' visited':'')+(route.from===undefined?'':' is-branch');
        const current=arrived?'Прибыл':underway?'В пути':'';
        const label='Рейс '+marker+' · '+route.name+' · '+clock(route.seconds)+' · '+status;
        return {pin:'<button type="button" class="rail-pin'+classes+'" style="--pin-x:'+route.pin[0]+'%;--pin-y:'+route.pin[1]+'%" data-winter-action="jump-route" data-key="'+id+'" aria-label="'+label+'">'+marker+'</button>',
          legend:'<li><button type="button" class="rail-stop'+classes+'" data-winter-action="jump-route" data-key="'+id+'" aria-label="'+label+'"><span aria-hidden="true">'+marker+'</span><b class="rail-stop-copy">'+route.name+
          (current?'<small class="rail-stop-status">'+current+'</small>':'')+'</b><time datetime="PT'+route.seconds+'S">'+clock(route.seconds)+'</time></button></li>'};
      });
      return '<section class="rail-map" aria-labelledby="rail-map-title"><header><h3 id="rail-map-title">Карта экспресса</h3><span>Открытки <b>'+unlocked+' / '+routes.length+'</b></span></header>'+
        '<div class="rail-introduction"><blockquote>По заснеженным рельсам i-dle везут Неверлендам подарки, а с каждой остановки домой летит открытка</blockquote>'+
        '<p>Собери наборы и отправь экспресс. Пока один рейс в пути, другие можно добавить в очередь. Их груз сразу откладывается, а следующий рейс уезжает по прибытии предыдущего, даже если игра закрыта.</p></div>'+
        '<div class="rail-map-art"><img src="art/express-map.webp" alt="Карта заснеженных городов, бухт и горных остановок экспресса" width="1440" height="720">'+
        '<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="rail-track" aria-hidden="true">'+track+'</svg>'+stops.map(stop=>stop.pin).join('')+'</div>'+
        '<ol class="rail-stops" aria-label="Остановки экспресса">'+stops.map(stop=>stop.legend).join('')+'</ol></section>';
    }
    function showMap(){
      if(!hasExpress())return '';
      const trip=state.trip;
      const transit=trip?card(routes[trip.id].name,
        '<figure class="rail-journey" role="img" aria-label="Праздничный экспресс везёт участниц i-dle через заснеженный город">'+
        '<img class="journey-landscape" src="art/rail-landscape.webp" alt=""><img class="journey-engine" src="art/rail-train.webp" alt="">'+
        '<span class="journey-snow" aria-hidden="true"></span></figure>'+
        '<p id="trip-time" tabindex="-1"></p>'+
        progress(0,routes[trip.id].seconds,'Рейс в пути'),'','winter-transit'):'';
      const arrived=state.arrivedTrips.length?'<section class="winter-card rail-arrivals"><h3>Прибывшие рейсы</h3><ol>'+
        state.arrivedTrips.map((id,index)=>'<li><div><span>'+routes[id].name+'</span>'+
          (!index?button(state.postcards.includes(id)?'Забрать подарки':'Забрать открытку и награду','arrive',id):'')+
          '</div></li>').join('')+'</ol></section>':'';
      const queue=state.tripQueue.length?'<section class="winter-card rail-queue"><h3>Очередь рейсов</h3><ol>'+
        state.tripQueue.map((id,index)=>'<li><div><span>'+routes[id].name+'</span>'+
          (canCancelTrip(index)?button('Убрать из очереди','cancel-trip',index):'<small>Нужен следующему рейсу</small>')+
          '</div></li>').join('')+'</ol></section>':'';
      const operations='<div class="rail-operations" id="rail-operations" tabindex="-1">'+arrived+transit+queue+
        (railSpaces()<=0?'<p class="winter-small">Все места заняты. Забери награду за прибывший рейс или освободи место в очереди.</p>':'')+'</div>';
      return operations+railMap()+
        '<div class="winter-section-head rail-section-head"><h3>Большие поставки экспресса</h3><button class="winter-button rail-factory-link" type="button" data-winter-action="open-factory" data-key="0"><span aria-hidden="true">✦</span> Собрать подарочные наборы</button></div>'+
        '<div class="route-grid">'+routeOrder.map(id=>routeCard(routes[id],id)).join('')+'</div>';
    }
    function toyRouteProgress(){
      const candidates=routeOrder.filter(id=>!state.postcards.includes(id)&&routes[id].cargo.some((need,recipe)=>
        need>state.crates[recipe]&&recipeCosts(recipe,game)[3]>0));
      const id=candidates.find(id=>routeIsUnlocked(id,game))??candidates[0];
      if(id===undefined)return '';
      const required=routes[id].cargo.reduce((sum,need,recipe)=>
        sum+Math.max(0,need-state.crates[recipe])*recipeCosts(recipe,game)[3],0);
      const short=Math.max(0,required-state.parts[3]);
      return 'Рейс «'+routes[id].name+'» · '+(short?'ещё '+fmt(short)+' игрушек для груза.':'игрушек для груза хватает.');
    }
    function partLink(id){
      const game=partGames[id], [line]=parts[id].lines;
      return api.line(line)?
        button(game.name,'open-game',game.screen):'';
    }
    function factoryPart(part,id){
      const label='part-source-'+id;
      const {base,advanced,power,cycle}=partProduction(id);
      const rate=power?partRateLabel(power*60/cycle)+' шт./мин · в среднем 1 шт. за '+partRateLabel(cycle/power)+' сек.':
        '0 шт./мин · купи подходящий станок';
      const names=part.lines.map(api.line);
      const sources=names.map((name,i)=>name?'<span>'+name+' · '+fmt(i===0?base:advanced)+' шт.</span>':'').join('');
      const hidden=names.includes(null)?'<span>Другие источники появятся после открытия линий.</span>':'';
      const schedule=names[0]?'<span>Обычный станок делает 1 шт. за '+cycle+' сек.'+
        (names[1]?' Продвинутый работает втрое быстрее.':'')+
        (bowBoost('parts')>1?' Активный бант ускоряет выпуск в '+bowBoost('parts')+' раза.':'')+'</span>':'';
      const wait=state.parts[id]>=9999?'Склад заполнен.':power?'Следующий выпуск через '+Math.max(1,Math.ceil((cycle-state.work[id])/power))+' сек.':'';
      return '<li>'+factoryIcon(part,72)+'<div><span class="part-source-name">'+part.name+
        '</span><strong>'+fmt(state.parts[id])+' шт.</strong></div>'+
        '<div class="part-info-wrap"><button type="button" class="part-info" id="part-info-'+id+'" aria-label="Станки и скорость выпуска: '+part.name.toLowerCase()+'" aria-describedby="'+label+'">i</button>'+
        '<div class="part-info-tip" id="'+label+'" role="tooltip"><b>За '+part.name.toLowerCase()+' отвечает '+members[id]+'.</b>'+
        sources+hidden+'<b class="part-speed">'+rate+'</b>'+(wait?'<span>'+wait+'</span>':'')+schedule+'</div></div></li>';
    }
    function factoryRecipe(recipe,id,routeSet=null){
      const capacity=craftCapacity(id,game);
      const order=state.resident?.nextAt===null?residentOrders[state.resident.id]:null;
      const delivery=order?residentCargo(order).find(([kind,item])=>kind==='crates'&&item===id):null;
      const missingForRoute=routeSet?.missing??0;
      const toCraft=routeSet?.craftable??0;
      const routeButton=missingForRoute?button(toCraft?'Собрать для рейса · '+fmt(toCraft)+' шт.':'Собрать для рейса','craft-route',id,!toCraft):'';
      const routeStatus=routeSet?'<p class="factory-set-progress">Для рейса <b>'+fmt(routeSet.have)+' / '+fmt(routeSet.need)+'</b>'+
        (missingForRoute?' · осталось '+fmt(missingForRoute)+' шт. · можно собрать '+fmt(toCraft):' · собрано ✓')+'</p>':'';
      const count=missingForRoute||Math.max(1,(delivery?.[2]??0)-state.crates[id]);
      const cost=recipeCosts(id,game);
      const components=cost.map((needed,i)=>{
        if(!recipe.parts[i])return '';
        const total=needed*count, missing=state.parts[i]<total;
        const saved=(recipe.parts[i]-needed)*count;
        const discount=needed===0?WorkshopBoosts.recipeLink(id,i,game.boosts):null;
        const note=needed===0?'<small class="craft-waiver-note">'+
          (discount?'Улучшение «'+discount.name+'»':'Бонус за «Раскрой Миён»')+' · −'+fmt(recipe.parts[i])+' шт. за набор</small>':
          missing&&missingForRoute?'<small class="craft-part-shortage">Не хватает '+fmt(total-state.parts[i])+' шт.</small>':'';
        const amount=needed?'<b class="item-row-value"'+(saved?' title="Улучшения экономят '+fmt(saved)+' шт."':'')+'>'+fmt(total)+' шт.</b>':
          '<span class="item-row-value is-waived">Без расхода</span>';
        return '<li class="'+(missing?'missing':'enough')+'">'+factoryIcon(parts[i],24)+'<div>'+parts[i].name+note+'</div>'+amount+
          (missing?partLink(i):'')+'</li>';
      }).join('');
      const destination=recipe.description?routeOrder.find(route=>routes[route].cargo[id]>0):undefined;
      const route=routes[destination];
      const destinationLabel=route?route.name+' · '+clock(route.seconds):'';
      const destinationLink=route&&hasExpress()?'<a href="#rail-stop-'+destination+'" data-winter-action="open-rail-route" data-key="'+destination+'">'+destinationLabel+'</a>':destinationLabel;
      const hint=recipe.description?'<p class="craft-description">'+recipe.description+
        (destinationLabel?'<span>'+destinationLink+'</span>':'')+'</p>':'';
      return '<article class="winter-card craft-card'+(routeSet?' craft-card-for-route':'')+'" id="craft-set-'+id+'" style="--recipe-tint:'+recipe.color+'">'+
        '<div class="craft-card-head">'+factoryIcon(recipe,192)+'<div><h3 tabindex="-1">'+recipe.name+'</h3>'+
        '<p class="craft-stock">На складе <strong>'+fmt(state.crates[id])+' шт.</strong></p></div></div>'+routeStatus+hint+
        '<h4>'+(missingForRoute?'Детали на оставшиеся наборы':count===1?'На один набор':'Для заказа · '+fmt(count)+' наб.')+
        '</h4>'+(id===3?'<p class="winter-small">Полуночный набор можно отправить под общую ёлку как взнос мастерской.</p>':'')+'<ul class="illustrated-list craft-recipe">'+components+'</ul>'+routeButton+'<div class="craft-buttons">'+
        button('Собрать набор','craft',id,!capacity)+button('×10','craft-10',id,capacity<10)+
        button('Всё <small>'+fmt(capacity)+'</small>','craft-all',id,!capacity)+'</div></article>';
    }
    function materialHint(part,missing){
      const {power,cycle}=partProduction(part);
      const line=parts[part].lines[0];
      const wait=power?Math.max(1,Math.ceil((missing*cycle-state.work[part])/power)):0;
      const daily=dailyPartReward(part);
      const timing=' '+shortDuration(wait);
      return {text:parts[part].name+' · не хватает '+fmt(missing)+(power?' · станки'+timing:' · нужен станок «'+api.lineName(line)+'»'),
        line,screen:partGames[part].screen,power,gameAvailable:Boolean(game.owned[line]),daily};
    }
    function shortDuration(wait){
      return wait>=3600?'≈ '+partRateLabel(wait/3600)+' ч':wait>=60?'≈ '+fmt(Math.ceil(wait/60))+' мин':'≈ '+fmt(Math.max(1,wait))+' с';
    }
    function dailyPartReward(part){
      const today=WorkshopCalendar.day();
      if(part===0&&game.owned[WorkshopPuzzles.paperLine]&&state.games.miyeon.day!==today)
        return 'Раскрой дня · +'+WorkshopPuzzles.paperDailyReward+' коробок';
      if(part===1&&game.owned[MoonKnots.line]&&state.games.moon.best.filter(Boolean).length>=4&&state.games.moon.daily?.day!==today)
        return 'Узор дня · +'+MoonKnots.dailyReward+' лент';
      return '';
    }
    function factoryBatchMarkup(id,cargo){
      if(!cargo?.missingSets.length)return '';
      if(batchRoute!==id){
        batchRoute=id;
        batchPriority=null;
      }
      const {items,spent}=routeBatch(id,game,batchPriority);
      const priority=cargo.missingSets.length<2?'':'<div class="factory-batch-priority" role="group" aria-label="Какой набор собрать первым">'+
        '<b>Какой набор собрать первым</b>'+cargo.missingSets.map(set=>
          '<button type="button" class="winter-button" data-winter-action="craft-priority" data-key="'+set.recipe+
          '" aria-pressed="'+(batchPriority===set.recipe)+'">'+set.name+'</button>').join('')+'</div>';
      const preview=items.length?'<p><b>Получится</b> · '+items.map(item=>item.name+' ×'+fmt(item.count)).join(' · ')+'</p>'+
        '<p><b>Уйдёт деталей</b> · '+spent.flatMap((count,part)=>count?[parts[part].name.toLowerCase()+' '+fmt(count)]:[]).join(' · ')+'</p>':
        '<p>Пока не хватает деталей даже на один набор.</p>';
      return '<div class="factory-batch">'+priority+preview+button('Собрать всё для рейса','craft-route-batch',id,!items.length)+'</div>';
    }
    function factoryMarkup(){
      const queued=parts.flatMap((part,id)=>state.partRewards[id]?'<li><span>'+part.name+' · '+fmt(state.partRewards[id])+
        ' к получению</span>'+button('Забрать','claim-part',id,state.parts[id]>=9999)+'</li>':[]);
      const rewards=queued.length?'<section class="factory-rewards"><h3>Ожидают места на складе</h3><ul>'+queued.join('')+'</ul></section>':'';
      const id=factoryRouteFor(factoryRoute,state);
      const cargo=id===null?null:routeCargoPlan(id,game);
      const source=state.pinnedRoute===id?'Закреплённый рейс':'Груз для рейса';
      const switchToPin=state.pinnedRoute!==null&&state.pinnedRoute!==id?
        button('К закреплённому грузу','open-factory',0):'';
      const materials=cargo?.missingParts.length?'<div class="factory-route-parts"><strong>Не хватает на весь груз</strong><ul>'+
        cargo.missingParts.map(({part,missing})=>{
          const hint=materialHint(part,missing);
          return '<li><span>'+hint.text+'</span><div>'+
            (!hint.power?button('К линии','route-line',hint.line):'')+
            (hint.daily?button(hint.daily,'open-daily',hint.screen):
              hint.gameAvailable?button('К мини-игре','open-game',hint.screen):'')+'</div></li>';
        }).join('')+'</ul></div>':'';
      const status=cargo&&!cargo.missingSets.length?'Все наборы для рейса собраны.':
        cargo&&!cargo.missingParts.length?'Деталей на весь груз хватает.':'';
      const routeHeader=id===null?'':'<section class="factory-route" aria-labelledby="factory-route-title">'+
        '<div class="winter-section-head"><div><p>'+source+'</p><h3 id="factory-route-title">'+routes[id].name+'</h3></div>'+
        '<div class="factory-route-links">'+button('К рейсу','open-rail-route',id)+switchToPin+'</div></div>'+
        (status?'<p class="factory-route-status">'+status+'</p>':'')+factoryBatchMarkup(id,cargo)+materials+'</section>';
      const routeSets=cargo?.sets??[];
      const routeRecipes=routeSets.length?'<h3 class="winter-subtitle">Наборы для рейса</h3><div class="winter-grid craft-grid">'+
        routeSets.map(set=>factoryRecipe(recipes[set.recipe],set.recipe,set)).join('')+'</div>':'';
      const otherRecipes=recipes.map((recipe,recipeId)=>routeSets.some(set=>set.recipe===recipeId)?'':factoryRecipe(recipe,recipeId)).join('');
      const stock='<section class="parts-section"><h3>Детали на складе</h3><ul class="parts-sources">'+parts.map(factoryPart).join('')+'</ul></section>';
      const welcome='<div class="factory-welcome">'+
        still('assembly','Все пять участниц i-dle собирают новогодние подарки за общим столом')+
        '<div><p>Получай детали на станках и в мини-играх. Собирай из них подарочные наборы для рейсов, заказов жителей и заказа недели.</p>'+
        '<p>Можно собрать один набор или сразу десять. Кнопка «Всё» соберёт столько, на сколько хватит деталей.</p></div></div>';
      return welcome+stock+rewards+routeHeader+routeRecipes+
        '<h3 class="winter-subtitle">'+(routeSets.length?'Остальные подарочные наборы':'Подарочные наборы')+
        '</h3><div class="winter-grid craft-grid">'+otherRecipes+'</div>';
    }
    function letterMarkup(id){
      const reply=replies[id];
      return '<article class="reply-paper" style="--reply:'+colors[[1,3,4,2,0][letterTheme(id)]]+'">'+
        '<img class="reply-illustration" src="art/letters/'+reply.art+'.webp" width="900" height="600" alt="'+escapeText(reply.alt)+'">'+
        '<div class="reply-copy"><div class="reply-body">'+reply.body.split('\n\n').map(paragraph=>'<p>'+escapeText(paragraph)+'</p>').join('')+'</div>'+
        '<footer class="reply-signature"><p>'+escapeText(reply.from)+'</p>'+
        '<a href="https://t.me/'+reply.channel+'" target="_blank" rel="noopener noreferrer">Telegram · @'+reply.channel+'</a></footer></div></article>';
    }
    function renderDetail(){
      if(!detailDialog.open)return;
      const [type,raw]=detailMode.split(':');
      const id=Number(raw);
      const stamp=game.events?.stamps.includes(id)?
        '<span class="postcard-stamp" role="img" aria-label="Почтовый штамп «Северное сияние»"><span aria-hidden="true">Северное<br>сияние</span></span>':'';
      const html=type==='letter'?letterMarkup(id):
        '<figure class="route-postcard">'+routeImage(routes[id])+'<figcaption><span>'+routes[id].place+'</span>'+stamp+
        '</figcaption></figure>';
      if(html===detailKey)return;
      detailKey=html;
      detailContent.innerHTML=html;
    }
    function openDetail(type,id=0){
      detailMode=type+':'+id;
      detailKey='';
      detailTrigger=document.activeElement;
      detailMessage.hidden=true;
      document.getElementById('winter-detail-title').textContent=type==='letter'?replies[id].title:routes[id].name;
      detailDialog.showModal();
      detailContent.scrollTop=0;
      renderDetail();
      document.getElementById('winter-detail-close').focus();
    }
    function projectMarkup(project,id){
      const episode=episodes[project.index];
      const target=project.step===0?episode.goal*2:episode.clicks+25;
      if(project.step===2){
        const recipe=recipes[episode.cargo];
        return '<p>3. Отправь набор «'+recipe.name+'».</p>'+
          button('Отправить и забрать награду','contract',id,state.crates[episode.cargo]<1);
      }
      const label=project.step===0?'1. Сделай детали категории «'+parts[episode.member].name+'».':'2. Упакуй подарки вручную.';
      return '<p>'+label+'</p>'+progress(project.progress,target,label)+pill(statusText(project.progress,target))+
        button('Завершить этап','contract',id,project.progress<target);
    }
    function weeklyTier(){
      return game.owned[17]?4:game.owned[10]?3:game.owned[5]?2:game.owned[2]?1:0;
    }
    function weeklySpec(current,tier,choice,savedBonus){
      const limits=weeklyTiers[tier];
      const member=tier===0?(current+choice)%2:(current+choice*2)%(tier===1?3:5);
      const line=parts[member].lines[tier>=3?1:0];
      const recipe=tier<2?0:tier>=4&&choice===1?3:episodes[member].cargo;
      return {member,line,recipe,parts:limits.parts[choice],sets:limits.sets[choice],copies:limits.copies,
        clicks:limits.clicks,xp:limits.xp[choice],bonus:savedBonus??limits.bonus[choice]};
    }
    function weeklyGoals(spec,choice,active){
      const produced=active?.produced??0;
      const clicks=active?Math.max(0,game.clicks-active.clickStart):0;
      const lineName=api.line(spec.line);
      const component=parts[spec.member], recipe=recipes[spec.recipe];
      return [
        choice===0?{title:'Линия «'+api.lineName(spec.line)+'»',
          icon:lineName?'lines/line-'+spec.line:'events/lever',need:spec.copies,value:game.owned[spec.line],unit:'станков',
          action:button('К линии','route-line',spec.line)}:
          {title:'Упаковать подарки вручную',icon:wrappedGiftIcon,need:spec.clicks,value:clicks,unit:'кликов',
            note:active?'Считаются клики после принятия заказа':''},
        {title:'Произвести детали · '+component.name.toLowerCase(),icon:'factory/'+component.image,need:spec.parts,
          value:Math.min(produced,state.parts[spec.member]),unit:'шт.',
          note:active?'С начала заказа произведено '+fmt(produced)+' · на складе '+fmt(state.parts[spec.member]):
            'После принятия заказа. Детали понадобятся при сдаче.',
          action:partLink(spec.member)},
        {title:'Подготовить наборы «'+recipe.name+'»',icon:'factory/'+recipe.image,need:spec.sets,value:state.crates[spec.recipe],unit:'шт.',
          action:button('В ателье','open-factory-recipe',spec.recipe)}
      ];
    }
    function pinnedWarningText(cargo){
      const lost=pinnedCargoLoss(game,cargo);
      return lost.length?'Для «'+routes[state.pinnedRoute].name+'» понадобится ещё: '+
        lost.map(({name,lost})=>name.toLowerCase()+' ×'+fmt(lost)).join(' · '):'';
    }
    function pinnedWarning(cargo){
      const text=pinnedWarningText(cargo);
      return text?'<p class="pinned-cargo-warning">'+text+'</p>':'';
    }
    function weeklyCard(current,tier,choice,active,{done=false,record}={}){
      const spec=weeklySpec(current,tier,choice,record?.bonus??active?.bonus);
      const xp=done?record?.xp??spec.xp:availableExperience(state,spec.member,spec.xp);
      const objectives=weeklyGoals(spec,choice,active);
      const completed=objectives.filter(goal=>goal.value>=goal.need).length;
      const ready=completed===objectives.length;
      const goals=done?'':objectives.map(goal=>{
        const complete=Boolean(active&&goal.value>=goal.need);
        const count=fmt(goal.need)+' '+goal.unit;
        const action=active&&!complete?goal.action:'';
        return '<li'+(complete?' class="goal-ready"':'')+'>'+itemIcon(goal.icon,36)+'<strong>'+goal.title+'</strong>'+
          '<span class="item-row-value">'+(complete?'<span class="order-check" role="img" aria-label="Выполнено">✓</span> ':'')+
          (active?fmt(Math.min(goal.value,goal.need))+' / ':'')+count+'</span>'+
          (active?progress(Math.min(goal.value,goal.need),goal.need,goal.title):'')+
          (goal.note||action?'<div class="order-goal-details">'+(goal.note?'<small>'+goal.note+'</small>':'')+
            (action??'')+'</div>':'')+'</li>';
      }).join('');
      const prizes='<section class="weekly-rewards" aria-label="Награда"><strong>Награда</strong><ul class="weekly-prizes">'+
        '<li>'+itemIcon(wrappedGiftIcon,34)+'<b>+'+spec.bonus+'%</b><span>К базовому клику навсегда</span></li>'+
        '<li>'+factoryIcon(parts[spec.member],34)+'<b>'+(xp?'+'+xp:'Максимум')+'</b><span>Опыт · '+members[spec.member]+'</span></li>'+
        '</ul></section>';
      const status=done?'<span class="order-status is-complete">✓ Заказ сдан</span>':
        active?'<span class="order-status'+(ready?' is-complete':'')+'">'+
          (ready?'Можно сдать':'Выполнено '+completed+' из '+objectives.length)+'</span>':'';
      return '<article class="winter-card weekly-order'+(done?' weekly-completed':'')+'">'+
        '<img class="weekly-story-art" src="art/orders/weekly-cases/'+spec.member+'.webp" width="623" height="414" alt="" loading="lazy">'+
        '<header class="order-card-head weekly-order-head"><div><h4>'+weeklyNames[spec.member]+'</h4><p>'+members[spec.member]+'</p></div>'+status+'</header>'+
        (goals?'<ol class="illustrated-list weekly-goals">'+goals+'</ol>':'')+prizes+
        (done?'':active?'<p class="weekly-deduction">При сдаче спишутся детали и наборы.</p>'+pinnedWarning([['parts',spec.member,spec.parts],['crates',spec.recipe,spec.sets]])+button('Сдать заказ и забрать награду','weekly-submit',choice,!ready):
          button('Выбрать этот заказ','weekly-start',choice))+'</article>';
    }
    function orderHero(id,kind,title,description,details){
      return '<header class="orders-hero orders-hero-'+kind+'">'+
        '<img src="art/orders/'+kind+'.webp" width="1000" height="400" alt="">'+
        '<div class="orders-hero-copy"><h3 id="'+id+'" tabindex="-1">'+title+'</h3><p>'+description+'</p>'+
        '<div class="orders-hero-meta">'+details+'</div></div></header>';
    }
    function showContract(){
      const current=week();
      displayedContractWeek=current;
      const active=state.weekly?.week===current?state.weekly:null;
      const legacy=state.contract;
      const done=state.contractWeeks.includes(current);
      const expiry=weekEndFormat.format(chapterStart+(current+1)*604800000);
      const tier=active?.tier??weeklyTier();
      const legacyMarkup=legacy?card('Ранее принятый заказ · '+members[legacy.index],projectMarkup(legacy,legacy.week)+
        '<p class="winter-small">Заказ перенесён из прежней версии'+memberExperienceText(legacy.index,availableExperience(state,legacy.index,22))+(legacy.week===current?' · +50% к базовому клику навсегда':'')+'.</p>', '', 'winter-feature') : '';
      const record=done?state.weeklyHistory.find(entry=>entry.week===current):null;
      const orders=active?weeklyCard(current,tier,active.choice,active,{done,record}):done?
        record&&record.legacy===undefined?weeklyCard(current,record.tier,record.choice,null,{done,record}):
          '<p class="order-status is-complete">✓ Заказ этой недели сдан</p>':
        legacy?.week===current?'':'<div class="weekly-options">'+[0,1].map(choice=>weeklyCard(current,tier,choice,null)).join('')+'</div>';
      const description=done?'За выполненный заказ можно сделать взнос под общую ёлку.':
        active||legacy?.week===current?'Выполни задания до конца недели, чтобы навсегда усилить ручной клик.':
          'Выбери один из двух заказов и выполни три задания. Награда навсегда усилит ручной клик.';
      return orderHero('weekly-board-title','weekly','Заказ недели',description,
        '<span class="orders-hero-tag">Неделя '+fmt(current+1)+'</span>'+
        '<span>'+(done?'Следующая неделя с ':'До ')+expiry+' по Екатеринбургу</span>')+
        (state.weeklyClickPercent?'<p class="weekly-total">Бонус за заказы недели <strong>+'+fmt(state.weeklyClickPercent)+'% к базовому клику</strong></p>':'')+
        orders+legacyMarkup;
    }
    function residentReward(order){
      const base=Math.max(order.min,api.rate()*order.seconds);
      return Math.floor(Math.min(Number.MAX_SAFE_INTEGER,base*orderRewardBoost()));
    }
    const latestLetter=()=>state.letters.findLast(id=>!state.readLetters.includes(id));
    const residentWaiting=now=>state.resident?.nextAt>now;
    function residentReadiness(order){
      const cargo=residentCargo(order);
      const shortages=cargo.flatMap(([kind,id,count])=>count>state[kind][id]?
        [{kind,id,count:count-state[kind][id]}]:[]);
      if(!shortages.length)return 'Можно сдать сейчас';
      const needs=parts.map(()=>0);
      for(const [kind,id,count] of cargo)if(kind==='parts')needs[id]+=count;
      for(const {kind,id,count} of shortages){
        if(kind==='crates')recipeCosts(id,game).forEach((value,i)=>{needs[i]+=value*count;});
      }
      let wait=0;
      for(let part=0;part<parts.length;part++){
        const missing=needs[part]-state.parts[part];
        if(missing<=0)continue;
        const {power,cycle}=partProduction(part);
        if(!power)return 'Купить «'+api.lineName(parts[part].lines[0])+'»';
        wait=Math.max(wait,Math.ceil((missing*cycle-state.work[part])/power));
      }
      const first=shortages[0];
      const name=(first.kind==='parts'?parts:recipes)[first.id].name.toLowerCase();
      return 'Нужно: '+name+' ×'+fmt(first.count)+(shortages.length>1?' и ещё '+(shortages.length-1):'')+
        (wait?' · '+shortDuration(wait):' · в ателье');
    }
    function orderCargoList(cargo,showStock=false){
      const supplies=cargo.map(([kind,item,count])=>{
        const component=(kind==='parts'?parts:recipes)[item];
        const have=state[kind][item], missing=have<count;
        const getMore=!showStock||!missing?'':kind==='crates'?button('В ателье','open-factory-recipe',item):partLink(item);
        return '<li'+(showStock&&missing?' class="supply-missing"':'')+'>'+factoryIcon(component,36)+
          '<strong>'+component.name+'</strong><b class="item-row-value">'+fmt(count)+' шт.</b>'+
          (showStock?'<div class="resident-supply"><small>На складе '+fmt(have)+' / '+fmt(count)+'</small>'+getMore+'</div>':'')+'</li>';
      }).join('');
      return '<ul class="illustrated-list resident-cargo">'+supplies+'</ul>';
    }
    function residentCard(id,{active=false,alternate=false,canSwitch=false}={}){
      const order=residentOrders[id];
      const muted=alternate&&!choosingResident;
      const comparing=active||alternate;
      const cargo=residentCargo(order);
      const gifts=active?state.resident.gifts:residentReward(order);
      const xp=order.member===undefined?0:availableExperience(state,order.member,order.xp);
      const ready=residentReady(state,order);
      const reward='<p class="resident-pay">'+itemIcon(wrappedGiftIcon)+'<span><small>Награда за заказ</small><b>'+api.giftLabel(gifts)+'</b>'+
        (xp?'<small>+'+xp+' опыта · '+members[order.member]+'</small>':'')+'</span></p>';
      const supplies='<strong class="order-list-label">Что нужно собрать</strong>'+orderCargoList(cargo,active);
      const footer=active?(ready?pinnedWarning(cargo):'')+button('Сдать заказ жителей','resident-submit',id,!ready)+
        (canSwitch?button(choosingResident?'Оставить текущий':'Выбрать другой','resident-change',id):''):
        muted?'':button('Выбрать заказ','resident-start',id);
      return '<article class="winter-card resident-order'+(order.member!==undefined?' resident-special':'')+
        (active?' resident-active':muted?' resident-alternative':comparing?'':' resident-offer')+'">'+
        orderIllustration(id)+
        '<header class="order-card-head resident-card-head"><div><h4>'+order.title+'</h4><p>'+order.author+'</p></div>'+
        (active?'<span class="order-status'+(ready?' is-complete':'')+'">'+(ready?'Можно сдать':'Собери груз')+'</span>':
          muted?'<span class="order-status">Не принят</span>':ready?'<span class="order-status is-complete">Можно сдать</span>':'')+'</header>'+
        (order.member!==undefined?'<span class="resident-member" style="--resident-color:'+colors[order.member]+'">Поручение · '+members[order.member]+'</span>':'')+
        (comparing?orderRequest(order.text)+supplies+reward+footer:
          reward+supplies+footer+'<details class="resident-letter"><summary>Письмо от жителя</summary>'+orderRequest(order.text)+
          (ready?'':'<p class="resident-readiness">'+residentReadiness(order)+'</p>')+'</details>')+'</article>';
    }
    const orderIllustration=art=>'<img class="resident-story-art" src="art/orders/cases/'+art+'.webp" width="288" height="216" alt="" loading="lazy">';
    const orderRequest=text=>'<p class="resident-request">«'+text+'»</p>';
    const residentSideCard=(title,art,body,extra)=>'<article class="winter-card '+extra+'">'+orderIllustration(art)+'<h3>'+title+'</h3>'+body+'</article>';
    function residentEnvelope(id){
      return '<div class="resident-envelope">'+envelopeArt(replies[id])+
        '<div><h4>Пришло новогоднее письмо</h4><p>Поздравление уже в коллекции.</p>'+
        button('Открыть конверт','read-letter',id)+button('К письмам','open-letters',0)+'</div></div>';
    }
    const starterOrderAvailable=()=>!state.introOrder&&state.resident?.nextAt!==null&&state.games.miyeon.best.some(Boolean);
    function starterOrder(){
      const cargo=[['crates',0,1]];
      const ready=state.crates[0]>0;
      return '<section class="resident-board resident-training" aria-labelledby="resident-title">'+
        '<article class="winter-card intro-order"><img class="resident-story-art" src="art/orders/training-parcel.webp" '+
        'width="1200" height="800" alt="Лунная коробка с золотой лентой на столе зимней мастерской">'+
        '<div class="intro-order-copy"><header><h3 id="resident-title" tabindex="-1">Учебная посылка</h3>'+
        (ready?'<span class="order-status is-complete">Можно сдать</span>':'')+'</header>'+
        '<p>'+(ready?'Лунная коробка готова. Отправь её жителям, чтобы открыть остальные заказы.':
          'Собери одну лунную коробку в Подарочном ателье. После отправки откроются остальные заказы жителей.')+'</p>'+
        orderCargoList(cargo)+
        '<div class="intro-order-footer"><p class="resident-pay">'+itemIcon(wrappedGiftIcon)+
        '<span><small>Награда за посылку</small><b>'+api.giftLabel(250)+'</b></span></p>'+
        (ready?button('Сдать лунную коробку','intro-submit',0):button('Собрать лунную коробку','open-factory-recipe',0))+
        '</div>'+(ready?pinnedWarning(cargo):'')+'</div></article></section>';
    }
    function showOrders(){
      const navigation='<nav class="orders-nav" aria-label="Виды заказов">'+
        button(starterOrderAvailable()?'К учебной посылке':'К заказам жителей','jump-order',0)+button('К заказу недели','jump-order',1)+'</nav>';
      const weekly='<section class="weekly-board" aria-labelledby="weekly-board-title">'+showContract()+'</section>';
      if(starterOrderAvailable()){
        displayedResidentWait=residentWaiting(Date.now());
        return navigation+starterOrder()+weekly;
      }
      const accepted=state.resident;
      const active=accepted?.nextAt===null;
      const waiting=residentWaiting(Date.now());
      displayedResidentWait=waiting;
      const letter=latestLetter();
      const unread=letter!=null&&!state.readLetters.includes(letter);
      const mailTip=state.letters.length===replyIds.length?'Все поздравления собраны.':
        state.letters.length===0?'Первый заказ жителей · письмо гарантировано':
        state.residentLetterMisses>=2?'Следующее письмо гарантировано.':'Новое письмо · шанс 50%';
      const clockMarkup=waiting?'<span class="resident-clock">До новых заказов <b id="resident-countdown"></b></span>':
        '<span class="orders-hero-tag">'+(active?'Заказ принят':'Можно выбрать заказ')+'</span>';
      const offers=waiting?[]:residentOffers(game);
      const alternatives=active?offers.filter(id=>id!==accepted.id):[];
      const pane=active?'<div class="resident-chosen">'+residentCard(accepted.id,{active:true,canSwitch:alternatives.length>0})+
        alternatives.map(id=>residentCard(id,{alternate:true})).join('')+'</div>':
        waiting?'<div class="resident-completed"><span class="order-status is-complete">✓ Заказ сдан</span>'+
          '<strong>'+residentOrders[accepted.id].title+'</strong><span>Получено '+api.giftLabel(accepted.gifts)+'</span></div>':
        '<div class="resident-grid">'+offers.map(id=>residentCard(id)).join('')+'</div>';
      const quick=quickOrder(game,Date.now());
      const quickMarkup=quick?residentSideCard(quick.title,quick.art,pill('Короткий заказ на время ожидания')+orderRequest(quick.text)+orderCargoList(residentCargo(quick),true)+
        pinnedWarning(residentCargo(quick))+'<footer class="resident-pay"><span>'+itemIcon(wrappedGiftIcon)+'<b>'+api.giftLabel(residentReward(quick))+'</b></span>'+
        button('Сдать короткий заказ','resident-quick',0,!residentReady(state,quick))+'</footer>','resident-quick'):'';
      return navigation+'<section class="resident-board" aria-labelledby="resident-title">'+
        orderHero('resident-title','resident','Заказы жителей',
          waiting?'Жители готовят новые заказы.':active?
            'Собери груз и сдай заказ за подарки. Следующий заказ появится через 1 ч 30 мин.':
            'Выбери заказ и собери груз. За сдачу получишь подарки и можешь найти письмо.',
          clockMarkup+'<span>'+mailTip+'</span>')+
        pane+quickMarkup+(unread?residentEnvelope(letter):'')+'</section>'+weekly;
    }
    function showLetters(){
      return '<div class="winter-section-head"><h3>Письма от картонщиков · '+state.letters.length+' / '+replyIds.length+'</h3>'+
        button('К заказам жителей','open-orders',0)+'</div><div class="winter-grid letters-grid">'+replyIds.map(id=>{
        const reply=replies[id];
        const arrived=state.letters.includes(id), read=state.readLetters.includes(id);
        const label=read?'Прочитано':arrived?'Новое письмо':'Пока нет в коллекции';
        const status='<span class="letter-status" role="img" aria-label="'+label+'" title="'+label+'"><span aria-hidden="true">'+
          (read?'✓✓':arrived?'✦':'◌')+'</span></span>';
        const cover=read?'<img class="letter-preview" src="art/letters/'+reply.art+'.webp" width="900" height="600" alt="" loading="lazy">':
          envelopeArt(reply);
        return card(read?escapeText(reply.title):'Запечатанное письмо',cover+
          (read?'<p class="winter-letter">'+escapeText(reply.from)+'</p>'+button('Прочитать письмо','read-letter',id):
            arrived?button('Открыть конверт','read-letter',id):'<p class="winter-letter">Можно получить за заказ жителей.</p>'),
          status,'letter-card'+(read?' is-received':arrived?' is-unread':''));
      }).join('')+'</div>';
    }
    function live(now){
      if(!dialog.open)return;
      if(view==='contract'&&(week()!==displayedContractWeek||residentWaiting(now)!==displayedResidentWait)){
        schedule();
        refresh();
        return;
      }
      if(view==='contract'){
        const left=secondsLeft((state.resident?.nextAt??now)-now);
        const label=content.querySelector('#resident-countdown');
        const time=Math.floor(left/3600)+':'+String(Math.floor(left/60)%60).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
        if(label&&label.textContent!==time)label.textContent=time;
      }
      if(view==='map'&&state.trip){
        const trip=state.trip, route=routes[trip.id];
        const remaining=secondsLeft(trip.arrival-now);
        const scene=content.querySelector('.rail-journey');
        if(scene){
          const ratio=Math.min(1,Math.max(0,1-(trip.arrival-now)/(route.seconds*1000)));
          scene.style.setProperty('--journey-position',(ratio*46+2)+'%');
          scene.toggleAttribute('data-arrived',remaining===0);
        }
        const label=content.querySelector('#trip-time'), bar=content.querySelector('.winter-transit progress');
        const timing=remaining?'До прибытия · '+clock(remaining):'Экспресс прибыл';
        if(label&&label.textContent!==timing)label.textContent=timing;
        if(bar)bar.value=route.seconds-remaining;
      }
      if(view==='arcade')mini.live(now,content);
    }
    let animation=0;
    function animate(){
      if(!dialog.open)return;
      const now=Date.now();
      if(view==='map'&&state.trip?.arrival<=now&&advanceTrips(now))api.changed();
      else live(now);
      animation=requestAnimationFrame(animate);
    }
    function refresh(){
      if(!dialog.open||!refreshNeeded)return;
      if(view==='arcade'&&mini.isPaper()&&content.querySelector('.paper-layout.is-dragging'))return;
      refreshNeeded=false;
      const railTab=dialog.querySelector('[data-winter-view="map"]');
      railTab.disabled=!hasExpress();
      railTab.textContent=hasExpress()?'Рейсы':'Рейсы · Закрыто';
      const railRequirement='Рейсы откроются после покупки линии «'+api.lineName(5)+'» в разделе «Производство → Линии».';
      railTab.title=hasExpress()?'':railRequirement;
      if(lockNotice.textContent!==railRequirement)lockNotice.textContent=railRequirement;
      lockNotice.hidden=hasExpress()||view==='arcade';
      if(view==='map'&&!hasExpress()){
        view='contract';
        showViewLabels();
      }
      renderDetail();
      const views={map:showMap,factory:factoryMarkup,contract:showOrders,arcade:mini.markup,letters:showLetters};
      const html=views[view]();
      dialog.classList.toggle('is-arcade',view==='arcade');
      dialog.classList.toggle('is-garden',view==='arcade'&&mini.isGarden());
      dialog.classList.toggle('is-market',view==='arcade'&&mini.isMarket());
      dialog.classList.toggle('is-moon',view==='arcade'&&mini.isMoon());
      dialog.classList.toggle('is-rehearsal',view==='arcade'&&mini.isRhythm());
      if(html!==paintKey){
        paintKey=html;
        const focused=document.activeElement;
        const focusInside=content.contains(focused);
        const key=focusInside?focused.dataset.key:undefined;
        const action=focusInside?focused.dataset.winterAction:undefined;
        const focusId=focusInside?focused.id:'';
        const gardenScroll=content.querySelector('#garden-panel-scroll');
        const panel=gardenScroll?.dataset.panel;
        const scroll=gardenScroll?.scrollTop;
        const oldMoonPanel=content.querySelector('#moon-side-panel');
        if(oldMoonPanel?.clientHeight)moonScrollPositions.set(oldMoonPanel.dataset.panel,oldMoonPanel.scrollTop);
        const oldPlushAlbum=content.querySelector('#plush-album-scroll');
        if(oldPlushAlbum?.clientHeight)plushAlbumScroll=oldPlushAlbum.scrollTop;
        const oldWorkshopPanel=content.querySelector('[data-workshop-scroll]');
        if(oldWorkshopPanel?.clientHeight)workshopScrollPositions.set(oldWorkshopPanel.dataset.workshopScroll,oldWorkshopPanel.scrollTop);
        content.innerHTML=html;
        api.restoreHighlight(content);
        const newGardenScroll=content.querySelector('#garden-panel-scroll');
        if(panel==='0')gardenSeedScroll=scroll;
        if(newGardenScroll&&newGardenScroll.dataset.panel===panel)newGardenScroll.scrollTop=scroll;
        else if(newGardenScroll?.dataset.panel==='0')newGardenScroll.scrollTop=gardenSeedScroll;
        else if(newGardenScroll?.dataset.panel==='seed-info')newGardenScroll.scrollTop=0;
        const workshopPanel=content.querySelector('[data-workshop-scroll]');
        if(workshopPanel?.clientHeight){
          const savedScroll=workshopScrollPositions.get(workshopPanel.dataset.workshopScroll);
          workshopPanel.scrollTop=savedScroll??0;
          if(savedScroll===undefined){
            const activeCard=workshopPanel.querySelector('[aria-pressed=true]');
            if(activeCard){
              const hiddenHeight=activeCard.getBoundingClientRect().bottom-workshopPanel.getBoundingClientRect().bottom;
              if(hiddenHeight>0)workshopPanel.scrollTop=hiddenHeight+5;
            }
          }
        }
        const newPlushAlbum=content.querySelector('#plush-album-scroll');
        if(newPlushAlbum){
          newPlushAlbum.scrollTop=plushAlbumScroll??0;
          const currentCase=plushAlbumScroll===null?newPlushAlbum.querySelector('[aria-current=step]'):null;
          if(currentCase){
            const hiddenHeight=currentCase.getBoundingClientRect().bottom-newPlushAlbum.getBoundingClientRect().bottom;
            if(hiddenHeight>0)newPlushAlbum.scrollTop=hiddenHeight+5;
          }
        }
        const moonPanel=content.querySelector('#moon-side-panel');
        const selectedBow=action==='games-moon-collection'&&key!=null?
          moonPanel?.querySelector('[data-winter-action="games-moon-equip"][data-key="'+key+'"]'):null;
        if(moonPanel?.clientHeight){
          const savedScroll=moonScrollPositions.get(moonPanel.dataset.panel);
          moonPanel.scrollTop=savedScroll??0;
          const revealLevel=moonPanel.dataset.panel==='0'&&(savedScroll===undefined||action==='games-moon-level');
          const target=selectedBow||(revealLevel&&(
            moonPanel.querySelector('.moon-level[aria-pressed=true]')||moonPanel.querySelector('.moon-level:not(.is-done):enabled')));
          if(target){
            const panelBounds=moonPanel.getBoundingClientRect();
            const itemBounds=target.getBoundingClientRect();
            if(itemBounds.top<panelBounds.top)moonPanel.scrollTop+=itemBounds.top-panelBounds.top-4;
            else if(itemBounds.bottom>panelBounds.bottom)moonPanel.scrollTop+=itemBounds.bottom-panelBounds.bottom+4;
          }
        }
        if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
        else if(key!=null&&action){
          const next=content.querySelector('[data-winter-action="'+action+'"][data-key="'+key+'"]');
          if(view==='arcade'&&action==='games-moon-menu'){
            content.querySelector(key==='0'?'.moon-menu-back button':'.moon-mobile-menu')?.focus({preventScroll:true});
          }else if(selectedBow)selectedBow.focus({preventScroll:true});
          else if(action==='games-plush-story-back'||action==='games-plush-win-album')newPlushAlbum?.querySelector('[data-winter-action="games-plush-story"][data-key="'+key+'"]')?.focus();
          else if(next&&!next.disabled&&next.getClientRects().length)next.focus({preventScroll:true});
          else if(action==='games-plush-story')content.querySelector('#plush-story-title')?.focus({preventScroll:true});
          else if(view==='factory')content.querySelector('#craft-set-'+key+' h3')?.focus({preventScroll:true});
          else if(view==='arcade'&&action.startsWith('games-rhythm-'))content.querySelector('#rehearsal-title')?.focus({preventScroll:true});
          else if(['games-paper-level','games-paper-daily'].includes(action))content.querySelector('#paper-board-title')?.focus({preventScroll:true});
          else if(view==='arcade'&&/^games-(plush|paper)-/.test(action))content.querySelector('#workshop-puzzle-title')?.focus({preventScroll:true});
          else if(view==='arcade'&&action.startsWith('games-moon-'))content.querySelector('#moon-pattern-title, .moon-cabinet h3')?.focus({preventScroll:true});
          else if(view==='arcade'&&['games-plant','games-weed','games-move','games-remove','games-cancel-move','games-cancel-removal','games-confirm-removal','games-harvest','games-refill'].includes(action)){
            (content.querySelector('#garden-detail-title')||content.querySelector('#garden-plot-'+key))?.focus({preventScroll:true});
          }
        }
        live(Date.now());
      }
      showMiniIntroduction();
    }
    function changed(text=''){
      if(text)announce(text);
      schedule();
      api.changed();
    }
    function progressProject(project,id){
      const episode=episodes[project.index];
      if(project.step===2){
        if(!state.crates[episode.cargo])return;
        state.crates[episode.cargo]--;
        state.contract=null;
        const xp=grantExperience(state,episode.member,22);
        state.contractWeeks.push(id);
        const bonus=id===week()?50:0;
        state.weeklyClickPercent+=bonus;
        state.weeklyHistory.push({week:id,legacy:project.index,bonus,xp});
        changed('Большая смена завершена. Награда получена!');
      } else {
        const target=project.step===0?episode.goal*2:episode.clicks+25;
        if(project.progress<target)return;
        project.step++;
        project.progress=0;
        changed('Этап выполнен.');
      }
    }

    function act(action,id,routeId){
      if(action==='reward-preview'&&view==='map'&&routes[id]){
        rewardPreview=rewardPreview===id?null:id;
        schedule();
        refresh();
        return;
      }
      if(action==='jump-route'){
        const selector='#rail-stop-'+id;
        const stop=content.querySelector(selector);
        api.highlightTarget(content,selector);
        stop?.querySelector('h3').focus({preventScroll:true});
        stop?.scrollIntoView({block:'start'});
        return;
      }
      if(action==='jump-order'){
        const section=content.querySelector(id===1?'.weekly-board':'.resident-board');
        section?.querySelector('.orders-hero h3, .intro-order h3')?.focus({preventScroll:true});
        section?.scrollIntoView({block:'start'});
        return;
      }
      if(action==='open-rail-route'){
        if(hasExpress())openView('map',id);
        return;
      }
      api.settle();
      if(view==='arcade'&&action.startsWith('games-')){
        if(action==='games-screen')content.scrollTop=0;
        mini.act(action.slice(6),id);
        return;
      }
      if(action==='open-game'){openMiniGame(id);return;}
      if(action==='open-daily'){openDaily(id);return;}
      if(action==='route-line'||action==='route-station'||action==='route-album'){
        dialog.close();
        requestAnimationFrame(()=>{
          if(action==='route-album')api.openAlbum();
          else if(action==='route-station')api.stationAction(id)?.action();
          else api.openLine(id,true);
        });
        return;
      }
      if(action==='pin-route'&&routes[id]&&hasExpress()){
        if(state.pinnedRoute===id)unpinRoute();
        else{
          state.pinnedRoute=id;
          changed('Рейс «'+routes[id].name+'» закреплён. Наборы для него теперь вверху «Подарочного ателье».');
        }
      } else if(action==='open-orders'){
        selectView('contract');
        dialog.querySelector('[data-winter-view="contract"]').focus({preventScroll:true});
      } else if(action==='open-letters'){
        selectView('letters');
        dialog.querySelector('[data-winter-view="letters"]').focus({preventScroll:true});
      } else if(action==='open-factory'||action==='open-factory-recipe'){
        selectView('factory',routeId);
        if(action==='open-factory-recipe'){
          const selector='#craft-set-'+id;
          const recipe=content.querySelector(selector);
          api.highlightTarget(content,selector);
          recipe?.querySelector('h3').focus({preventScroll:true});
          recipe?.scrollIntoView({block:'nearest'});
        } else {
          api.highlightTarget(content,'.factory-welcome');
          dialog.querySelector('[data-winter-view="factory"]').focus({preventScroll:true});
        }
      } else if(action==='open-postcard'){
        if(hasExpress()&&state.postcards.includes(id))openDetail('postcard',id);
      } else if(action==='read-letter'){
        if(!state.letters.includes(id))return;
        openDetail('letter',id);
        if(!state.readLetters.includes(id)){
          state.readLetters.push(id);
          changed();
        }
      } else if(action==='claim-part'&&parts[id]&&state.partRewards[id]){
        const {granted}=rewardParts(id,0);
        changed(granted?parts[id].name+' · на склад +'+fmt(granted):'На складе пока нет места.');
      } else if(action==='craft-priority'){
        if(view!=='factory'||!recipes[id])return;
        batchPriority=batchPriority===id?null:id;
        schedule();
        refresh();
      } else if(action==='craft-route-batch'){
        const route=factoryRouteFor(factoryRoute,state);
        if(view!=='factory'||route!==id)return;
        const batch=routeBatch(route,game,batchPriority);
        if(!batch.items.length)return;
        subtract(state.parts,batch.spent);
        for(const {recipe,count} of batch.items)state.crates[recipe]+=count;
        changed('Собрано для рейса · '+batch.items.map(item=>item.name+' ×'+fmt(item.count)).join(' · ')+'.');
        api.highlightTarget(content,'.factory-route');
      } else if(action==='craft'||action==='craft-10'||action==='craft-all'||action==='craft-route'){
        const recipe=recipes[id];
        if(!recipe)return;
        const capacity=craftCapacity(id,game);
        const count=action==='craft-route'?Math.min(capacity,routeSetShortage(factoryRouteFor(factoryRoute,state),id,state)):
          action==='craft-all'?capacity:action==='craft-10'?10:1;
        if(!count||count>capacity)return;
        subtract(state.parts,recipeCosts(id,game),count);
        state.crates[id]+=count;
        changed('Собрано · «'+recipe.name+'» × '+fmt(count));
        api.highlightTarget(content,'#craft-set-'+id);
      } else if(action==='depart'){
        if(!hasExpress()||!validRoute(id)||!canBook(id))return;
        const queued=Boolean(state.trip);
        subtract(state.crates,routes[id].cargo);
        state.tripQueue.push(id);
        if(!queued)startNextTrip(Date.now());
        changed(queued?'Рейс «'+routes[id].name+'» добавлен в очередь. Груз отложен.':
          'Экспресс отправился. Он доедет, даже если закрыть игру.');
        if(!queued){
          content.querySelector('#trip-time')?.focus({preventScroll:true});
          content.querySelector('.winter-transit')?.scrollIntoView({block:'start'});
        }
      } else if(action==='cancel-trip'){
        const route=state.tripQueue[id];
        if(!validRoute(route)||!canCancelTrip(id))return;
        state.tripQueue.splice(id,1);
        routes[route].cargo.forEach((count,recipe)=>{state.crates[recipe]+=count;});
        changed('Рейс снят с очереди. Наборы возвращены на склад.');
      } else if(action==='arrive'){
        if(!hasExpress()||state.arrivedTrips[0]!==id)return;
        state.arrivedTrips.shift();
        const repeat=state.postcards.includes(id);
        if(state.pinnedRoute===id)state.pinnedRoute=null;
        if(!repeat)state.postcards.push(id);
        state.routeRuns[id]=Math.min(Number.MAX_SAFE_INTEGER,state.routeRuns[id]+1);
        if(id===finale&&!repeat)openDetail('postcard',id);
        changed((repeat?'Повторная доставка завершена. ':'Открытка «'+routes[id].name+'» получена. ')+grantRouteReward(id,!repeat,true));
        const next=content.querySelector('[data-winter-action="arrive"]');
        if(next)next.focus({preventScroll:true});
        else{
          const stop=document.getElementById('rail-stop-'+id);
          stop?.querySelector('h3').focus({preventScroll:true});
          stop?.scrollIntoView({block:'start'});
        }
      } else if(action==='route-reward'){
        if(!hasExpress()||!state.postcards.includes(id)||state.routeRewards[id]!==null)return;
        changed(grantRouteReward(id,true));
      } else if(action==='intro-submit'){
        if(!starterOrderAvailable()||!state.crates[0])return;
        state.crates[0]--;
        state.introOrder=true;
        api.earn(250);
        changed('Первая посылка отправлена · 250 подарков для мастерской.');
        content.querySelector('#resident-title')?.focus({preventScroll:true});
      } else if(action==='resident-change'){
        if(state.resident?.nextAt!==null)return;
        choosingResident=!choosingResident;
        schedule();
        refresh();
      } else if(action==='resident-start'){
        if(starterOrderAvailable()||residentWaiting(Date.now())||
          (state.resident?.nextAt===null&&(!choosingResident||state.resident.id===id)))return;
        const offers=residentOffers(game);
        if(!offers.includes(id))return;
        choosingResident=false;
        state.resident={id,gifts:residentReward(residentOrders[id]),nextAt:null,letter:null,offers};
        changed('Заказ принят. Собери всё по списку и сдай посылку.');
        content.querySelector('.resident-active [data-winter-action="resident-submit"]:not(:disabled), .resident-active [data-winter-action="resident-change"]')?.focus({preventScroll:true});
      } else if(action==='resident-quick'){
        const order=claimQuickOrder(game,Date.now());
        if(!order)return;
        const balance=game.balance;
        api.earn(residentReward(order));
        const letter=residentMail(state);
        changed('Короткий заказ сдан · +'+api.gifts(game.balance-balance)+'.'+
          (letter===null?'':' Пришло новое поздравление!'));
        if(letter!==null)content.querySelector('.resident-envelope button')?.focus({preventScroll:true});
      } else if(action==='resident-submit'){
        const accepted=state.resident, order=residentOrders[id];
        if(!order||accepted?.id!==id||accepted.nextAt!==null||!residentReady(state,order))return;
        for(const [kind,item,count] of residentCargo(order))state[kind][item]-=count;
        choosingResident=false;
        accepted.nextAt=Date.now()+residentDelay;
        state.residentRound++;
        state.introOrder=true;
        const balance=game.balance;
        api.earn(accepted.gifts);
        let xp=0;
        if(order.member!==undefined){
          if(!state.orders.includes(order.member))state.orders.push(order.member);
          xp=grantExperience(state,order.member,order.xp);
        }
        const letter=residentMail(state);
        accepted.letter=letter;
        changed('Заказ сдан · +'+api.gifts(game.balance-balance)+memberExperienceText(order.member,xp)+'.'+
          (letter===null?'':' Пришло новое поздравление!'));
        const envelope=content.querySelector('.resident-envelope');
        if(letter!==null&&envelope){
          content.querySelector('.resident-board')?.scrollIntoView({block:'start'});
          envelope.querySelector('button')?.focus({preventScroll:true});
        }
      } else if(action==='weekly-start'){
        const current=week();
        if((id!==0&&id!==1)||state.weekly?.week===current||state.contractWeeks.includes(current)||
          state.contract?.week===current)return;
        const tier=weeklyTier();
        state.weekly={week:current,choice:id,tier,bonus:weeklyTiers[tier].bonus[id],clickStart:game.clicks,produced:0};
        changed('Заказ принят. Все три задания можно выполнять одновременно.');
      } else if(action==='weekly-submit'){
        const active=state.weekly;
        if(!active||active.week!==week()||active.choice!==id||state.contractWeeks.includes(active.week))return;
        const spec=weeklySpec(active.week,active.tier,id,active.bonus);
        if(!weeklyGoals(spec,id,active).every(goal=>goal.value>=goal.need))return;
        state.parts[spec.member]-=spec.parts;
        state.crates[spec.recipe]-=spec.sets;
        state.contractWeeks.push(active.week);
        const xp=grantExperience(state,spec.member,spec.xp);
        state.weeklyHistory.push({week:active.week,tier:active.tier,choice:id,bonus:spec.bonus,xp});
        state.weeklyClickPercent+=spec.bonus;
        changed('Заказ сдан. Базовый клик +'+spec.bonus+'%'+memberExperienceText(spec.member,xp)+'.');
      } else if(action==='contract'){
        if(state.contract?.week===id)progressProject(state.contract,id);
      }
    }
    function showViewLabels(){
      dialog.querySelectorAll('[data-winter-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.winterView===view)));
    }
    function selectView(target,routeId=null){
      if(!tabs.some(([id])=>id===target)||target==='map'&&!hasExpress())target='contract';
      if(view==='arcade'&&target!=='arcade')mini.pauseRhythm();
      api.clearHighlight(content);
      view=target;
      rewardPreview=null;
      factoryRoute=target==='factory'&&routeId!==null&&routes[routeId]?routeId:null;
      announce('');
      showViewLabels();
      content.scrollTop=0;
      schedule();
      refresh();
      api.introduce(view);
    }
    const tabBar=document.getElementById('winter-tabs');
    tabBar.innerHTML=tabs.map(([id,name])=>'<button type="button" data-winter-view="'+id+'">'+name+'</button>').join('');
    tabBar.addEventListener('click',event=>{
      const trigger=event.target.closest('[data-winter-view]');
      if(trigger&&!trigger.disabled)selectView(trigger.dataset.winterView);
    });
    function onActivityClick(event){
      const trigger=event.target.closest('[data-winter-action]');
      if(trigger&&!trigger.disabled){
        if(trigger.dataset.winterAction==='reward-preview'&&event.detail>0&&event.pointerType!=='touch'&&matchMedia('(hover:hover)').matches)return;
        if(trigger.matches('a'))event.preventDefault();
        act(trigger.dataset.winterAction,Number(trigger.dataset.key),trigger.dataset.route===undefined?null:Number(trigger.dataset.route));
      }
    }
    content.addEventListener('click',onActivityClick);
    content.addEventListener('input',event=>{
      if(event.target.id==='rehearsal-volume')mini.rhythmVolume(event.target.valueAsNumber,false);
    });
    content.addEventListener('change',event=>{
      if(event.target.id==='rehearsal-volume'){
        mini.rhythmVolume(event.target.valueAsNumber);
        changed();
      }
    });
    detailContent.addEventListener('click',onActivityClick);
    dialog.addEventListener('click',event=>{
      if(rewardPreview!==null&&!event.target.closest('.route-reward-control')){
        rewardPreview=null;
        schedule();
        refresh();
      }
    });
    detailDialog.addEventListener('close',()=>{
      const [type,id]=detailMode.split(':');
      detailMode='';
      detailKey='';
      if(detailTrigger?.isConnected&&!detailTrigger.disabled)detailTrigger.focus({preventScroll:true});
      else (content.querySelector('[data-winter-action="'+(type==='letter'?'read-letter':'open-postcard')+'"][data-key="'+id+'"]')||
        dialog.querySelector('[data-winter-view][aria-pressed="true"]'))?.focus({preventScroll:true});
    });
    document.querySelectorAll('[data-open-winter]').forEach(button=>button.addEventListener('click',()=>{
      dialog.showModal();
      selectView(view);
      document.getElementById('winter-close').focus();
      animation=requestAnimationFrame(animate);
    }));
    dialog.addEventListener('close',()=>{
      if(introDialog.open)introDialog.close();
      api.clearHighlight(content);
      cancelAnimationFrame(animation);
      clearTimeout(toastTimer);
      toast.hidden=true;
      mini.pauseRhythm();
    });
    dialog.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&view==='map'&&rewardPreview!==null){
        event.preventDefault();
        rewardPreview=null;
        schedule();
        refresh();
        return;
      }
      if(view!=='arcade'||!mini.isRhythm()||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
      if(mini.rhythmKey(event.code))event.preventDefault();
    });
    function openView(target,id=-1,routeId=null){
      if(!dialog.open){
        dialog.showModal();
        cancelAnimationFrame(animation);
        animation=requestAnimationFrame(animate);
      }
      selectView(target,routeId);
      const anchor=target==='factory'?'#craft-set-'+id:target==='map'?
        id==='trip'?'#rail-operations':'#rail-stop-'+id:
        target==='contract'&&id==='resident'?'.resident-board':target==='contract'&&id==='weekly'?'.weekly-board':'';
      const item=anchor?content.querySelector(anchor):null;
      if(item){
        if(target==='map'||target==='factory')api.highlightTarget(content,anchor);
        item.scrollIntoView({block:'start'});
        (item.querySelector('button:not(:disabled)')||item.querySelector('[tabindex="-1"]')||item).focus({preventScroll:true});
      }else tabBar.querySelector('[aria-pressed="true"]')?.focus();
    }
    function introAction(){
      if(!game.owned[0]||state.introOrder)return null;
      if(!state.games.miyeon.best.some(Boolean)){
        return {key:'intro',ready:true,title:'Первый раскрой Миён',text:'Собери упаковку на листе и получи коробки для ателье.',
          label:'К раскрою',action:()=>openMiniGame(5)};
      }
      if(state.crates[0]){
        return {key:'intro',ready:true,title:'Первая посылка',text:'Сдай лунную коробку соседям и получи 250 подарков.',
          label:'К заказу',action:()=>openView('contract')};
      }
      const needs=recipeCosts(0,game).flatMap((count,i)=>count>state.parts[i]?
        [{name:parts[i].name.toLowerCase(),count:count-state.parts[i],lines:parts[i].lines}]:[]);
      const missingLine=needs.find(({lines})=>!lines.some(id=>game.owned[id]));
      if(missingLine)return api.lineAction(missingLine.lines[0]);
      return {key:'intro',ready:!needs.length,title:'Лунная коробка',
        text:needs.length?'Для первой посылки нужно ещё: '+needs.map(need=>need.name+' ×'+need.count).join(', ')+'.':
          'Собери первую посылку из деталей мастерской.',
        label:'В ателье',action:()=>openView('factory',0)};
    }
    function firstTripGuide(now){
      if(state.postcards.includes(0))return null;
      if(state.arrivedTrips.includes(0))return {step:6,title:'Забери награду за первый рейс',
        text:'Открой рейс и получи первую открытку.',label:'К экспрессу',action:()=>openView('map','trip')};
      if(state.trip?.id===0)return {step:6,title:'Экспресс едет на Ёлочную площадь',
        text:'До прибытия · '+clock(secondsLeft(state.trip.arrival-now)),
        label:'К экспрессу',action:()=>openView('map','trip')};
      if(!game.owned[0]){
        const purchase=api.lineAction(0);
        return {...purchase,step:1,title:'Купи стол Миён',
          label:purchase.ready?purchase.label:'К упаковке',
          action:purchase.ready?purchase.action:api.focusPacking};
      }
      const intro=introAction();
      if(intro){
        const paper=state.games.miyeon.best.some(Boolean);
        if(state.resident?.nextAt===null&&paper){
          const order=residentOrders[state.resident.id];
          return {step:4,title:'Сдай принятый заказ',text:order.title+' · загляни в список деталей и наборов.',
            label:'К заказу',action:()=>openView('contract','resident')};
        }
        return {...intro,step:!paper?2:state.crates[0]?4:3};
      }
      if(!hasExpress())return {...api.lineAction(5),step:5,title:'Открой Новогодний экспресс'};
      return {...routeOffer(0),step:6,title:'Отправь первый рейс'};
    }
    function nextWorkshopGoal(now){
      const pinned=pinnedRoutePlan(now);
      if(pinned){
        const step=pinned.next?.links[0];
        return {title:pinned.name,text:pinned.next?.text??pinned.status,
          label:step?.label??pinned.label,action:step?.open??pinned.open};
      }
      return firstTripGuide(now)??(state.trip||state.arrivedTrips.length?routeAction(now):null)??
        (state.resident?.nextAt===null?residentAction(now):null)??routeAction(now)??residentAction(now);
    }
    function routeAction(now){
      if(!hasExpress())return null;
      if(state.arrivedTrips.length){
        return {key:'route',ready:true,title:routes[state.arrivedTrips[0]].name,
          text:'Экспресс прибыл. Можно забрать награду.',label:'К экспрессу',action:()=>openView('map','trip')};
      }
      if(state.trip){
        if(state.trip.id===state.pinnedRoute)return null;
        return {key:'route',ready:false,title:routes[state.trip.id].name,
          text:'Экспресс в пути · ещё '+clock(secondsLeft(state.trip.arrival-now))+'.',
          label:'К экспрессу',action:()=>openView('map','trip')};
      }
      const next=routes.findIndex((_,id)=>id<=finale&&!state.postcards.includes(id));
      if(next>=0)return next===state.pinnedRoute?null:routeOffer(next);
      const repeat=routeOrder.find(id=>id!==state.pinnedRoute&&state.postcards.includes(id)&&routeIsUnlocked(id,game)&&quantity(state.crates,routes[id].cargo));
      return repeat===undefined?null:routeOffer(repeat);
    }
    function routeOffer(id){
      const route=routes[id], repeat=state.postcards.includes(id);
      const line=route.lines?.find(line=>!game.owned[line]);
      if(line!==undefined){
        const purchase=api.lineAction(line);
        return {...purchase,text:'Для рейса «'+route.name+'». '+purchase.text};
      }
      if(game.series.length<route.cards){
        return {key:'rail-album',ready:false,title:'Фабричные серии для рейса',
          text:route.name+' · собрано '+statusText(game.series.length,route.cards)+'.',label:'В альбом',action:api.openAlbum};
      }
      const {stations,mini}=routeChecks(id,game);
      const station=stations.find(({count,target})=>count<target);
      const key='route-'+id;
      if(station){
        const task=api.stationAction(station.line);
        return {...task,key,text:'Для рейса «'+route.name+'». '+task.text};
      }
      const contribution=mini.find(check=>!check.done);
      if(contribution){
        const progress=contribution.target===1?'':' · '+statusText(contribution.count,contribution.target);
        return {key,ready:false,title:route.name,text:contribution.member+' · '+contribution.label+progress+
            (contribution.alternative?' или '+productionOptionText(contribution.alternative):'')+'.',
          label:'К мини-игре',action:()=>openMiniGame(contribution.screen)};
      }
      const missing=route.cargo.findIndex((need,i)=>need>state.crates[i]);
      if(missing<0){
        return {key,ready:true,title:route.name,text:repeat?'Можно отправить повторный рейс.':'Наборы собраны. Можно отправить экспресс.',
          label:'К рейсу',action:()=>openView('map',id)};
      }
      const readyRecipe=route.cargo.findIndex((need,i)=>need>state.crates[i]&&craftCapacity(i,game)>0);
      const recipeId=readyRecipe<0?missing:readyRecipe;
      const count=route.cargo[recipeId]-state.crates[recipeId];
      return {key,ready:readyRecipe>=0,title:route.name,
        text:recipes[recipeId].name+' · нужно ещё '+fmt(count)+' шт.'+
          (readyRecipe>=0?' Сейчас можно собрать '+fmt(Math.min(count,craftCapacity(recipeId,game)))+' шт.':''),
        label:'В ателье',action:()=>openView('factory',recipeId,id)};
    }
    function residentAction(now){
      if(starterOrderAvailable())return null;
      if(state.resident?.nextAt===null){
        const order=residentOrders[state.resident.id];
        const ready=residentReady(state,order);
        return {key:'resident',ready,title:order.title,
          text:ready?'Материалы собраны. Можно сдать заказ.':'В заказе есть список недостающих деталей и ссылки на мини-игры.',
          label:'К заказу',action:()=>openView('contract','resident')};
      }
      if(residentWaiting(now)){
        const quick=quickOrder(game,now);
        if(!quick)return null;
        const ready=residentReady(state,quick);
        return {key:'resident-quick',ready,title:quick.title,
          text:ready?'Короткий заказ можно сдать сейчас.':'Короткий заказ доступен, пока жители готовят новые поручения.',
          label:'К заказу',action:()=>openView('contract','resident')};
      }
      const options=residentSelection(game).map(id=>residentOrders[id]);
      const ready=options.find(order=>residentReady(state,order));
      if(!ready&&(state.resident||!game.owned[0]))return null;
      return {key:'resident',ready:Boolean(ready),title:ready?.title??'Первый заказ жителей',
        text:ready?'На складе уже есть всё для этого заказа.':'Можно принять поручение и начать собирать детали.',
        label:'К заказам',action:()=>openView('contract','resident')};
    }
    function unpinRoute(){
      if(state.pinnedRoute===null)return;
      state.pinnedRoute=null;
      changed('Рейс откреплён.');
    }
    function pinnedRoutePlan(now){
      const id=state.pinnedRoute;
      if(id===null||!hasExpress())return null;
      const route=routes[id];
      if(bookedRoute(state,id)){
        const status=state.arrivedTrips.includes(id)?'Экспресс прибыл. Можно забрать награду.':
          state.trip?.id===id?'В пути · ещё '+clock(secondsLeft(state.trip.arrival-now)):'Груз готов. Рейс в очереди.';
        return {name:route.name,status,
          label:'К экспрессу',open:()=>openView('map','trip'),missingSets:[],missingParts:[]};
      }
      const {missingSets,missingParts}=routeCargoPlan(id,game);
      const unlocked=routeIsUnlocked(id,game,plannedRoutes());
      const open=()=>{
        openView('map',id);
        if(unlocked)return;
        const conditions=content.querySelector('#route-conditions-'+id);
        if(conditions){
          conditions.scrollIntoView({block:'nearest'});
          conditions.querySelector('h4')?.focus({preventScroll:true});
        }
      };
      const status=!unlocked?'Осталось выполнить условия рейса.':missingSets.length?'Собери груз для отправки.':
        state.trip?'Груз собран. Рейс можно поставить в очередь.':'Груз собран. Экспресс можно отправить.';
      const blocker=routeRequirementItems(id,state.postcards.includes(id)).find(item=>!item.done);
      const material=missingParts[0];
      const hint=material?materialHint(material.part,material.missing):null;
      const craftable=missingSets.find(set=>set.craftable>0);
      const next=blocker?{text:blocker.text,links:[blocker,blocker.alternative].filter(item=>item?.open)}:
        craftable?{text:craftable.name+' · можно собрать '+fmt(craftable.craftable)+' шт.',
          links:[{label:'В ателье',open:()=>openView('factory',craftable.recipe,id)}]}:
        hint?{text:hint.text,links:[
          ...(hint.power?[]:[{label:'К линии',open:()=>api.openLine(hint.line,true)}]),
          ...(hint.daily?[{label:hint.daily,open:()=>openDaily(hint.screen)}]:
            hint.gameAvailable?[{label:'К мини-игре',open:()=>openMiniGame(hint.screen)}]:[])
        ]}:null;
      return {name:route.name,status,label:unlocked?'К рейсу':'К условиям',open,missingParts,next,
        missingSets:missingSets.map(set=>({...set,open:()=>openView('factory',set.recipe,id)}))};
    }
    function workshopActions(now){
      const readyPart=parts.findIndex((_,id)=>state.partRewards[id]&&state.parts[id]<9999);
      const branches=!state.trip&&hasExpress()?routeOrder.filter(id=>
        id!==state.pinnedRoute&&routes[id].from!==undefined&&!state.postcards.includes(id)&&state.postcards.includes(routes[id].from)).map(routeOffer):[];
      const mail=latestLetter()===undefined?null:{key:'mail',ready:true,title:'Пришло новогоднее письмо',
        text:'Запечатанный конверт ждёт в коллекции.',label:'К письмам',action:()=>openView('letters')};
      return [mail,routeAction(now),...branches,introAction(),residentAction(now),readyPart<0?null:{
        key:'material-reward',ready:true,title:'Награда за мини-игру',text:parts[readyPart].name+
          ' · можно забрать '+fmt(Math.min(9999-state.parts[readyPart],state.partRewards[readyPart]))+' шт.',
        label:'В ателье',action:()=>openView('factory')
      }].filter(Boolean);
    }
    function openMiniGame(id){
      if(!mini.openGame(id)){
        openView('arcade');
        return false;
      }
      if(!dialog.open)dialog.showModal();
      selectView('arcade');
      api.highlightTarget(content,'[data-winter-action="games-screen"][data-key="'+id+'"]');
      if(!introDialog.open)(content.querySelector('.paper-game .puzzle-locked button')||
        content.querySelector('[data-winter-action="games-screen"][data-key="'+id+'"]'))?.focus();
      cancelAnimationFrame(animation);
      animation=requestAnimationFrame(animate);
      return true;
    }
    function openDaily(id){
      if(openMiniGame(id))mini.openDaily(id);
    }
    function update(){
      schedule();
      refresh();
    }
    return {update,produce,credit,orderCompleted,lineParts,rewardParts,workshopActions,pinnedRoutePlan,nextWorkshopGoal,unpinRoute,
      advanceTrips,expressStatus,handProgress:()=>handProgress(game),
      bonuses:()=>{
        const garden=gardenBonus();
        return [
          'Ёлки · +'+garden.click+'% к базовому клику и +'+garden.production+'% к выпуску подарков',
          'Бант · базовый клик ×'+bowBoost('click')+' · подарки/с ×'+bowBoost('production')+' · детали ×'+bowBoost('parts')+' · новые заказы ×'+bowBoost('orders')+' · офлайн ×'+bowBoost('offline'),
          'Заказы недели · +'+fmt(state.weeklyClickPercent)+'% к базовому клику',
          ...(state.postcards.includes(7)?['Фонарная мастерская · +20% к выпуску коробок и лент']:[]),
          ...(state.postcards.includes(8)?['Ярмарка на станции · +20% к выпуску игрушек и открыток']:[]),
          'Репетиция · ×'+MidnightRehearsal.clickBoost(state.games.rhythm,Date.now())+' к базовому клику',
          ...(state.permanentProductionBonus?['Сохранённый бонус · +'+state.permanentProductionBonus+'% к выпуску подарков']:[])
        ];
      },
      openGarden:()=>openMiniGame(0),openMoon:()=>openMiniGame(2),openRhythm:()=>openMiniGame(3),openMiniGame,
      openPlush:()=>openMiniGame(4),openPaper:()=>openMiniGame(5),
      growGarden:()=>mini.advance(Date.now(),!document.hidden),bowBoost,
      productionFactors:(id,machine)=>({
        legacy:1+state.permanentProductionBonus/100,
        experience:state.experience[machine.actor??id]>=experienceLimit?1.1:1,
        garden:1+gardenBonus().production/100,
        bow:bowBoost('production')
      }),
      clickFactors:(now=Date.now())=>({
        weekly:1+state.weeklyClickPercent/100,
        garden:1+gardenBonus().click/100,
        bow:bowBoost('click'),
        rhythm:MidnightRehearsal.clickBoost(state.games.rhythm,now)
      }),
      openOrders:()=>openView('contract','resident'),
      pinnedWarningText,
      treeRecipe:()=>recipeCosts(3,game).flatMap((count,id)=>count?[parts[id].name.toLowerCase()+' ×'+count]:[]).join(' · '),
      openTreeRecipe:()=>openView('factory',3),openWeekly:()=>openView('contract','weekly'),
      openRail:()=>openView('map'),openFactory:()=>openView('factory'),
      routeName:id=>routes[id].name,
      openPostcard:id=>{if(state.postcards.includes(id))openDetail('postcard',id);}
    };
  }
  return {restore,attach,grantExperience};
})();
