'use strict';

const WorkshopTasks = (() => {
  const count = scores => scores.filter(Boolean).length;
  const track = (id, group, title, label, link, read, tiers) => tiers.map(target => ({
    id:id+'-'+target, track:id, group, title, link,
    goals:game=>[{label, target, progress:read(game)}]
  }));
  const arcade = (id, title, label, screen, read, tiers) =>
    track(id,'arcade',title,label,['mini',screen],game=>read(game.winter.games),tiers);
  const catalog = [
    ...track('wrap','shop','Ручная упаковка','Подарков упаковано вручную',['wrap'],game=>game.clicks,
      [25,150,500,1500,4500]),
    ...track('lines','shop','Расширение мастерской','Разных линий куплено',['lines'],game=>count(game.owned),
      [1,3,6,9,11,12,15,18]),
    ...track('equipment','shop','Настройка станков','Разных станков улучшено',['equipment'],game=>count(game.levels),
      [1,2,3,5,8,12]),
    ...track('album','shop','Фабричные серии','Серий собрано',['album'],game=>game.series.length,
      [1,3,5,6]),
    {
      id:'shop-window', track:'shop-window', group:'shop', title:'Партия для витрины',
      link:['factory'], supplies:[[0,120],[4,120]],
      goals:game=>[
        {label:'Станков Почты Шухуа куплено',target:1,progress:game.owned[10]},
        {label:'Коробки на складе',target:120,progress:game.winter.parts[0]},
        {label:'Открытки на складе',target:120,progress:game.winter.parts[4]}
      ]
    },
    {id:'lantern-workshop-bridge',track:'lantern-workshop-bridge',group:'rail',title:'Пуск фонарной мастерской',
      link:['rail'],goals:game=>[
        {label:'Первый рейс «Фонарная мастерская»',target:1,progress:Number(game.winter.postcards.includes(7))}
      ]},
    {id:'winter-pop-up-bridge',track:'winter-pop-up-bridge',group:'shop',title:'Партия для зимнего поп-апа',
      link:['equipment'],goals:game=>[
        {label:'Почта Шухуа открыта',target:1,progress:Number(Boolean(game.owned[10]))},
        {label:'Разных станков настроено',target:3,progress:count(game.levels)}
      ]},
    {id:'station-market-bridge',track:'station-market-bridge',group:'rail',title:'Праздничный тираж',
      link:['rail'],goals:game=>[
        {label:'Первый рейс «Ярмарка на станции»',target:1,progress:Number(game.winter.postcards.includes(8))}
      ]},
    ...arcade('paper','Раскрой Миён','Раскроев пройдено',5,games=>count(games.miyeon.best),
      [1,5,12,24,36]),
    ...arcade('moon','Лунные узлы','Узоров решено',2,games=>count(games.moon.best),
      [1,12,30,60,100]),
    ...arcade('rhythm','Репетиция полуночи','Выступлений с точностью от 80%',3,games=>games.rhythm.best.filter(score=>score>=80).length,
      [1,3,6,9]),
    ...arcade('plush','Бюро Юци','Уровней пройдено',4,games=>count(games.yuqi.best),
      [1,4,8,16,32]),
    ...arcade('garden','Оранжерея Шухуа','Новых сортов выведено',0,games=>games.garden.discovered.length,
      [1,3,5,10,18]),
    ...arcade('market','Биржа мандаринов','Подарков чистой прибыли',1,games=>games.market.profit,
      [250,2500,12000]),
    ...track('postcards','rail','Открытки с маршрутов','Открыток получено',['rail'],game=>game.winter.postcards.length,
      [1,2,3,5,9]),
    ...track('runs','rail','Рейсы экспресса','Доставок завершено',['rail'],
      game=>game.winter.routeRuns.reduce((sum,runs)=>sum+runs,0),
      [3,8,16,30])
  ];
  const byId = new Map(catalog.map(task=>[task.id,task]));

  const {readGiftTotal,saveGiftTotal}=WorkshopNumbers;

  function rewardFor(rate){
    const whole=Math.trunc(rate);
    const fractional=Math.floor((rate-whole)*60+1e-9);
    const gifts=BigInt(whole)*60n+BigInt(fractional);
    return gifts<10n?10n:gifts;
  }
  function restore(saved){
    return Object.fromEntries(catalog.flatMap(({id})=>{
      const reward=readGiftTotal(saved?.[id]);
      return reward>0n?[[id,saveGiftTotal(reward)]]:[];
    }));
  }
  const eligible=(game,task)=>task.group!=='arcade'||WinterGames.isUnlocked(game.owned,task.link[1]);
  const complete=(game,task)=>task.goals(game).every(goal=>goal.progress>=goal.target);
  function lockRewards(game,rate){
    let changed=false;
    for(const task of catalog){
      if(game.taskRewards[task.id]||game.taskRewardQuotes[task.id]||!eligible(game,task)||!complete(game,task))continue;
      game.taskRewardQuotes[task.id]=saveGiftTotal(rewardFor(rate));
      changed=true;
    }
    return changed;
  }
  function inspect(game,task,rate){
    const goals=task.goals(game).map(goal=>({...goal,progress:Math.max(0,Math.min(goal.target,goal.progress))}));
    const locked=readGiftTotal(game.taskRewardQuotes[task.id]);
    return {task,goals,paid:game.taskRewards[task.id]||0,
      ready:goals.every(goal=>goal.progress===goal.target),
      reward:locked??rewardFor(rate),locked:locked!==null};
  }
  function claim(game,id){
    const task=byId.get(id);
    const reward=readGiftTotal(game.taskRewardQuotes[id]);
    if(!task||!reward||game.taskRewards[id]||!eligible(game,task)||!complete(game,task))return 0n;
    for(const [part,amount] of task.supplies??[])game.winter.parts[part]-=amount;
    game.taskRewards[id]=saveGiftTotal(reward);
    delete game.taskRewardQuotes[id];
    return reward;
  }
  function releaseReserve(game){
    const amount=game.taskRewardReserve;
    game.taskRewardReserve=0;
    return amount;
  }
  return {catalog,eligible,restore,inspect,claim,lockRewards,rewardFor,releaseReserve};
})();
