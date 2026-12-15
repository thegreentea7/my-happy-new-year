'use strict';

const WorkshopAlbum = (() => {
  const series = [
    {name:'Цветочная почта', color:'#d9758e', icon:0, cost:180, bonus:5,
      artwork:'flower-mail', description:'Цветочный почтовый павильон у заснеженной площади.',
      pieces:[[0,3,'Коробка с цветочной печатью'],[1,2,'Лунный бант'],[2,1,'Ярлык посылки']]},
    {name:'Плюшевый вагон', color:'#cb8557', icon:3, cost:75000, bonus:6,
      artwork:'plush-carriage', description:'Тёплый вагон с красными сиденьями и плюшевым кроликом.',
      pieces:[[3,4,'Кролик Юци'],[4,2,'Снежная открытка'],[5,1,'Билет в вагон']]},
    {name:'Лунная почта', color:'#9475bd', icon:7, cost:9e9, bonus:7,
      artwork:'moon-mail', description:'Лунное почтовое ателье с видом на заснеженные крыши.',
      pieces:[[0,10,'Коробка Миён'],[7,3,'Серебристая лента'],[10,1,'Открытка Шухуа']]},
    {name:'Перламутровый витраж', color:'#cc8192', icon:6, cost:180e9, bonus:8,
      artwork:'pearl-window', description:'Зимняя галерея с яркими цветочными витражами.',
      pieces:[[6,5,'Перламутровое тиснение'],[8,3,'Ритм-ярлык'],[11,2,'Витринный набор']]},
    {name:'Огоньки на гастролях', color:'#a880bc', icon:15, cost:450e12, bonus:9,
      artwork:'tour-lights', description:'Праздничная сцена с огнями и видом на зимнюю ярмарку.',
      pieces:[[12,3,'Лунная гирлянда'],[13,2,'Дорожный кролик'],[15,1,'Конфетти']]},
    {name:'Сияние для Неверлендов', color:'#62aa91', icon:17, cost:1.4e15, bonus:10,
      artwork:'neverland-aurora', description:'Снежная станция с новогодним экспрессом под северным сиянием.',
      pieces:[[14,3,'Запись полуночного эфира'],[16,2,'Полярная открытка'],[17,1,'Билет под северным сиянием']]}
  ];
  function ready(item,owned){
    return item.pieces.every(([line,quantity])=>owned[line]>=quantity);
  }
  function boost(completed,line){
    return completed.reduce((sum,id)=>sum+(series[id].pieces.some(([index])=>index===line)?series[id].bonus:0),0);
  }
  return {series,ready,boost};
})();
