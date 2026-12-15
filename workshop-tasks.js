'use strict';

const WorkshopTasks = (() => {
  const count = scores => scores.filter(Boolean).length;
  const track = (id, group, title, label, link, read, tiers) => tiers.map(([target, minimum, seconds]) => ({
    id:id+'-'+target, track:id, group, title, link, minimum, seconds,
    goals:game=>[{label, target, progress:read(game)}]
  }));
  const arcade = (id, title, label, screen, read, tiers) =>
    track(id,'arcade',title,label,['mini',screen],game=>read(game.winter.games),tiers);
  const catalog = [
    ...track('wrap','shop','Ручная упаковка','Подарков упаковано вручную',['wrap'],game=>game.clicks,
      [[25,90,20],[150,400,30],[500,8e3,45],[1500,320e3,60],[4500,35e6,90]]),
    ...track('lines','shop','Расширение мастерской','Разных линий куплено',['lines'],game=>count(game.owned),
      [[1,30,20],[3,700,30],[6,55e3,60],[9,30e6,90],[11,900e6,120],[12,5e9,150],[15,360e9,180],[18,18e12,240]]),
    ...track('equipment','shop','Настройка станков','Разных станков улучшено',['equipment'],game=>count(game.levels),
      [[1,2500,40],[2,50e3,75],[3,180e3,60],[5,18e6,90],[8,550e6,120],[12,18e9,180]]),
    ...track('album','shop','Фабричные серии','Серий собрано',['album'],game=>game.series.length,
      [[1,15e3,45],[3,42e6,90],[5,2.5e9,120],[6,35e9,180]]),
    {
      id:'shop-window', track:'shop-window', group:'shop', title:'Партия для витрины',
      minimum:5e9, seconds:120, link:['factory'], supplies:[[0,120],[4,120]],
      goals:game=>[
        {label:'Станков Почты Шухуа куплено',target:1,progress:game.owned[10]},
        {label:'Коробки на складе',target:120,progress:game.winter.parts[0]},
        {label:'Открытки на складе',target:120,progress:game.winter.parts[4]}
      ]
    },
    {id:'lantern-workshop-bridge',track:'lantern-workshop-bridge',group:'rail',title:'Пуск фонарной мастерской',
      minimum:55e6,seconds:210,link:['rail'],goals:game=>[
        {label:'Первый рейс «Фонарная мастерская»',target:1,progress:Number(game.winter.postcards.includes(7))}
      ]},
    {id:'winter-pop-up-bridge',track:'winter-pop-up-bridge',group:'shop',title:'Партия для зимнего поп-апа',
      minimum:8e9,seconds:210,link:['equipment'],goals:game=>[
        {label:'Почта Шухуа открыта',target:1,progress:Number(Boolean(game.owned[10]))},
        {label:'Разных станков настроено',target:3,progress:count(game.levels)}
      ]},
    {id:'station-market-bridge',track:'station-market-bridge',group:'rail',title:'Праздничный тираж',
      minimum:35e9,seconds:240,link:['rail'],goals:game=>[
        {label:'Первый рейс «Ярмарка на станции»',target:1,progress:Number(game.winter.postcards.includes(8))}
      ]},
    ...arcade('paper','Раскрой Миён','Раскроев пройдено',5,games=>count(games.miyeon.best),
      [[1,125,25],[5,2800,45],[12,450e3,60],[24,70e6,90],[36,900e6,120]]),
    ...arcade('moon','Лунные узлы','Узоров решено',2,games=>count(games.moon.best),
      [[1,200,25],[12,8500,45],[30,720e3,60],[60,93e6,90],[100,1.2e9,120]]),
    ...arcade('rhythm','Репетиция полуночи','Выступлений с точностью от 80%',3,games=>games.rhythm.best.filter(score=>score>=80).length,
      [[1,850,30],[3,42e3,45],[6,17e6,75],[9,900e6,120]]),
    ...arcade('plush','Бюро Юци','Дел раскрыто',4,games=>count(games.yuqi.best),
      [[1,1500,30],[4,17e3,45],[8,1.3e6,60],[16,110e6,90],[32,1.3e9,120]]),
    ...arcade('garden','Оранжерея Шухуа','Новых сортов выведено',0,games=>games.garden.discovered.length,
      [[1,5e3,30],[3,75e3,45],[5,3e6,75],[10,180e6,100],[18,1.5e9,150]]),
    ...arcade('market','Биржа мандаринов','Подарков чистой прибыли',1,games=>games.market.profit,
      [[250,800,30],[2500,9500,50],[12000,250e3,75]]),
    ...track('postcards','rail','Открытки с маршрутов','Открыток получено',['rail'],game=>game.winter.postcards.length,
      [[1,120e3,90],[2,4e6,120],[3,200e6,150],[5,40e9,180],[9,85e12,240]]),
    ...track('runs','rail','Рейсы экспресса','Доставок завершено',['rail'],
      game=>game.winter.routeRuns.reduce((sum,runs)=>sum+runs,0),
      [[3,260e3,90],[8,25e6,120],[16,1.2e9,150],[30,18e9,180]])
  ];
  const byId = new Map(catalog.map(task=>[task.id,task]));

  function restore(saved){
    return Object.fromEntries(catalog.flatMap(({id})=>{
      const reward=saved?.[id];
      return Number.isSafeInteger(reward)&&reward>0?[[id,reward]]:[];
    }));
  }
  function inspect(game,task,rate){
    const goals=task.goals(game).map(goal=>({...goal,progress:Math.max(0,Math.min(goal.target,goal.progress))}));
    return {task,goals,paid:game.taskRewards[task.id]||0,
      ready:goals.every(goal=>goal.progress===goal.target),
      reward:Math.floor(Math.min(task.minimum*3,Math.max(task.minimum,rate*task.seconds)))};
  }
  function claim(game,id,rate){
    const task=byId.get(id);
    if(!task)return 0;
    const {paid,ready,reward}=inspect(game,task,rate);
    if(paid||!ready)return 0;
    for(const [part,amount] of task.supplies??[])game.winter.parts[part]-=amount;
    game.taskRewards[id]=reward;
    game.taskRewardReserve=(game.taskRewardReserve||0)+reward;
    return reward;
  }
  function releaseReserve(game){
    const amount=game.taskRewardReserve;
    game.taskRewardReserve=0;
    return amount;
  }
  return {catalog,restore,inspect,claim,releaseReserve};
})();
