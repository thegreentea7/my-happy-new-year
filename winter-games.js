'use strict';

const WinterGames = (() => {
  const gardenLine = 4;
  const gameNames=['Выращивание ёлок','Биржа мандаринов','Лунные узлы','Репетиция полуночи','Бюро Юци','Раскрой Миён'];
  const gameRequirements=[
    [gardenLine,1],[WorkshopPuzzles.paperLine,2],[MoonKnots.line,1],
    [MidnightRehearsal.line,1],[WorkshopPuzzles.plushLine,1],[WorkshopPuzzles.paperLine,1]
  ];
  const isUnlocked=(owned,id)=>{
    const requirement=gameRequirements[id];
    return Boolean(requirement&&owned[requirement[0]]>=requirement[1]);
  };
  const introductions=[
    {art:'shuhua-greenhouse',start:'В оранжерею',
      instruction:'Открой «Семена», выбери ёлку и нажми на пустую грядку. Подожди, пока ёлка вырастет. Если хочешь вывести новый сорт, оставь пустую клетку рядом со взрослыми деревьями.',
      reward:'Пока взрослые ёлки стоят на грядках, они могут прибавлять подарки за клик или за секунду. Если появится новый сорт, собери с него семя, чтобы открыть рецепт.'},
    {art:'market',start:'На биржу',
      instruction:'Выбери товар и количество, затем нажми «Купить». Цена меняется каждую минуту. Перед продажей посмотри на итог сделки. Если он выше нуля, ты заработаешь подарки.',
      reward:'Биржа забирает 8% от цены продажи. Ещё можно купить мандарины, хлопушки и мишуру и сдать их в заказе на праздничный набор.'},
    {art:'moon-minnie',start:'К узорам',
      instruction:'Нажми на клетку, чтобы повернуть кусочек ленты. Собери из кусочков непрерывную дорожку от каждой катушки до подарка с таким же значком. Ленты с булавкой остаются на месте.',
      reward:'За первое решение уровня получишь ленты для ателье. Некоторые уровни открывают банты. Когда найдёшь бант, игра покажет его бонус и предложит активировать. Одновременно действует один бант.'},
    {art:'rehearsal-soyeon',start:'К партитурам',
      instruction:'Дождись, пока середина подарка дойдёт до золотой черты, и нажми кнопку под его дорожкой. На клавиатуре используй пробел для одной дорожки и D, F, J слева направо для трёх.',
      reward:'Чтобы пройти уровень, набери 60% точности. За первое прохождение получишь ярлыки для ателье и бонус к нажатию на большой подарок.'},
    {art:'yuqi-lost-and-found-v2',start:'Начать поиск',
      instruction:'Прочитай приметы потерявшегося кролика и посмотри на игрушки спереди и сзади. Если кролики похожи, сравни их шарфы, нашивки и пуговицы.',
      reward:'За первое прохождение уровня получишь игрушки для наборов в ателье. Каждые четыре пройденных уровня дают +2% к производству этих игрушек.'},
    {art:'miyeon-paper-atelier-v2',start:'Начать раскрой',
      instruction:'Бери по одной детали и перетаскивай её на свободные клетки листа. Чтобы повернуть деталь, выбери её и нажми стрелку над листом. Уложи все детали на лист.',
      reward:'За уровни получишь коробки для ателье и бумагу для подарка под общую ёлку. После пяти пройденных раскроев для каждого набора потребуется на одну коробку меньше.'}
  ];
  const helpFor=id=>introductions[id] ? {id,title:gameNames[id],...introductions[id]} : null;
  const trees = [
    {name:'Ель', grow:30, seeds:3},
    {name:'Сосна', grow:40, seeds:3},
    {name:'Пихта', grow:50, seeds:2},
    {name:'Кедр', grow:65, seeds:2},
    {name:'Жемчуг под софитами', song:'Nxde', look:'Голливудский винтаж в золотом свете софитов. На ветках крупный жемчуг, пышные перья и бархатные банты.', grow:60, click:4, parents:[0,1], cycles:2},
    {name:'Чёрный иней', song:'MONO', look:'Чёрно-белые ленты повторяют рисунок снежных веток. Вся ёлка будто снята на монохромную плёнку.', grow:80, production:5, parents:[2,3], cycles:2},
    {name:'Розовый трон', song:'Queencard', look:'Розовая королева дискотеки в плюшевых боа, стразах и зеркальных шарах. На макушке огромная корона.', grow:100, click:10, parents:[4,5], cycles:3},
    {name:'Хромовая дива', song:'Super Lady', look:'Ёлка из зеркального хрома и геометрических кристаллов. Холодный неон рисует на ветках световые контуры стадиона.', grow:75, click:3, production:2, parents:[0,2], cycles:2},
    {name:'Лимонный прибой', song:'Klaxon', look:'Пляжная ёлка с ракушками, лимонными дольками, белыми очками и крошечными спасательными кругами вместо шаров.', grow:80, production:3, parents:[1,1], cycles:2},
    {name:'Пионы под снегом', song:'HWAA', look:'На белых ветках распустились алые пионы. Между золотыми нитями дрожат маленькие язычки пламени.', grow:100, click:6, parents:[7,8], cycles:3},
    {name:'Багряная корона', song:'LION', look:'Королевская ель в багряном и золотом. На ветвях тяжёлые цепи и гербовые щиты, на макушке сияет тиара.', grow:125, production:7, parents:[5,8], cycles:3},
    {name:'Лунная вуаль', song:'HANN (Alone)', look:'На хвое цвета индиго лежит полупрозрачная вуаль. Серебряные полумесяцы и кисточки светятся в холодной темноте.', grow:130, click:5, production:4, parents:[6,7], cycles:3},
    {name:'Панк на бис', song:'TOMBOY', look:'Чёрная ёлка в кожаных ремнях, серебряных цепях и английских булавках. Неоново-розовые лампы будто остались после рок-концерта.', grow:145, production:9, parents:[9,10], cycles:4},
    {name:'Аметистовый полумрак', song:'Oh my god', look:'Тёмно-фиолетовая ель с чёрными свечами и хрустальными каплями. Из-под веток пробивается лунный свет.', grow:150, click:8, parents:[5,11], cycles:4},
    {name:'Письмо на голубой ленте', song:'I DO', look:'Голубая хвоя, лавандовые банты и маленький конверт, спрятанный между веток.', grow:165, click:5, production:6, parents:[8,12], cycles:4},
    {name:'Фуксия в зеркалах', song:'Good Thing', look:'Глянцевая ёлка в фуксии и серебре с зеркальными осколками, леопардовыми бантами и неоновыми сердечками.', grow:210, click:12, production:8, parents:[13,14], cycles:5},
    {name:'Гибискус в ритме', song:'LATATA', look:'Тропическая ёлка с гибискусом, позолоченными перьями и разноцветными лентами. Огоньки будто подхватывают ритм барабанов.', grow:85, click:4, production:1, parents:[0,3], cycles:3},
    {name:'Кактус на закате', song:'DUMDi DUMDi', look:'Пустынный кактус с розовыми цветками, ловцами снов и терракотовыми игрушками. Гирлянда светится как лампочки уличного кафе.', grow:95, production:4, parents:[3,3], cycles:3},
    {name:'Карнавал при свечах', song:'Senorita', look:'Ало-чёрная ёлка с кружевными веерами, розами и золотыми монетами. Между украшениями мерцают свечи.', grow:130, click:7, parents:[4,16], cycles:4},
    {name:'Кассета на повторе', song:'Uh-Oh', look:'Ёлка из девяностых в банданах и массивных цепях, с кассетами и граффити-бирками. Вместо звезды на верхушке кепка.', grow:165, production:8, parents:[12,17], cycles:5},
    {name:'Медные искры', song:'FIRESTARTER', look:'Угольно-чёрные ветки, стеклянные искры и медные спирали. Рыжая гирлянда рассыпается огнями, как фейерверк.', grow:195, click:9, production:6, parents:[9,7,18], cycles:5},
    {name:'Красная дорожка', song:'MY BAG', look:'На ветках миниатюрные сумочки с золотыми замочками и жемчужными ручками. У ствола расстелена красная ковровая дорожка.', grow:190, production:10, parents:[4,6,10], cycles:5},
    {name:'Самолётик после уроков', song:'Fate', look:'Бумажные самолётики, звёзды оригами, ленты и брелоки в тёплом свете, будто солнце садится за школьным окном.', grow:150, click:7, production:3, parents:[14,1], cycles:4},
    {name:'Вишнёвая чайная', song:'Wife', look:'Бирюзовая поп-арт ёлка с игрушечными чашками, кукольными бантами, вишенками и кислотно-жёлтыми шарами.', grow:180, click:6, production:8, parents:[8,16,6], cycles:5},
    {name:'Поля дневника', song:'Allergy', look:'Розовый свет падает на полароиды, записки из дневника, наклейки и крошечных плюшевых мишек.', grow:185, click:10, parents:[13,22], cycles:5},
    {name:'Георгины в дымке', song:'DAHLIA', look:'Дымчато-лиловая лесная ель с бархатными георгинами и хрустальными каплями росы. Свет мягкий, как утром в тумане.', grow:220, click:11, production:9, parents:[9,11,24], cycles:6}
  ];
  const crosses = trees.flatMap((tree,id)=>tree.parents?[{...tree,id}]:[]);
  const soils = [
    {name:'Лесная земля', art:'forest', price:0, seconds:30, growth:1, label:'Обычный рост', note:'Для первых опытов.'},
    {name:'Тёплый компост', art:'compost', price:120000, seconds:40, growth:.75, label:'На 25% меньше времени до взросления', note:'Всходы взрослеют раньше, опыление идёт реже.'},
    {name:'Хвойная мульча', art:'mulch', price:900000, seconds:20, growth:1, label:'Быстрое опыление', note:'Деревья растут с обычной скоростью.'}
  ];
  const hintPrices=[50000,180000,650000,2200000,8500000];
  const hintTiers=[
    {multiplier:1, title:'Первый родитель', description:'Откроет один родительский сорт и число циклов опыления.'},
    {multiplier:5, title:'Приметы остальных', description:'Подскажет тип и время взросления каждого оставшегося сорта.'},
    {multiplier:25, title:'Полная комбинация', description:'Покажет все сорта, нужные для скрещивания.'}
  ];
  const hintPrice=(tree,tier)=>hintPrices[tree.cycles-2]*tier.multiplier*(tree.parents.length===3?2:1);
  const layouts = [[1,3,3],[5,4,3],[15,4,4],[30,5,4],[60,5,5]];
  const stride = 5;
  const maxPlots = stride*stride;
  const fieldLayout = owned => layouts.findLast(([count])=>owned>=count)||layouts[0];
  const fieldCells = ([,width,height]) => Array.from({length:width*height},(_,i)=>Math.floor(i/width)*stride+i%width);
  const goods = [
    {name:'Мандарины', base:18},
    {name:'Хлопушки', base:33},
    {name:'Мишура', base:52}
  ];
  const periods = [1,5,10];
  const seedCap = 99;
  const weedCycles = 3;
  const weedIcon = '<img class="mini-icon garden-sprite" src="art/minigames/garden-weed.webp" width="128" height="128" alt="">';
  const stockCap = 25;
  const hamper=[4,3,2];
  const marketDay=WorkshopCalendar.day;
  const minute = 60000;
  const clickLimit = 30;
  const productionLimit = 20;
  const integer = (value,cap,fallback=0) => Number.isSafeInteger(value)&&value>=0?Math.min(value,cap):fallback;
  const decimal = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
  const {compact:money,label:moneyLabel}=WorkshopNumbers;
  const secondsLeft = (until,now) => Math.max(0,Math.ceil((until-now)/1000));
  const marketSlot = now => Math.floor(now/minute);
  const icon = id => '<img class="mini-icon" src="art/minigames/item-'+id+'.webp" width="128" height="128" alt="">';
  const treeIcon = id => id<4?icon(id):'<img class="mini-icon garden-sprite" src="art/minigames/era-'+id+'.webp" width="128" height="128" alt="">';
  const command = (label,action,id,disabled=false,attributes='') =>
    '<button type="button" data-winter-action="games-'+action+'" data-key="'+id+'"'+
    (disabled?' disabled':'')+attributes+'>'+label+'</button>';

  function restore(source){
    const garden=source?.garden;
    const previous=source?.market;
    const stock=goods.map((_,i)=>integer(previous?.stock?.[i],stockCap));
    const seeds=trees.map((tree,i)=>integer(garden?.seeds?.[i],seedCap,tree.seeds||0));
    const modern=garden?.edition===2;
    const maxOwned=integer(garden?.maxOwned,60);
    const plots=Array.from({length:maxPlots},(_,i)=>{
      const row=Math.floor(i/stride), column=i%stride;
      const plot=modern?garden?.plots?.[i]:row<3&&column<3?garden?.plots?.[row*3+column]:null;
      if(!Number.isInteger(plot?.type)||!trees[plot.type]||!Number.isSafeInteger(plot.readyAt)||plot.readyAt<=0)return null;
      return {type:plot.type,readyAt:plot.readyAt,
        plantedAt:Math.min(plot.readyAt-1,integer(plot.plantedAt,Number.MAX_SAFE_INTEGER,Math.max(0,plot.readyAt-trees[plot.type].grow*1000))),
        slowed:plot.slowed===true};
    });
    const savedHarvests=Array.isArray(garden?.harvested)?garden.harvested:garden?.discovered;
    const harvested=crosses.filter(({id})=>(Array.isArray(savedHarvests)&&savedHarvests.includes(id))||seeds[id]>0).map(({id})=>id);
    const discovered=crosses.filter(({id})=>harvested.includes(id)||plots.some(plot=>plot?.type===id)||
      (Array.isArray(garden?.discovered)&&garden.discovered.includes(id))).map(({id})=>id);
    const previousSoil=integer(garden?.soil,soils.length-1);
    // Keep an active soil from a save made before soils were sold.
    const purchasedSoils=soils.flatMap((_,id)=>!id||(Array.isArray(garden?.purchasedSoils)?
      garden.purchasedSoils.includes(id):id===previousSoil)?[id]:[]);
    const oldHints=Array.isArray(garden?.hints)?garden.hints:[];
    const hintLevels=Object.fromEntries(crosses.flatMap(({id})=>{
      const level=integer(garden?.hintLevels?.[id],hintTiers.length,Number(oldHints.includes(id)));
      return level?[[id,level]]:[];
    }));
    const weeds=plots.map((plot,i)=>!plot&&garden?.weeds?.[i]===true);
    const progress=plots.map((plot,i)=>{
      const attempt=garden?.progress?.[i];
      const tree=trees[attempt?.id];
      if(plot||weeds[i]||!tree?.parents||!Number.isInteger(attempt.cycles)||attempt.cycles<=0)return null;
      return {id:attempt.id,cycles:Math.min(tree.cycles-1,attempt.cycles)};
    });
    return {
      seenIntros:gameNames.slice(0,-1).flatMap((_,id)=>Array.isArray(source?.seenIntros)&&source.seenIntros.includes(id)?[id]:[]),
      moon:MoonKnots.restore(source?.moon),
      rhythm:MidnightRehearsal.restore(source?.rhythm),
      yuqi:WorkshopPuzzles.restoreYuqi(source?.yuqi),
      miyeon:WorkshopPuzzles.restoreMiyeon(source?.miyeon),
      garden:{edition:2,seeds,plots,weeds,discovered,harvested,progress,maxOwned,purchasedSoils,hintLevels,
        weedCharge:integer(garden?.weedCharge,weedCycles-1),
        soil:purchasedSoils.includes(previousSoil)?previousSoil:0, frozenAt:integer(garden?.frozenAt,Number.MAX_SAFE_INTEGER),
        paused:integer(garden?.paused,Number.MAX_SAFE_INTEGER)},
      market:{
        stock,
        costs:goods.map((item,i)=>stock[i]?integer(previous?.costs?.[i],stock[i]*item.base*2):0),
        profit:Number.isSafeInteger(previous?.profit)?previous.profit:0,
        hamperDay:integer(previous?.hamperDay,Number.MAX_SAFE_INTEGER)
      }
    };
  }

  function gardenBonus(garden,now){
    if(garden.frozenAt)return {click:0,production:0};
    const time=now-garden.paused;
    let click=0, production=0;
    for(const plot of garden.plots){
      if(!plot||plot.readyAt>time)continue;
      const tree=trees[plot.type];
      click+=tree.click||0;
      production+=tree.production||0;
    }
    return {click:Math.min(clickLimit,click),production:Math.min(productionLimit,production)};
  }
  function effect(tree){
    const effects=[];
    if(tree.click)effects.push('+'+tree.click+'% к ручному клику');
    if(tree.production)effects.push('+'+tree.production+'% к автоупаковке');
    return effects.join(' · ')||'Базовый сорт для опыления';
  }
  function neighbors(first,second){
    return first!==second&&Math.abs(first%stride-second%stride)<=1&&
      Math.abs(Math.floor(first/stride)-Math.floor(second/stride))<=1;
  }
  function priceAt(id,slot){
    const value=slot%997;
    const factor=1+.34*Math.sin(value*.73+id*1.91)+.18*Math.cos(value*1.33+id*.64);
    return Math.max(1,Math.round(goods[id].base*factor));
  }

  function attach(games,api){
    const {garden,market}=games;
    const moon=MoonKnots.attach(games.moon,api.moon);
    const rhythm=MidnightRehearsal.attach(games.rhythm,api.rhythm);
    const plush=WorkshopPuzzles.attachYuqi(games.yuqi,api.plush);
    const paper=WorkshopPuzzles.attachMiyeon(games.miyeon,api.paper);
    let screen=-1, seed=-1, selected=-1, batch=1, gardenPanel=0;
    let moveFrom=-1, removing=-1, seedInfo=-1;
    let renderedSlot=-1, renderedGrowth='', renderedSecond=-1, nextCycle=0;
    const unlocked=()=>api.gameUnlocked(0);
    const ownedRecord=()=>Math.max(garden.maxOwned,api.lineOwned());
    const layout=()=>fieldLayout(ownedRecord());
    const cells=()=>fieldCells(layout());
    const soil=()=>soils[garden.soil];
    const gardenTime=now=>(garden.frozenAt||now)-garden.paused;
    const plantable=()=>seed>=0&&garden.seeds[seed]>0;
    const empty=id=>!garden.plots[id]&&!garden.weeds[id];
    const nearWeed=id=>garden.weeds.some((weed,i)=>weed&&neighbors(id,i));
    const bedNumber=id=>Math.floor(id/stride)*layout()[1]+id%stride+1;
    const ready=(plot,time)=>Boolean(plot&&plot.readyAt<=time);
    const known=type=>!trees[type].parents||garden.discovered.includes(type);
    const treeName=type=>known(type)?trees[type].name:'Неизвестный сорт';
    const treePortrait=type=>known(type)?treeIcon(type):'<span class="garden-mystery" aria-hidden="true">?</span>';
    function phase(plot,time){
      if(!plot)return 'empty';
      if(ready(plot,time))return 'adult';
      return time-plot.plantedAt<(plot.readyAt-plot.plantedAt)/2?'sprout':'grow';
    }
    function growth(time){
      return garden.plots.map(plot=>phase(plot,time)).join('|');
    }
    function canRefill(type){
      return Boolean(trees[type]?.seeds&&!garden.seeds[type]&&!garden.plots.some(plot=>plot?.type===type));
    }
    function candidates(id,time){
      const counts=new Map();
      for(let i=0;i<garden.plots.length;i++){
        const plot=garden.plots[i];
        if(neighbors(id,i)&&ready(plot,time)&&known(plot.type)){
          counts.set(plot.type,(counts.get(plot.type)||0)+1);
        }
      }
      return crosses.filter(({parents})=>parents.every((type,i)=>
        (counts.get(type)||0)>=parents.slice(0,i+1).filter(parent=>parent===type).length))
        .sort((a,b)=>b.parents.length-a.parents.length);
    }
    function preferred(id,time){
      const options=candidates(id,time);
      const active=options.find(option=>option.id===garden.progress[id]?.id);
      if(active)return active;
      return options.find(option=>!garden.discovered.includes(option.id)&&!garden.plots.some(plot=>plot?.type===option.id))||
        options.find(option=>!garden.plots.some(plot=>plot?.type===option.id))||options[0];
    }
    function startPlant(id,type,time){
      const slowed=nearWeed(id);
      const duration=trees[type].grow*1000*soil().growth*(slowed?2:1);
      garden.plots[id]={type,plantedAt:time,readyAt:time+Math.round(duration),slowed};
      if(!known(type))garden.discovered.push(type);
      garden.progress[id]=null;
    }
    function adjustGrowth(time){
      garden.plots.forEach((plot,id)=>{
        if(!plot||ready(plot,time))return;
        const slowed=nearWeed(id);
        if(slowed===plot.slowed)return;
        const scale=slowed?2:.5;
        // Rescale elapsed and remaining time around now to keep the current growth stage.
        plot.plantedAt=time-Math.round((time-plot.plantedAt)*scale);
        plot.readyAt=time+Math.max(1,Math.round((plot.readyAt-time)*scale));
        plot.slowed=slowed;
      });
    }
    function plantSelected(id,time){
      const type=seed;
      garden.seeds[type]--;
      if(!garden.seeds[type])seed=-1;
      startPlant(id,type,time);
      api.changed('Посажено семя · '+trees[type].name);
    }
    function invalidate(time){
      garden.progress.forEach((item,id)=>{
        if(item&&(!empty(id)||!candidates(id,time).some(option=>option.id===item.id)))garden.progress[id]=null;
      });
    }
    function advanceWeeds(cellIds,time){
      const vacant=cellIds.filter(empty);
      const before=garden.weedCharge;
      const weeds=cellIds.filter(id=>garden.weeds[id]).length;
      const spare=vacant.length>1&&weeds<(cellIds.length>=16?2:1)?vacant.filter(id=>!preferred(id,time)):[];
      garden.weedCharge=spare.length?before+1:0;
      if(garden.weedCharge<weedCycles)return garden.weedCharge!==before;
      const target=spare.find(id=>garden.plots.some((plot,i)=>plot&&!ready(plot,time)&&neighbors(id,i)))??spare[0];
      garden.weeds[target]=true;
      garden.weedCharge=0;
      adjustGrowth(time);
      return true;
    }
    function advance(now,visible){
      const owned=api.lineOwned();
      const expanded=owned>garden.maxOwned&&garden.maxOwned<60;
      if(expanded)garden.maxOwned=Math.min(60,owned);
      if(!owned||!visible||garden.frozenAt){
        nextCycle=0;
        return expanded;
      }
      const seconds=soil().seconds*1000;
      if(!nextCycle)nextCycle=now+seconds;
      if(nextCycle>now)return expanded;
      nextCycle=now+seconds;
      const time=gardenTime(now);
      const cellIds=cells();
      let updated=expanded;
      for(const id of cellIds){
        if(!empty(id))continue;
        const option=preferred(id,time);
        if(!option)continue;
        const prior=garden.progress[id];
        const cycles=prior?.id===option.id?prior.cycles+1:1;
        if(cycles>=option.cycles)startPlant(id,option.id,time);
        else garden.progress[id]={id:option.id,cycles};
        updated=true;
      }
      return advanceWeeds(cellIds,time)||updated;
    }
    function banner(name,title,text){
      return '<div class="mini-banner"><img src="art/minigames/'+name+'.webp" width="1000" height="350" alt="">'+
        '<div><h3>'+title+'</h3><p>'+text+'</p></div></div>';
    }
    function gardenTimer(index,state,compact=false){
      const label=compact?'':(state==='sprout'?'Всходы':'Рост')+' · ';
      return '<span class="plant-timer'+(compact?' plot-timer':'')+'" data-garden-timer="'+index+'"><small>'+label+
        '<b>…</b></small><span aria-hidden="true" class="plant-meter"><i></i></span></span>';
    }
    function gardenPlot(plot,id,time){
      const weed=garden.weeds[id];
      const state=weed?'weed':phase(plot,time);
      const match=empty(id)&&preferred(id,time);
      const compact=moveFrom>=0;
      const selectedTree=garden.plots[selected];
      const weedArea=garden.weeds[selected]&&neighbors(id,selected);
      const nearTree=selectedTree&&neighbors(id,selected)&&empty(id);
      const classes=['garden-plot','is-'+state,selected===id?'is-selected':'',match?'can-cross':'',compact&&empty(id)?'can-move':'',
        weedArea?'is-weed-zone':'',nearTree?'is-neighbor-bed':''].join(' ');
      const number=bedNumber(id);
      const index='<span class="plot-num" aria-hidden="true">'+number+'</span>';
      const attributes=' class="'+classes+'" aria-pressed="'+(selected===id)+'" id="garden-plot-'+id+'"';
      if(weed){
        return command(index+'<span class="plot-tree">'+weedIcon+'</span><span class="plot-slowed" aria-hidden="true">!</span>'+
          '<span class="plot-name" aria-hidden="true">Колючий сорняк</span>',
          'plot',id,compact,attributes+' aria-label="Грядка '+number+' · Колючий сорняк"');
      }
      if(!plot){
        const completed=match&&garden.progress[id]?.id===match.id?garden.progress[id].cycles:0;
        const growingNeighbors=garden.plots.filter((other,i)=>other&&neighbors(id,i)&&!ready(other,time)).length;
        const status=compact?'Пересадить сюда':match?'Опыление':growingNeighbors?'Деревья рядом ещё растут':'Свободно';
        return command(index+'<span class="plot-blank" aria-hidden="true">'+(compact||!match?'+':'✦')+'</span>'+
          (match&&!compact?'<small class="plot-pollination">'+completed+' / '+match.cycles+'</small>':
            nearTree&&growingNeighbors?'<small class="plot-pollination">Растут</small>':''),'plot',id,false,
          attributes+' aria-label="Грядка '+number+' · '+status+(match&&!compact?' · циклы '+completed+' из '+match.cycles:'')+'"');
      }
      const title=treeName(plot.type);
      const mature=state==='adult';
      const affected=!mature&&plot.slowed;
      const status=mature?'Дерево выросло':state==='sprout'?'Всходы':'Растёт';
      return command(index+'<span class="plot-tree">'+treePortrait(plot.type)+'</span>'+
        (mature?'<span class="plot-ready" aria-hidden="true">✓</span>':gardenTimer(id,state,true))+
        (affected?'<span class="plot-slowed" aria-hidden="true">!</span>':'')+
        '<span class="plot-name" aria-hidden="true">'+title+'</span>',
        'plot',id,compact&&moveFrom!==id,attributes+' aria-label="Грядка '+number+' · '+title+' · '+status+
        (affected?' · сорняк замедляет рост':'')+'"');
    }
    function gardenDetail(time,cellIds){
      const section='<section class="garden-detail" aria-labelledby="garden-detail-title">';
      const title=text=>'<h4 id="garden-detail-title" tabindex="-1">'+text+'</h4>';
      const close=(text,action,id)=>command(text,action,id,false,' class="garden-secondary"');
      if(moveFrom>=0){
        return section+title('Куда пересадить?')+'<p>Выбери пустую грядку. Дерево сохранит стадию роста.</p>'+
          '<div class="garden-actions">'+close('Отменить','cancel-move',moveFrom)+'</div></section>';
      }
      if(garden.weeds[selected]){
        return section+'<header class="garden-detail-head">'+weedIcon+'<div>'+title('Колючий сорняк')+
          '<p>Соседние деревья растут вдвое медленнее. Выполи сорняк, чтобы вернуть обычную скорость.</p></div></header>'+
          '<div class="garden-actions">'+command('Выполоть','weed',selected)+'</div></section>';
      }
      const plot=garden.plots[selected];
      const armed=plantable();
      if(!plot){
        const choice=armed?'Выбрано семя <b>'+trees[seed].name+'</b> · '+garden.seeds[seed]+' в запасе.':
          'Выбери семя, чтобы посадить дерево.';
        if(selected<0)return section+title('Посадка и уход')+'<p>'+choice+'</p></section>';
        const match=preferred(selected,time);
        const progress=match&&garden.progress[selected]?.id===match.id?garden.progress[selected].cycles:0;
        if(match){
          return section+title('Грядка '+bedNumber(selected)+' · Опыление')+'<p><b>'+progress+' из '+match.cycles+
            ' циклов · '+(match.parents.length===3?'тройное':'парное')+
            ' скрещивание.</b> Оставь грядку пустой.'+(known(match.id)?' Здесь может вырасти «'+match.name+'».':'')+'</p>'+
            '<div class="garden-actions">'+close('Как это работает','garden-panel',2)+
            (armed?close('Посадить своё семя','plant',selected):'')+'</div></section>';
        }
        const nearby=garden.plots.filter((other,i)=>other&&neighbors(selected,i));
        const detail=nearby.some(other=>!ready(other,time))?'По соседству есть молодые деревья. Для опыления нужны взрослые.':
          nearby.length?'Добавь других взрослых соседей и оставь эту грядку пустой.':'Опыление возможно рядом со взрослыми деревьями.';
        return section+title('Грядка '+bedNumber(selected))+'<p>'+detail+' '+choice+'</p>'+
          (armed?'<div class="garden-actions">'+command('Посадить','plant',selected)+'</div>':'')+'</section>';
      }
      const tree=trees[plot.type];
      const state=phase(plot,time);
      const mature=state==='adult';
      const revealed=known(plot.type);
      const free=cellIds.some(empty);
      if(removing===selected){
        return '<section class="garden-detail garden-confirm" aria-labelledby="garden-detail-title">'+title('Удалить растение?')+
          '<p>Грядка освободится. Семя пропадёт.'+(mature?' Чтобы забрать семя, выбери «'+(revealed?'Собрать семя':'Открыть сорт')+'».':'')+'</p>'+
          '<div class="garden-actions">'+close('Оставить','cancel-removal',selected)+
          command('Удалить без возврата','confirm-removal',selected,false,' class="garden-danger"')+'</div></section>';
      }
      return section+'<header class="garden-detail-head">'+treePortrait(plot.type)+
        '<div>'+title(treeName(plot.type))+'<p>'+(revealed?(tree.song?'По мотивам «'+tree.song+'» · ':'')+effect(tree):mature?
          'Собери семя, чтобы открыть название и рецепт.':'После взросления можно собрать семя и открыть сорт.')+'</p></div></header>'+
        (mature?'':gardenTimer(selected,state))+
        (!mature&&plot.slowed?'<p class="garden-weed-note">Сорняк по соседству замедляет рост вдвое.</p>':'')+
        '<div class="garden-actions">'+(mature?command(revealed?'Собрать семя':'Открыть сорт','harvest',selected,garden.seeds[plot.type]>=seedCap):'')+
        command('Пересадить','move',selected,!free,' class="garden-secondary"')+
        command('Удалить','remove',selected,false,' class="garden-text-danger"')+'</div>'+
        (mature&&garden.seeds[plot.type]>=seedCap?'<p class="mini-hint">Запас этого сорта уже полон.</p>':'')+'</section>';
    }
    function gardenHero(text){
      return '<div class="garden-hero"><img src="art/minigames/shuhua-greenhouse.webp" alt="Шухуа сажает ёлочку на грядку в зимней оранжерее" width="1140" height="380">'+
        '<div><h3>Оранжерея Шухуа</h3><p>'+text+'</p></div></div>';
    }
    function gardenSeeds(){
      const seeds=trees.map((tree,id)=>{
        const revealed=known(id);
        const title=revealed?tree.name:'Сорт №'+(id+1);
        const face=treePortrait(id)+'<strong>'+title+'</strong>';
        const tile=revealed?command(face+'<b class="seed-count">×'+garden.seeds[id]+'</b>','seed',id,moveFrom>=0||!garden.seeds[id],
          ' class="seed-card" aria-pressed="'+(seed===id)+'"'):
          '<div class="seed-card seed-locked">'+face+'</div>';
        return '<article class="garden-seed">'+tile+
          command('i','seed-info',id,false,' class="seed-info" aria-label="'+(revealed?'О сорте «'+title+'»':'Подсказка для сорта №'+(id+1))+'"')+
          (canRefill(id)?command('Взять 1 семя','refill',id,moveFrom>=0,' class="seed-refill" aria-label="Взять семя · '+title+'"'):'')+'</article>';
      }).join('');
      return '<div class="seed-grid">'+seeds+'</div>';
    }
    function gardenPurchase(text,action,id,price){
      return command(text+' · '+moneyLabel(price)+' подарков',action,id,api.balance()<price,
        ' class="garden-buy" data-garden-price="'+price+'"');
    }
    function gardenParents(parents,label){
      return '<ul class="seed-parents" aria-label="'+label+'">'+parents.map(type=>
        '<li>'+treePortrait(type)+'<span>'+(known(type)?trees[type].name:'Сорт №'+(type+1))+'</span></li>').join('')+'</ul>';
    }
    function gardenHintDetails(id,tree,cycles){
      const level=garden.hintLevels[id]??0;
      const complete=level===hintTiers.length, next=hintTiers[level];
      const clues=level===2?'<ul class="seed-hint-clues">'+tree.parents.slice(1).map((type,index)=>{
        const parent=trees[type];
        return '<li><b>'+(index===0?'Второй родитель':'Третий родитель')+'</b><span>'+
          (parent.parents?'Гибрид':'Базовый сорт')+' · '+parent.grow+' с до взросления на лесной земле</span></li>';
      }).join('')+'</ul>':'';
      const revealed=level?'<section class="seed-recipe"><b>'+(complete?'Полная комбинация':'Один из родителей')+'</b>'+
        gardenParents(complete?tree.parents:tree.parents.slice(0,1),'Родительские сорта из подсказки')+
        '<small>Нужно '+tree.parents.length+' взрослых дерева рядом с пустой грядкой · '+cycles+' опыления.</small>'+clues+'</section>':'';
      return '<section class="seed-hints" aria-label="Подсказки к скрещиванию">'+
        '<div class="seed-hints-status"><b>Подсказки</b><span>'+level+' / '+hintTiers.length+'</span></div>'+revealed+
        (next?'<div class="seed-next-hint"><b>Уровень '+(level+1)+' · '+next.title+'</b><p>'+next.description+'</p>'+
          gardenPurchase('Купить подсказку','seed-hint-'+(level+1),id,hintPrice(tree,next))+'</div>':'')+'</section>';
    }
    function gardenSeedDetails(){
      const id=seedInfo, tree=trees[id], revealed=known(id);
      const title=revealed?tree.name:'Сорт №'+(id+1);
      const cycles=tree.parents?tree.cycles+' '+(tree.cycles<5?'цикла':'циклов'):'';
      const recipe=revealed?'<p class="seed-description">'+(tree.look||'Стартовый сорт для скрещивания.')+'</p>'+
        (tree.parents?'<section class="seed-recipe"><b>Рецепт</b>'+gardenParents(tree.parents,'Родительские сорта')+
          '<small>'+cycles+' опыления</small></section>':'')+
        '<p>'+effect(tree)+'</p><p>До взросления · '+Math.round(tree.grow*soil().growth)+' с</p>':
        gardenHintDetails(id,tree,cycles);
      return '<section class="seed-details">'+command('← К семенам','seed-back',id,false,' class="garden-line-link"')+
        '<header>'+treePortrait(id)+'<div><h4 id="garden-panel-title" tabindex="-1">'+title+'</h4>'+
        (revealed?(tree.song?'<p>По мотивам «'+tree.song+'»</p>':'<p>Базовый сорт</p>'):'<p>Сорт ещё не открыт</p>')+
        '</div></header>'+recipe+'</section>';
    }
    function gardenSoils(){
      const cards=soils.map((item,id)=>{
        const purchased=garden.purchasedSoils.includes(id), selected=garden.soil===id;
        const action=selected?'<span class="soil-active">✓ Используется</span>':purchased?
          command('Выбрать','soil',id,Boolean(garden.frozenAt),' class="garden-line-link" aria-label="Выбрать почву «'+item.name+'»"'):
          gardenPurchase('Купить','buy-soil',id,item.price);
        return '<article class="soil-card'+(selected?' is-active':'')+'">'+
          '<img src="art/minigames/garden-soil-'+item.art+'.webp" width="128" height="128" alt="">'+
          '<div><strong>'+item.name+'</strong><p>'+item.label+' · цикл '+item.seconds+' с</p><p>'+item.note+'</p>'+action+'</div></article>';
      }).join('');
      return '<h4 id="garden-panel-title" tabindex="-1">Почва для всего сада</h4>'+
        '<p>Купленная почва остаётся у тебя. Ускорение роста действует на новые посадки.</p>'+
        '<div class="garden-soils">'+cards+'</div><p>Смена почвы перезапускает таймер. Пройденные циклы сохраняются.</p>';
    }
    function gardenGuide(){
      return '<h4 id="garden-panel-title" tabindex="-1">Как вырастить новый сорт</h4>'+
        '<ol class="garden-guide"><li><b>Посади деревья</b><p>Выбери семя и нажми на пустую грядку. Повторное нажатие на выбранное семя выключает посадку.</p></li>'+
        '<li><b>Оставь общую пустую грядку</b><p>Для скрещивания нужны два или три взрослых дерева. Иногда подходят два дерева одного вида. Каждое должно касаться пустой грядки стороной или углом. Если сочетание подходит, появится ✦ и счётчик циклов.</p></li>'+
        '<li><b>Дождись всходов</b><p>Когда таймер «Следующий цикл» дойдёт до нуля, на подходящей грядке прибавится один цикл. Например, на лесной земле два цикла длятся до 60 секунд. Опыление идёт, пока видна вкладка игры. Всходы растут и в закрытой игре.</p></li>'+
        '<li><b>Открой сорт</b><p>Выбери взрослый неизвестный гибрид и нажми «Открыть сорт». Получишь семя и рецепт. После открытия этот сорт тоже сможет участвовать в опылении.</p></li>'+
        '<li><b>Выпалывай сорняки</b><p>На свободных грядках иногда вырастает колючий сорняк. Он вдвое замедляет молодые деревья рядом, даже по диагонали. Нажми на сорняк и выбери «Выполоть».</p></li></ol>'+
        '<p>Взрослые ёлки на грядках дают до +'+clickLimit+'% к ручному клику и до +'+productionLimit+
        '% к автоупаковке. При заморозке рост, опыление и бонусы приостанавливаются.</p>';
    }
    function gardenControls(now){
      const time=gardenTime(now), cellIds=cells();
      const [,width,height]=layout();
      const next=layouts.find(([count])=>ownedRecord()<count);
      renderedGrowth=growth(time);
      renderedSecond=-1;
      const bonus=gardenBonus(garden,now);
      const sections=['Семена','Почва','Как играть'];
      const panels=[seedInfo>=0?gardenSeedDetails:gardenSeeds,gardenSoils,gardenGuide];
      const discovered=garden.discovered.length;
      const occupied=cellIds.length-cellIds.filter(empty).length;
      const weeds=cellIds.filter(id=>garden.weeds[id]).length;
      return '<div class="garden-game">'+gardenHero('Выращивай ёлочки по мотивам песен i-dle')+
        '<div class="garden-bonuses"><span>Ручной клик <b>+'+bonus.click+'%</b></span><span>Автоупаковка <b>+'+
        bonus.production+'%</b></span><span>Сорта <b>'+discovered+' / '+crosses.length+'</b></span></div>'+
        '<div class="garden-layout"><section class="garden-bed" aria-label="Грядки">'+
        '<header class="garden-bed-head"><div class="garden-bed-summary"><h4>Грядки <small>'+occupied+' / '+cellIds.length+
        (weeds?' · Сорняки '+weeds:'')+'</small></h4>'+command(soil().name,'garden-panel',1,false,' class="garden-soil-link"')+'</div>'+
        '<div class="garden-cycle"><p>'+(garden.frozenAt?
          'Сад заморожен':'Следующий цикл <b id="garden-cycle-clock">'+soil().seconds+' с</b>')+'</p>'+
        command('<span aria-hidden="true">❄</span>','freeze',0,false,' class="garden-freeze" aria-pressed="'+Boolean(garden.frozenAt)+
          '" title="'+(garden.frozenAt?'Разморозить':'Заморозить')+'" aria-label="'+(garden.frozenAt?'Разморозить':'Заморозить')+'"')+'</div></header>'+
        '<div class="garden-grid" style="--garden-columns:'+width+';--garden-rows:'+height+'">'+cellIds.map(id=>gardenPlot(garden.plots[id],id,time)).join('')+'</div>'+
        gardenDetail(time,cellIds)+'</section>'+
        '<aside class="garden-side" aria-label="Уход за оранжереей"><nav class="garden-panel-tabs" aria-label="Разделы оранжереи">'+
        sections.map((name,id)=>command(name,'garden-panel',id,false,
          ' aria-controls="garden-panel-scroll" aria-pressed="'+(gardenPanel===id)+'"')).join('')+'</nav>'+
        '<section id="garden-panel-scroll" class="garden-panel-scroll" data-panel="'+(gardenPanel===0&&seedInfo>=0?'seed-info':gardenPanel)+'" aria-label="'+sections[gardenPanel]+'" tabindex="0">'+panels[gardenPanel]()+'</section>'+
        '<div class="garden-expansion">'+(next?'<span>Лавок Шухуа <b>'+ownedRecord()+' / '+next[0]+'</b> · поле '+next[1]+'×'+next[2]+'</span>':
          '<span>Поле 5×5 · максимум</span>')+
        command('К линии Шухуа','lines',0,false,' class="garden-line-link"')+'</div></aside></div></div>';
    }
    function tradeBasis(id,count){
      return Math.round(market.costs[id]*count/market.stock[id]);
    }
    const signed=n=>(n>0?'+':'')+money(n);
    const hamperReward=()=>450+Math.floor(Math.min(50000,api.rate()*12));
    let marketItem=0;
    function marketControls(now){
      const slot=marketSlot(now);
      renderedSlot=slot;
      const cards=goods.map((item,i)=>{
        const current=priceAt(i,slot);
        const sell=Math.floor(current*.92);
        const stock=market.stock[i];
        const mean=stock?decimal.format(market.costs[i]/stock):'нет';
        const prices=Array.from({length:6},(_,index)=>priceAt(i,slot-5+index));
        const trend=current-prices.at(-2);
        const chart=prices.map((value,index)=>'<i style="--quote-height:'+Math.round(100*value/Math.max(...prices))+
          '%" title="'+(index===5?'Сейчас':(5-index)+' мин. назад')+' · '+value+'"></i>').join('');
        const result=stock>=batch?sell*batch-tradeBasis(i,batch):null;
        const noRoom=stock+batch>stockCap;
        const noMoney=api.balance()<current*batch;
        return '<article class="market-item'+(i===marketItem?' is-featured':'')+'"><header>'+icon(7+i)+'<div><h4>'+item.name+'</h4><p>Цена покупки · <strong>'+money(current)+'</strong>'+
          '<span class="market-trend '+(trend<0?'is-down':'')+'">'+(trend>0?'+':'')+trend+' за минуту</span></p></div></header>'+
          '<div class="market-chart" role="img" aria-label="Последние 6 цен: '+prices.join(', ')+'">'+chart+'</div>'+
          '<dl><div><dt>На складе</dt><dd>'+stock+' / '+stockCap+'</dd></div><div><dt>Средняя закупка</dt><dd>'+mean+'</dd></div></dl>'+
          '<div class="market-trades">'+command('Купить ×'+batch+' · '+money(current*batch),'buy',i,noRoom||noMoney)+
          command('Продать ×'+batch+' · '+money(sell*batch)+(result===null?'':' <small>Итог '+signed(result)+'</small>'),'sell',i,stock<batch)+'</div>'+
          (noRoom?'<small>На складе нет места для этой партии</small>':noMoney?'<small>Не хватает подарков на покупку</small>':'')+'</article>';
      }).join('');
      const net=(market.profit>0?'+':'')+moneyLabel(market.profit);
      const products='<nav class="market-products" aria-label="Товары биржи">'+goods.map((good,id)=>
        command(good.name,'market-item',id,false,' aria-pressed="'+(id===marketItem)+'"')).join('')+'</nav>';
      const sent=market.hamperDay===marketDay(now);
      const ready=hamper.every((count,id)=>market.stock[id]>=count);
      return banner('market','Биржа мандаринов','Покупай товары за подарки и продавай, когда цена поднимется. Котировки меняются каждую минуту.')+
        '<div class="market-strip"><span>Баланс <b>'+moneyLabel(api.balance())+'</b></span><span>Итог сделок <b>'+net+'</b></span>'+
        '<span>До смены цен <b id="market-clock">…</b></span></div>'+
        '<div class="market-batches" aria-label="Размер партии"><b>Партия</b>'+periods.map(value=>
          command('×'+value,'batch',value,false,' aria-pressed="'+(batch===value)+'"')).join('')+'</div>'+
        products+'<div class="market-list">'+cards+'</div><p class="mini-hint">Итог продажи уже учитывает удержание 8% и стоимость закупки партии.</p>'+
        '<section class="market-hamper"><div><h4>Заказ на праздничный набор</h4><p>Мандарины ×4 · хлопушки ×3 · мишура ×2</p></div>'+
        (sent?'<strong>Сегодня отправлен ✓</strong>':command('Сдать · +'+money(hamperReward())+' подарков','hamper',0,!ready))+'</section>';
    }
    function markup(){
      const now=Date.now();
      const available=gameNames.map((_,id)=>id).filter(api.gameUnlocked);
      if(!available.length){
        return '<section class="mini-games-locked"><h3>Мини-игры пока закрыты</h3>'+
          '<p>Купи упаковочный стол Миён, чтобы открыть первую игру. Остальные будут появляться по мере покупки станков.</p>'+
          command('К первому станку','first-line',0,false,' class="winter-button"')+'</section>';
      }
      if(!available.includes(screen))openGame(available[0]);
      return '<nav class="mini-tabs" aria-label="Новогодние мини-игры">'+
        available.map(i=>command('<span class="mini-tab-full">'+gameNames[i]+'</span><span class="mini-tab-short" aria-hidden="true">'+
          ['Ёлки','Биржа','Узлы','Ритм','Бюро','Раскрой'][i]+'</span>','screen',i,false,
          ' aria-label="'+gameNames[i]+'" aria-pressed="'+(screen===i)+'"')).join('')+
        '</nav>'+[gardenControls,marketControls,moon.markup,rhythm.markup,plush.markup,paper.markup][screen](now);
    }
    function live(now,root){
      if(screen<0)return;
      if(screen===5){paper.live(now);return;}
      if(screen===4)return;
      if(screen===3){rhythm.live(now,root);return;}
      if(screen===2){moon.live(now);return;}
      if(screen===0){
        if(!unlocked())return;
        const second=Math.floor(now/1000);
        if(second===renderedSecond)return;
        renderedSecond=second;
        const time=gardenTime(now);
        if(growth(time)!==renderedGrowth){api.refresh();return;}
        root.querySelectorAll('[data-garden-price]').forEach(button=>{
          button.disabled=api.balance()<Number(button.dataset.gardenPrice);
        });
        const clock=root.querySelector('#garden-cycle-clock');
        if(clock)clock.textContent=(nextCycle?secondsLeft(nextCycle,now):soil().seconds)+' с';
        root.querySelectorAll('[data-garden-timer]').forEach(label=>{
          const plot=garden.plots[Number(label.dataset.gardenTimer)];
          const left=secondsLeft(plot.readyAt,time);
          const progress=Math.max(0,Math.min(1,(time-plot.plantedAt)/(plot.readyAt-plot.plantedAt)));
          const text=left+' с';
          const counter=label.querySelector('b');
          if(counter.textContent!==text){
            counter.textContent=text;
            label.querySelector('.plant-meter i').style.width=Math.round(100*progress)+'%';
          }
        });
      }else{
        const slot=marketSlot(now);
        if(renderedSlot!==slot){api.refresh();return;}
        const label=root.querySelector('#market-clock');
        const remaining=secondsLeft((slot+1)*minute,now);
        const text=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
        if(label&&label.textContent!==text)label.textContent=text;
      }
    }
    function sendHamper(now){
      const today=marketDay(now);
      if(market.hamperDay===today||!hamper.every((count,id)=>market.stock[id]>=count))return;
      const basis=hamper.reduce((total,count,id)=>total+tradeBasis(id,count),0);
      const reward=hamperReward();
      if(!api.sell(reward,basis)){api.tell('На счёте нет места для награды');return;}
      hamper.forEach((count,id)=>{
        market.costs[id]-=tradeBasis(id,count);
        market.stock[id]-=count;
      });
      market.hamperDay=today;
      market.profit=Math.max(-Number.MAX_SAFE_INTEGER,Math.min(Number.MAX_SAFE_INTEGER,market.profit+reward-basis));
      api.changed('Праздничный набор отправлен · результат '+signed(reward-basis)+' подарков.');
    }
    function trade(id,buy,now){
      if(!goods[id])return;
      const slot=marketSlot(now);
      if(slot!==renderedSlot){
        api.tell('Цены обновились. Проверь новую сумму перед сделкой');
        api.refresh();
        return;
      }
      const price=priceAt(id,slot);
      if(buy){
        const total=price*batch;
        if(market.stock[id]+batch>stockCap||!api.spend(total))return;
        market.stock[id]+=batch;
        market.costs[id]+=total;
        api.changed('Куплено '+batch+' шт. за '+money(total)+' подарков');
      }else{
        const stock=market.stock[id];
        if(stock<batch)return;
        const revenue=Math.floor(price*.92)*batch;
        const basis=tradeBasis(id,batch);
        if(!api.sell(revenue,basis)){
          api.tell('На счёте нет места для подарков от продажи');
          return;
        }
        market.costs[id]-=basis;
        market.stock[id]-=batch;
        const profit=revenue-basis;
        market.profit=Math.min(Number.MAX_SAFE_INTEGER,Math.max(-Number.MAX_SAFE_INTEGER,market.profit+profit));
        api.changed('Продано '+batch+' шт. за '+money(revenue)+' подарков · результат '+(profit>0?'+':'')+money(profit));
      }
    }
    function act(action,id){
      const now=Date.now();
      if(action==='lines'||action==='first-line'){
        api.openLine(action==='first-line'?WorkshopPuzzles.paperLine:gardenLine);
        return;
      }
      if(action==='screen'){
        if(!openGame(id))return;
        api.tell('');
        api.refresh();
        return;
      }
      if(!api.gameUnlocked(screen))return;
      if(screen===4||screen===5){
        const prefix=screen===4?'plush-':'paper-';
        if(action.startsWith(prefix))(screen===4?plush:paper).act(action.slice(prefix.length),id);
        return;
      }
      if(screen===3){
        if(action.startsWith('rhythm-'))rhythm.act(action.slice(7),id);
        return;
      }
      if(screen===2){
        if(action.startsWith('moon-'))moon.act(action.slice(5),id,now);
        return;
      }
      if(screen===1){
        if(action==='batch'&&periods.includes(id)){batch=id;api.refresh();}
        else if(action==='market-item'&&goods[id]){marketItem=id;api.refresh();}
        else if(action==='buy'||action==='sell')trade(id,action==='buy',now);
        else if(action==='hamper')sendHamper(now);
        return;
      }
      if(action==='garden-panel'&&Number.isInteger(id)&&id>=0&&id<3){
        gardenPanel=id;
        seedInfo=-1;
        api.refresh();
        api.focusGardenPanel();
        return;
      }
      if(action==='seed-info'&&gardenPanel===0&&trees[id]){
        seedInfo=id;
        api.refresh();
        api.focusGardenPanel();
        return;
      }
      if(action==='seed-back'&&id===seedInfo){
        seedInfo=-1;
        api.refresh();
        api.focusSeedInfo(id);
        return;
      }
      if(action.startsWith('seed-hint-')&&id===seedInfo&&trees[id]?.parents&&!known(id)){
        const level=garden.hintLevels[id]??0, tier=hintTiers[level];
        if(!tier||action!=='seed-hint-'+(level+1)||!api.spend(hintPrice(trees[id],tier)))return;
        garden.hintLevels[id]=level+1;
        api.changed('Открыта подсказка '+(level+1)+' для сорта №'+(id+1));
        api.focusGardenPanel();
        return;
      }
      if(action==='buy-soil'&&soils[id]?.price&&!garden.purchasedSoils.includes(id)){
        if(!api.spend(soils[id].price))return;
        garden.purchasedSoils.push(id);
        api.changed('Куплена почва · '+soils[id].name);
        api.focusGardenPanel();
        return;
      }
      const time=gardenTime(now);
      const cellIds=cells();
      if(action==='freeze'){
        if(garden.frozenAt){
          garden.paused+=Math.max(0,now-garden.frozenAt);
          garden.frozenAt=0;
        }else garden.frozenAt=now;
        nextCycle=0;
        api.changed(garden.frozenAt?'Оранжерея заморожена':'Оранжерея оттаяла');
        return;
      }
      if(action==='soil'&&garden.purchasedSoils.includes(id)&&!garden.frozenAt&&id!==garden.soil){
        garden.soil=id;
        nextCycle=now+soil().seconds*1000;
        api.changed('Выбрана почва · '+soil().name);
        return;
      }
      if(action==='cancel-move'){
        moveFrom=-1;
        api.refresh();
        return;
      }
      if(action==='plot'&&cellIds.includes(id)){
        removing=-1;
        selected=id;
        if(moveFrom>=0){
          if(!empty(id))return;
          garden.plots[id]=garden.plots[moveFrom];
          garden.plots[moveFrom]=null;
          garden.progress[id]=null;
          moveFrom=-1;
          adjustGrowth(time);
          invalidate(time);
          api.changed('Растение пересажено на грядку '+bedNumber(id));
        }else if(!empty(id)||preferred(id,time)||!plantable()){
          api.refresh();
          if(!garden.plots[id])api.focusBed();
        }else plantSelected(id,time);
        return;
      }
      if(moveFrom>=0)return;
      if(action==='plant'&&id===selected&&cellIds.includes(id)&&empty(id)&&plantable()){
        plantSelected(id,time);
      }else if(action==='weed'&&id===selected&&garden.weeds[id]){
        garden.weeds[id]=false;
        adjustGrowth(time);
        api.changed('Сорняк выполот. Грядка '+bedNumber(id)+' свободна');
      }else if(action==='seed'&&garden.seeds[id]){
        seed=seed===id?-1:id;
        removing=-1;
        api.refresh();
      }else if(action==='refill'&&canRefill(id)){
        garden.seeds[id]=1;
        removing=-1;
        api.changed('Получено семя · '+trees[id].name);
      }else if(id===selected&&garden.plots[id]){
        const plot=garden.plots[id];
        if(action==='move'&&cellIds.some(empty)){
          removing=-1;
          moveFrom=id;
          api.refresh();
        }else if(action==='remove'){
          removing=id;
          api.refresh();
        }else if(action==='cancel-removal'){
          removing=-1;
          api.refresh();
        }else if(action==='confirm-removal'&&removing===id){
          garden.plots[id]=null;
          removing=-1;
          invalidate(time);
          api.changed('Растение удалено. Грядка '+bedNumber(id)+' свободна');
        }else if(action==='harvest'&&removing<0&&ready(plot,time)&&garden.seeds[plot.type]<seedCap){
          const fresh=Boolean(trees[plot.type].parents&&!garden.harvested.includes(plot.type));
          if(fresh)garden.harvested.push(plot.type);
          garden.seeds[plot.type]++;
          garden.plots[id]=null;
          invalidate(time);
          const cards=fresh?api.gardenReward?.():null;
          const reward=cards?(cards.granted?' · Открытки на склад +'+cards.granted:'')+
            (cards.pending?' · Остальные открытки ждут места на складе':''):'';
          api.changed(fresh?'Собрано первое семя · '+trees[plot.type].name+reward:'Семя вернулось в запас. Грядка свободна');
        }
      }
    }
    function openGame(id){
      if(!api.gameUnlocked(id))return false;
      if(screen===3&&id!==3)rhythm.pause();
      screen=id;
      seed=moveFrom=removing=seedInfo=-1;
      return true;
    }
    function introduction(){
      const seen=screen===5?games.miyeon.introSeen:games.seenIntros.includes(screen);
      return !seen&&api.gameUnlocked(screen)?helpFor(screen):null;
    }
    function dismissIntroduction(id){
      if(introduction()?.id!==id)return;
      if(id===5)games.miyeon.introSeen=true;
      else games.seenIntros.push(id);
      api.changed();
    }
    function openDaily(id){
      if(id===2)moon.act('level',MoonKnots.dailyId,Date.now());
      else if(id===5)paper.act('daily',0);
    }
    return {markup,live,act,advance,openGame,openDaily,introduction,dismissIntroduction,isGarden:()=>screen===0,isMarket:()=>screen===1,isMoon:()=>screen===2,
      isRhythm:()=>screen===3,isPaper:()=>screen===5,rhythmKey:rhythm.key,pauseRhythm:rhythm.pause,rhythmVolume:rhythm.setVolume};
  }
  return {restore,attach,gardenBonus,gardenLine,helpFor,isUnlocked};
})();
