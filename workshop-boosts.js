'use strict';

const WorkshopBoosts = (() => {
  const catalog = [
    {id:'flow',group:'shop',name:'Поточная упаковка',art:'upgrades/ribbon-stack',lines:[5],cost:150e3,factor:1.4},
    {id:'double-run',group:'shop',name:'Двойной тираж',art:'factory/moon-box',lines:[10],cost:12e9,factor:2},
    {id:'late-shift',group:'shop',name:'Синхронная смена',art:'upgrades/rhythm-tag',lines:[12],cost:220e9,factor:1.5},
    {id:'polar-standard',group:'shop',name:'Полярный стандарт',art:'factory/aurora-card',lines:[15],cost:65e12,factor:1.6},
    {id:'hand-batch',group:'hand',name:'Ручная сборка партии',art:'upgrades/yuqi-mittens',lines:[9],cost:4e9,clickShare:1/3},
    {id:'hand-finish',group:'hand',name:'Упаковка на ходу',art:'upgrades/aurora-ribbons',lines:[13],after:'hand-batch',cost:1.1e12,clickShare:1/2},
    {id:'press-rollers',group:'line',name:'Двойное тиснение Миён',lines:[6],cost:900e3,factor:1.5},
    {id:'ribbon-feeder',group:'line',name:'Сменные катушки Минни',lines:[7],cost:6e6,factor:1.5},
    {id:'tag-sorter',group:'line',name:'Сортировка в такт Соён',lines:[8],cost:45e6,factor:1.6},
    {id:'plush-rack',group:'line',name:'Укладочный стол Юци',lines:[9],cost:330e6,factor:1.7},
    {id:'letter-sorter',group:'line',name:'Почтовые лотки Шухуа',lines:[10],cost:3e9,factor:1.75}
  ];
  const byId = new Map(catalog.map(boost=>[boost.id,boost]));

  function restore(saved){
    return Array.isArray(saved)?[...new Set(saved.filter(id=>byId.has(id)))]:[];
  }
  function ready(boost,game){
    return boost.lines.every(id=>game.owned[id]>0)&&(!boost.after||game.boosts.includes(boost.after));
  }
  function effects(purchased,lineCount){
    const effects={production:1,lines:Array(lineCount).fill(1),clickShare:0};
    for(const id of purchased){
      const boost=byId.get(id);
      if(boost.group==='shop')effects.production*=boost.factor;
      else if(boost.group==='hand')effects.clickShare=Math.max(effects.clickShare,boost.clickShare);
      else for(const line of boost.lines)effects.lines[line]*=boost.factor;
    }
    return effects;
  }

  function stationProduction(levels){
    const count=levels.filter(Boolean).length;
    return count>=8?1.45:count>=5?1.30:count>=2?1.15:1;
  }

  function clickProduction(gifts,rate){
    if(rate<=0)return 0;
    const fullRate=rate*.2;
    if(gifts<=fullRate)return gifts;
    const excess=gifts-fullRate;
    // Leave every bonus useful while keeping the factory contribution below 40% of a second.
    return fullRate+fullRate*(excess/(fullRate+excess));
  }
  return {catalog,restore,ready,effects,stationProduction,clickProduction};
})();
