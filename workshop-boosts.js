'use strict';

const WorkshopBoosts = (() => {
  const catalog = [
    {id:'flow',group:'shop',name:'Поточная упаковка',art:'upgrades/ribbon-stack',lines:[5],cost:150e3,factor:1.4},
    {id:'double-run',group:'shop',name:'Двойной тираж',art:'factory/moon-box',lines:[10],cost:12e9,factor:2},
    {id:'late-shift',group:'shop',name:'Синхронная смена',art:'upgrades/rhythm-tag',lines:[12],cost:220e9,factor:1.5},
    {id:'polar-standard',group:'shop',name:'Полярный стандарт',art:'factory/aurora-card',lines:[15],cost:65e12,factor:1.6},
    {id:'hand-batch',group:'hand',name:'Ручная сборка партии',art:'upgrades/yuqi-mittens',lines:[9],cost:4e9,clickShare:1/3},
    {id:'hand-finish',group:'hand',name:'Упаковка на ходу',art:'upgrades/aurora-ribbons',lines:[13],after:'hand-batch',cost:1.1e12,clickShare:1/2},
    {id:'press-rollers',group:'line',name:'Двойное тиснение Миён',art:'lines/line-6',lines:[6],cost:900e3,factor:1.5},
    {id:'ribbon-feeder',group:'line',name:'Сменные катушки Минни',art:'lines/line-7',lines:[7],cost:6e6,factor:1.5},
    {id:'tag-sorter',group:'line',name:'Сортировка в такт Соён',art:'lines/line-8',lines:[8],cost:45e6,factor:1.6},
    {id:'plush-rack',group:'line',name:'Укладочный стол Юци',art:'lines/line-9',lines:[9],cost:330e6,factor:1.7},
    {id:'letter-sorter',group:'line',name:'Почтовые лотки Шухуа',art:'lines/line-10',lines:[10],cost:3e9,factor:1.75},
    {id:'postcard-pack',group:'pair',name:'Упаковка с открыткой',art:'line-links/postcard-pack',lines:[10,11],cost:16e9,factor:1.45,part:4,recipes:[1,2,3,5,6],workshop:'−1 открытка в каждом наборе с открытками'},
    {id:'rhythm-pack',group:'pair',name:'Упаковка в такт',art:'line-links/rhythm-pack',lines:[8,12],cost:130e9,factor:1.55,part:2,recipes:[2,3],workshop:'−1 ярлык в открытке под сиянием и полуночном наборе'},
    {id:'caravan-stock',group:'pair',name:'Запас в дорогу',art:'line-links/caravan-stock',lines:[9,13],cost:950e9,factor:1.6,part:3,recipes:[1,3,5],workshop:'−1 игрушка в тёплой, полуночной и заячьей посылках'}
  ];
  const byId = new Map(catalog.map(boost=>[boost.id,boost]));

  function restore(saved){
    return Array.isArray(saved)?[...new Set(saved.filter(id=>byId.has(id)))]:[];
  }
  function ready(boost,game){
    return boost.lines.every(id=>game.owned[id]>0)&&(!boost.after||game.boosts.includes(boost.after));
  }
  const links = catalog.filter(boost=>boost.group==='pair');

  function effects(purchased,lineCount,oldLinks=[]){
    const effects={production:1,lines:Array(lineCount).fill(1),clickShare:0};
    for(const id of purchased){
      const boost=byId.get(id);
      if(boost.group==='shop')effects.production*=boost.factor;
      else if(boost.group==='hand')effects.clickShare=Math.max(effects.clickShare,boost.clickShare);
      else if(boost.group!=='pair'||oldLinks.includes(id))for(const line of boost.lines)effects.lines[line]*=boost.factor;
    }
    return effects;
  }
  function recipeLink(recipe,part,purchased){
    return links.find(boost=>boost.part===part&&boost.recipes.includes(recipe)&&purchased?.includes(boost.id));
  }
  function recipeCosts(parts,recipe,game){
    return parts.map((need,part)=>{
      const paper=part===0&&game.winter.games.miyeon.best.filter(Boolean).length>=5?1:0;
      const link=recipeLink(recipe,part,game.boosts)?1:0;
      return Math.max(0,need-paper-link);
    });
  }

  function stationProduction(levels){
    const count=levels.filter(Boolean).length;
    return count>=8?1.45:count>=5?1.30:count>=2?1.15:1;
  }

  function savingTime(balance,earned,rate,quote,unlock){
    const deficit=(goal,total)=>{
      if(goal<=total)return 0;
      return typeof goal==='bigint'||typeof total==='bigint'?Number(BigInt(goal)-BigInt(total)):goal-total;
    };
    const missing=Math.max(deficit(quote,balance),deficit(unlock,earned));
    return missing===0?0:rate>0?missing/rate:Infinity;
  }

  function clickProduction(gifts,rate){
    if(rate<=0)return 0;
    const fullRate=rate*.2;
    if(gifts<=fullRate)return gifts;
    const excess=gifts-fullRate;
    // Leave every bonus useful while keeping the factory contribution below 40% of a second.
    return fullRate+fullRate*(excess/(fullRate+excess));
  }
  return {catalog,restore,ready,effects,links,recipeLink,recipeCosts,stationProduction,savingTime,clickProduction};
})();
