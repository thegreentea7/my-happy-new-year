'use strict';

async function startWorkshop() {

const byId = id => document.getElementById(id);
const storageKey = 'my-happy-new-year-gifts-v1';
const machines = [
  {name:'Упаковочный стол Миён', task:'Миён складывает первые коробки и ставит на них цветочную печать.', cost:15, output:.35, unlock:0, color:'#ff9db0'},
  {name:'Лунные банты Минни', task:'Минни завязывает лиловые ленты и подвешивает к бантам полумесяцы.', cost:90, output:1.5, unlock:60, color:'#cfacf6'},
  {name:'Конвейер Соён', task:'Соён задаёт ритм конвейеру и синхронизирует упаковку целых партий.', cost:540, output:7, unlock:300, color:'#ffc576'},
  {name:'Плюшевый цех Юци', task:'Юци рассаживает по коробкам красных плюшевых кроликов для MY.', cost:4200, output:32, unlock:2100, color:'#ffac7e'},
  {name:'Лавка Шухуа', task:'Шухуа добавляет открытки, ставит снежную печать и собирает наборы к отправке.', cost:36000, output:150, unlock:18000, color:'#a8e4e2'},
  {name:'Новогодний экспресс i-dle', task:'Вся пятёрка упаковывает подарки в вагонах и отправляет их к комьюнити MY.', cost:350000, output:750, unlock:175000, art:'train', color:'#ffe2a2'},
  {name:'Перламутровый пресс Миён', task:'Миён тиснит на коробках цветочные узоры.', cost:2.7e6, output:3600, unlock:1.1e6, color:'#ff9db0', actor:0},
  {name:'Ткацкая студия Минни', task:'Минни ткёт серебристые ленты с лунами и звёздами.', cost:19e6, output:18000, unlock:7.5e6, color:'#cfacf6', actor:1},
  {name:'Ритм-станция Соён', task:'Соён по нотам настраивает сортировку посылок.', cost:140e6, output:90000, unlock:55e6, color:'#ffc576', actor:2},
  {name:'Ателье Юци', task:'Юци шьёт крошечные шарфы для плюшевых кроликов.', cost:1.1e9, output:616000, unlock:440e6, color:'#ffac7e', actor:3},
  {name:'Почта Шухуа', task:'Шухуа подписывает открытки и сортирует письма для MY.', cost:9e9, output:3.01e6, unlock:3.6e9, color:'#a8e4e2', actor:4},
  {name:'Зимний поп-ап Миён и Шухуа', task:'Миён оформляет витрину, а Шухуа собирает наборы для гостей.', cost:73e9, output:14.7e6, unlock:29e9, color:'#ffb4be', actor:0},
  {name:'Лунная сцена Минни и Соён', task:'Дуэт сверяет световые гирлянды с ритмом праздничного трека.', cost:640e9, output:72.8e6, unlock:250e9, color:'#d4b8ff', actor:1},
  {name:'Караван Юци и Шухуа', task:'Юци и Шухуа укладывают плюшевых кроликов и открытки в дорожные наборы.', cost:5.5e12, output:350e6, unlock:2.2e12, color:'#ffb183', actor:3},
  {name:'Полуночный эфир i-dle', task:'Участницы по очереди выходят в эфир с сюрпризами для MY.', cost:42e12, output:1.68e9, unlock:17e12, color:'#ffe2a2', actor:2},
  {name:'Салют Минни и Юци', task:'Минни зажигает гирлянды, а Юци наполняет праздничные хлопушки конфетти.', cost:175e12, output:5.32e9, unlock:70e12, color:'#f0bce8', actor:1},
  {name:'Полярный почтамт Шухуа', task:'Шухуа и Миён отправляют наборы в самые дальние города.', cost:480e12, output:11.2e9, unlock:190e12, color:'#b5f0e9', actor:4},
  {name:'Полуночный экспресс i-dle', task:'Вся пятёрка везёт подарки сквозь северное сияние.', cost:1.2e15, output:25.2e9, unlock:480e12, art:'train', color:'#c5f3cc', actor:5, prop:'aurora'}
];

// Fictional in-game lines, in the same order as the equipment.
const wishes = [
  'Неверленды, пусть в новом году вам достанется подарок, о котором вы мечтали!',
  'Пусть даже в самую тёмную ночь для вас светит своя звезда, Неверленды.',
  'Неверленды, пусть в новом году всё получится в вашем собственном ритме!',
  'Желаю вам большого плюшевого объятия, даже если за окном метель!',
  'Неверленды, пусть к вам почаще приходят хорошие новости.',
  'Этот вагон для тёплых встреч. Неверленды, садитесь с нами!',
  'Пусть в новом году блестят не только коробки, но и ваши глаза!',
  'Я вплела в эту ленту луну на удачу. Она для вас, Неверленды.',
  'Пусть у каждой вашей мечты в новом году будет свой припев!',
  'Неверленды, пусть зимой вам будет тепло даже в самые морозные дни.',
  'Пишу вам первой: пусть новый год будет добрым!',
  'Мы оставили подарки у окна. Один точно с вашим именем!',
  'Неверленды, пусть в новом году у вас будет больше поводов танцевать!',
  'Берите с собой тепло и немного печенья. Хорошей дороги!',
  'Желаем вам услышать в полночь именно те слова, которых вы ждали.',
  'Загадывайте желание, Неверленды. Мы уже зажигаем огни!',
  'Даже на самый дальний север дойдёт открытка с нашим «любим вас».',
  'Пусть в новом году чудеса находят вас даже на самом дальнем маршруте.'
];

const LIMIT = Number.MAX_SAFE_INTEGER;
const LINE_CAP = 240;
const copyPrices = machines.map(({cost})=>{
  const prices=[];
  const limit=BigInt(LIMIT);
  let numerator=BigInt(cost);
  let denominator=1n;
  // Use the exact ratio 23/20 so rounding stays consistent for late-game prices.
  for(let copies=0;copies<LINE_CAP;copies++){
    const price=(numerator+denominator/2n)/denominator;
    if(price>limit)break;
    prices.push(Number(price));
    numerator*=23n;
    denominator*=20n;
  }
  return prices;
});
const lineIcon=i=>'art/lines/line-'+i+'.webp';
const upgradeSteps = [5,15,30,60];
const pairings = [
  {members:'Миён и Минни', names:['Коробка с лунным бантом','Перламутровый полумесяц','Лунный подарок к полуночи'], lines:[0,1], bonus:16, cost:1800},
  {members:'Миён и Соён', names:['Цветочный конвейер','Конвейер снежных печатей','Последняя партия перед боем курантов'], lines:[0,2], bonus:18, cost:7400},
  {members:'Миён и Юци', names:['Кролик под ёлку','Плюшевый набор с шарфом','Кролик едет на санях'], lines:[0,3], bonus:18, cost:56000},
  {members:'Миён и Шухуа', names:['Открытка с цветочной печатью','Письмо под сургучом','Последняя почта перед Новым годом'], lines:[6,4], bonus:20, cost:32e6},
  {members:'Минни и Соён', names:['Серебряный ритм','Серебряные ленты в такт','Лунная сцена под снегом'], lines:[7,8], bonus:22, cost:1.65e9},
  {members:'Минни и Юци', names:['Плюшевый лунный бант','Лунный шарф для кролика','Плюшевая ярмарка в полночь'], lines:[1,3], bonus:18, cost:48000},
  {members:'Минни и Шухуа', names:['Лунная почта','Открытки из Лунной бухты','Отправление у маяка'], lines:[7,10], bonus:24, cost:110e9},
  {members:'Соён и Юци', names:['Плюшевая партия','Плюшевая смена','Ночная отправка кроликов'], lines:[2,3], bonus:20, cost:65000},
  {members:'Соён и Шухуа', names:['Письма в такт','Ночная сортировка','Почтовая эстафета под сиянием'], lines:[8,10], bonus:24, cost:120e9},
  {members:'Юци и Шухуа', names:['Тёплая посылка для MY','Посылка с тёплым приветом','Сани с письмами и кроликами'], lines:[9,10], bonus:24, cost:125e9}
];
const duetStages = [
  {copies:5, bonus:0, priceFactor:1},
  {copies:10, bonus:8, priceFactor:7},
  {copies:18, bonus:20, priceFactor:32}
];
const duetCopyRequirements = duetStages.map(({copies},i)=>['Уровень '+(i+1),'По '+copies+' станков каждой линии']);
const savedDuetIds = {0:0,1:7,4:9};
// Older saves can retain a bonus to the exact stations that originally earned it.
const previousDuets = {
  2:{lines:[4,5],bonus:.35}, 3:{lines:[6,7],bonus:.40},
  5:{lines:[12,14],bonus:.60}, 6:{lines:[16,17],bonus:.80}
};
const machineLevelFactor = id=>id>=6?1.6:1.45;
const offlineHours = 12;
const offlinePercent = 35;
const specifications = [
  {name:'Лента с цветочной печатью', icon:'flower-seal', quote:'Для подарков, которые нельзя опознать по почерку', clicks:40, factor:2, cost:120},
  {name:'Двойной лунный узел', icon:'double-bow', quote:'Один узел для ленты, второй на случай Гринча', clicks:150, factor:3, cost:1200},
  {name:'Упаковка в ритме Соён', icon:'rhythm-tag', quote:'Завязывать в такт. На двенадцатом ударе можно съесть мандарин', clicks:500, factor:2, cost:30000, assist:.008},
  {name:'Ручная работа Юци', icon:'yuqi-mittens', quote:'Испытано на морозе и на слишком горячем какао', clicks:1500, factor:2, cost:1.5e6, assist:.012},
  {name:'Печать Шухуа', icon:'shuhua-seal', quote:'Печенье для Деда Мороза внесено в опись. Дальше след теряется', clicks:4500, factor:3, cost:85e6, assist:.020},
  {name:'Первый праздничный бант', icon:'red-bow', quote:'Прикрывает кривой угол. Два кривых угла требуют второго банта', clicks:12, add:1, cost:20},
  {name:'Запас атласных лент', icon:'ribbon-stack', quote:'По документам здесь пять мотков. Шестой опять ушёл играть с котом', clicks:110, add:3, cost:650},
  {name:'Портновские ножницы', icon:'wrapping-shears', quote:'Режут бумагу, ленты и планы лечь пораньше', clicks:380, add:10, cost:18000},
  {name:'Колокольчик упаковщика', icon:'gold-bell', quote:'Звонить, только если пора пить какао', clicks:1100, add:25, cost:300000},
  {name:'Запас перламутровых лент', icon:'pearl-ribbons', quote:'Отражают свет гирлянды и лёгкое осуждение кота', clicks:235, add:6, cost:2600},
  {name:'Ленты северного сияния', icon:'aurora-ribbons', quote:'В этом рулоне поместилась вся зима. Картонная втулка в комплекте', clicks:2100, add:32, cost:7.8e6}
];
const handTracks = [[5,6,9,10],[7,8],[0,1,2,3,4]];
const handUpgradeOrder = specifications.map((_,id)=>id)
  .sort((a,b)=>specifications[a].clicks-specifications[b].clicks);
function nextHandUpgrade(track){
  return track.find(id=>!game.hand.includes(id));
}
function duetBonus(pair,level){
  return level?pair.bonus+duetStages[level-1].bonus:0;
}
const equipmentQuotes = [
  'Первые три мандарина можно списать на прогрев станка',
  'Теперь бант держится даже после проверки котом',
  'Застрявший подарок достаточно назвать «секретным»',
  'Длинные уши в коробку укладываются последними',
  'Пожалуйста, не проверяйте, пролезет ли сюда целый оливье',
  'Следующая остановка там, где в термосе ещё есть чай',
  'После тиснения коробку хочется передарить вместе с упаковкой',
  'Станок не спит всю ночь. Это заметно по запасам какао',
  'Ярлык «хрупкое» можно наклеить на наше терпение',
  'Шарф длиной в два кроличьих уха, плюс запас на узел',
  'На письме можно написать «Срочно». Дед Мороз всё равно работает по часовым поясам',
  'Снег за стеклом настоящий. Поддельный снег уже утащил кот',
  'Со сцены всё в блёстках выглядит задумкой',
  'Кролик у окна опять просит билет без пересадок',
  'Просьба убрать мандарины подальше от микрофона',
  'Хлопушки пересчитаны. У соседей другая версия',
  'В графе «индекс» поместилась целая снежинка',
  'Северное сияние бесплатно, вагон-ресторан об этом пока не знает'
];
const orders = [
  {name:'Коробки для Миён', counter:'clicks', target:25, duration:60, unlock:300, reward:450},
  {name:'Лунная партия Минни', lines:[1,7], target:15000, duration:150, unlock:12000, reward:3500},
  {name:'Новогодние сани для MY', lines:[3,5], target:3e6, duration:240, unlock:1e6, reward:850000},
  {name:'Ночная почта Шухуа', lines:[4,10], target:2e9, duration:360, unlock:650e6, reward:420e6},
  {name:'Полночь по всему миру', lines:[12,14,17], target:2e13, duration:600, unlock:8e12, reward:4e12}
];

const {series} = WorkshopAlbum;

const {compact:fmt, compactParts, exact:exactNumber, label:numberLabel, show:showNumber, readGiftTotal, saveGiftTotal} = WorkshopNumbers;
const displayRate = n => fmt(n,true);
const rateLabel = n => numberLabel(n,true);
const orderTime = [16,35,45,60,85];
const orderFloors = [25,350,2600,180000,110e6];

function gifts(n) {
  if(typeof n==='bigint')n=Number(n%100n);
  const whole = Math.floor(n);
  const last = whole % 10;
  const ending = whole % 100;
  if (last === 1 && ending !== 11) return 'подарок';
  if (last >= 2 && last <= 4 && (ending < 12 || ending > 14)) return 'подарка';
  return 'подарков';
}
const displayGiftUnit = n => n >= 1_000_000 ? 'подарков' : gifts(n);
const amount = n => fmt(n)+' '+displayGiftUnit(n);
const exactAmount = n => exactNumber(n)+' '+gifts(n);
const amountLabel = n => numberLabel(n)+' '+displayGiftUnit(n);
function load(data,generation) {
  const defaults = {balance:0n, earned:0n, lifetime:0n, clicks:0, owned:machines.map(()=>0),
    levels:machines.map(()=>0), duetLevels:pairings.map(()=>0), previousPairs:[], duetEdition:3, productionCarry:0, hand:[], boosts:[], boostEdition:2, previousLinkBoosts:[], purchaseGoal:null, order:null, fulfilled:[], taskRewards:{}, taskRewardReserve:0, savedAt:0, series:[], albumBackdrop:null, winter:WinterActivities.restore(), events:GiftRain.restore(), shop:WinterShop.restore(), generation};
  try {
    if (!data || !Array.isArray(data.owned)) return defaults;
    const valid = n => Number.isSafeInteger(n) && n >= 0;
    const ids=(source, max)=>Array.isArray(source)?[...new Set(source.filter(i=>valid(i)&&i<max))]:[];
    const legacyDuetIds=data.duetEdition===2?ids(data.pairs,pairings.length):
      ids(data.pairs,7).filter(i=>i in savedDuetIds).map(i=>savedDuetIds[i]);
    const oldBoosts=WorkshopBoosts.restore(data.boostEdition===2?data.previousLinkBoosts:data.boosts);
    const earned=readGiftTotal(data.earned)??0n;
    const lifetime=readGiftTotal(data.lifetime)??earned;
    const collected=ids(data.series,series.length);
    return {
      generation:defaults.generation,
      balance:readGiftTotal(data.balance)??0n,
      earned,
      clicks:valid(data.clicks) ? data.clicks : 0,
      lifetime:lifetime>earned?lifetime:earned,
      owned:machines.map((_,i)=>valid(data.owned[i]) ? Math.min(data.owned[i],LINE_CAP) : 0),
      levels:machines.map((_,i)=>valid(data.levels?.[i])?Math.min(data.levels[i],upgradeSteps.length):0),
      duetEdition:3,
      duetLevels:pairings.map((_,i)=>data.duetEdition===3?
        (valid(data.duetLevels?.[i])?Math.min(data.duetLevels[i],duetStages.length):0):Number(legacyDuetIds.includes(i))),
      previousPairs:ids(data.duetEdition>=2?data.previousPairs:data.pairs,7).filter(i=>i in previousDuets),
      productionCarry:Number.isFinite(data.productionCarry)&&data.productionCarry>=0&&data.productionCarry<1?data.productionCarry:0,
      hand:ids(data.hand,specifications.length),
      boosts:WorkshopBoosts.restore(data.boosts),
      boostEdition:2,
      previousLinkBoosts:WorkshopBoosts.links.filter(link=>oldBoosts.includes(link.id)).map(link=>link.id),
      purchaseGoal:valid(data.purchaseGoal)&&data.purchaseGoal<machines.length?data.purchaseGoal:null,
      fulfilled:ids(data.fulfilled,orders.length),
      taskRewards:WorkshopTasks.restore(data.taskRewards),
      taskRewardReserve:valid(data.taskRewardReserve)?data.taskRewardReserve:0,
      series:collected,
      albumBackdrop:collected.includes(data.albumBackdrop)?data.albumBackdrop:null,
      winter:WinterActivities.restore(data.winter),
      events:GiftRain.restore(data.events),
      shop:WinterShop.restore(data.shop),
      order:readOrder(data.order,valid),
      savedAt:valid(data.savedAt)?data.savedAt:0
    };
  } catch { return defaults; }
}
function readOrder(active,valid){
  if(!valid(active?.id)||active.id>=orders.length||!valid(active.deadline)||!Number.isFinite(active.progress)||active.progress<0)return null;
  const legacy=orders[active.id];
  const target=valid(active.target)&&active.target?active.target:legacy.target;
  const sources=Array.isArray(active.sources)
    ? [...new Set(active.sources.filter(id=>legacy.lines?.includes(id)))] : null;
  return {
    id:active.id,deadline:active.deadline,progress:Math.min(active.progress,target),target,sources:sources?.length?sources:null,
    reward:valid(active.reward)&&active.reward?active.reward:legacy.reward
  };
}
const syncDetails = {
  saved: 'Сохранено в аккаунте',
  syncing: 'Есть изменения · синхронизация…',
  retrying: 'Сохранено на этом устройстве. Повторим синхронизацию автоматически.',
  unsaved: 'Есть несохранённый прогресс. Скачай копию или повтори подключение.',
  conflict: 'В аккаунте появилась другая версия. Скачай копию этой игры или открой версию из аккаунта.',
  'sign-in': 'Сеанс завершился. Скачай копию прогресса и войди снова.',
  unavailable: 'Не удалось проверить сохранение. Повтори подключение, чтобы открыть мастерскую.',
  guest: 'Прогресс хранится в этом браузере.'
};
function showSync(state){
  const urgent=['conflict','sign-in','unavailable','unsaved','retrying'].includes(state);
  const mode=byId('account-mode');
  const modeLabel=state==='guest'?'Прогресс на этом устройстве':urgent?'Проверь сохранение':'Облачное сохранение';
  if(mode.textContent!==modeLabel)mode.textContent=modeLabel;
  mode.dataset.warning=String(urgent);
  if(byId('account-status').textContent!==syncDetails[state])byId('account-status').textContent=syncDetails[state];
  byId('account-reload').hidden=state!=='conflict';
  byId('account-sync').hidden=!['unavailable','unsaved','retrying'].includes(state);
  byId('account-backup').hidden=!urgent;
  byId('account-retry-login').hidden=state!=='sign-in';
  byId('account-alert').hidden=!urgent;
  if(byId('account-alert-text').textContent!==syncDetails[state])byId('account-alert-text').textContent=syncDetails[state];
}
function saveSnapshot(state){
  return {...state,balance:saveGiftTotal(state.balance),earned:saveGiftTotal(state.earned),lifetime:saveGiftTotal(state.lifetime)};
}
function downloadProgress(snapshot){
  if(!snapshot)return;
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([JSON.stringify(saveSnapshot(snapshot))],{type:'application/json'}));
  link.href=url;
  link.download='my-happy-new-year-save.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const account=await GiftSave.connect(storageKey,showSync);
byId('account-sync').addEventListener('click',()=>account.unavailable?location.reload():void account.flush());
if(account.unavailable){
  showSync('unavailable');
  byId('game-loading').hidden=true;
  byId('account-backup').hidden=!account.backup();
  byId('account-backup').addEventListener('click',()=>downloadProgress(account.backup()));
  return;
}
const game = load(account.snapshot, account.generation);
const newGame=!game.clicks&&!game.lifetime&&!game.owned.some(Boolean);
const guideSeenKey=storageKey+'-guide-seen'+(game.generation?'-'+game.generation:'');
const trainingKey=guideSeenKey+'-training';
const firstSteps=byId('first-steps');
const firstStepTitle=byId('first-step-title');
const firstStepProgress=byId('first-step-progress');
const firstStepAction=byId('first-step-action');
let trainingActive=newGame;
try {
  const previousTraining=localStorage.getItem(trainingKey);
  if(previousTraining)trainingActive=previousTraining==='active';
  else if(newGame)localStorage.setItem(trainingKey,'active');
} catch {}
if(game.shop.toys.celebratedThrough===null)WorkshopToys.advanceMilestones(game.shop.toys,game.lifetime);
let boostEffects=WorkshopBoosts.effects(game.boosts,machines.length,game.previousLinkBoosts);
const orderMembers=[0,1,3,4,2];
for(const id of game.fulfilled){
  const member=orderMembers[id];
  if(game.winter.orders.includes(member))continue;
  game.winter.orders.push(member);
  WinterActivities.grantExperience(game.winter,member,12);
}
function canBuyLine(i){
  return game.owned[i]>0||game.earned>=machines[i].unlock;
}
function orderTerms(index){
  const duration=orderTime[index];
  if(index===0)return {duration,target:25,reward:Math.floor(40*winter.rewardBoost()),sources:null,available:true};
  const sources=orders[index].lines;
  const rate=income(sources);
  const target=Math.max(orderFloors[index],Math.min(1e15,Math.ceil(rate*duration*.78)));
  const available=rate*duration>=target;
  const rewardShare = index===1 ? .12 : .20+index*.025;
  return {duration,target,reward:Math.ceil(target*rewardShare*winter.rewardBoost()),sources,available};
}
let lastTick = performance.now();
const store = byId('machines');
const gift = byId('gift');
const stage = byId('gift-stage');
const packingFocusTarget=()=>gift.hidden?
  stage.querySelector('button:not([hidden]):not(:disabled):not([aria-disabled="true"])')??stage:gift;
const status = byId('status');
const rows = [];
const crewActions = [
  'Миён складывает коробку и закрывает её крышкой.',
  'Минни завязывает лиловый бант с полумесяцем.',
  'Соён направляет коробки по движущемуся конвейеру.',
  'Юци опускает красного вислоухого кролика в коробку.',
  'Шухуа вкладывает открытку и ставит печать.',
  'Все пять участниц i-dle сидят в вагонах экспресса, который едет по заснеженной улице.'
];
const workshopList = byId('workshop-machines');
const workshopScroll = workshopList.parentElement;
const balanceDisplay = byId('balance');
const balanceNumber = byId('balance-number');
const balanceSuffix = byId('balance-suffix');
let shownBalance = null;
let shownEquipment = '';
let productionView = 'lines';
const productionUpgradeTabs={
  upgrades:{events:'События',shop:'Выпуск',hand:'Ручная упаковка'},
  equipment:{line:'Мастерские участниц',pair:'Связки линий',levels:'Уровни станков',duets:'Дуэты'}
};
const selectedProductionGroup={upgrades:'events',equipment:'line'};
let bulk = 1;
let productionSignature = '';
let albumSignature = '';
const shopDialog = byId('winter-shop');
const eventUpgrades=Object.entries(WinterShop.upgrades);
const albumPanel = byId('shop-album');
const albumHelp = byId('album-help-toggle');
let rateSummaryHTML='', rateContentKey='';
let shownRhythmSeconds=0;
const rhythmSeconds=now=>Math.max(0,Math.ceil((game.winter.games.rhythm.bonusUntil-now)/1000));
let resetting = false;
let donating = false;

function save() {
  if(resetting)return;
  game.savedAt=Date.now();
  const snapshot=saveSnapshot(game);
  if(!account.save(account.online?structuredClone(snapshot):snapshot)&&!account.online)showSync('unsaved');
}
function lineProductionFactors(i) {
  const current = pairings.reduce((bonus,pair,id)=>
    pair.lines.includes(i)?bonus+duetBonus(pair,game.duetLevels[id])/100:bonus,1);
  const shared = game.previousPairs.reduce((bonus,id)=>bonus+(previousDuets[id].lines.includes(i)?previousDuets[id].bonus:0),current);
  return {
    station:machineLevelFactor(i)**game.levels[i], duets:shared, album:1+WorkshopAlbum.boost(game.series,i)/100,
    ...winter.productionFactors(i,machines[i]), shop:boostEffects.production, upgrades:boostEffects.lines[i],
    tuning:WorkshopBoosts.stationProduction(game.levels)
  };
}
function lineOutput(i,factors=lineProductionFactors(i)) {
  const {station,duets,album,legacy,experience,garden,bow,shop,upgrades,tuning}=factors;
  return machines[i].output*station*duets*album*(legacy*experience*garden*bow)*shop*upgrades*tuning;
}
function income(lines=null) {
  const sum=lines
    ? lines.reduce((total,i)=>total+lineOutput(i)*game.owned[i],0)
    : machines.reduce((total,_,i)=>game.owned[i]?total+lineOutput(i)*game.owned[i]:total,0);
  return Math.min(LIMIT,sum);
}
function clickYield(nextUpgrade,rate=income(),clickShare=boostEffects.clickShare) {
  return clickReading(rate,Date.now(),nextUpgrade,clickShare).total;
}
function clickReading(rate,now,nextUpgrade,clickShare=boostEffects.clickShare,progress=winter.handProgress()) {
  const active=nextUpgrade===undefined?game.hand:[...game.hand,nextUpgrade];
  const bonus=active.reduce((total,id)=>total+(specifications[id].add??0),0);
  const multiplier=active.reduce((total,id)=>total*(specifications[id].factor??1),1);
  const base=(1+bonus)*multiplier;
  const assist=active.reduce((total,id)=>total+(specifications[id].assist||0),0);
  const machineBonus=Math.floor(rate*assist);
  const packingBonus=Math.max(0,rate*clickShare-base);
  const goalBonus=(rate/winter.bowBoost('production'))*progress.percent/100;
  const {weekly,garden,bow,rhythm}=winter.clickFactors(now);
  const multiplierWithBonuses=weekly*garden*bow*rhythm;
  const baseWithBonuses=base*multiplierWithBonuses;
  const supportBeforeLimit=(Math.max(machineBonus,packingBonus)+goalBonus)*multiplierWithBonuses;
  const support=WorkshopBoosts.clickProduction(supportBeforeLimit,rate);
  const event=PackingEvents.handFactor(game.events.scene,now);
  const rounded=Math.round((baseWithBonuses+support)*event);
  return {baseWithBonuses,machineBonus,packingBonus,goalBonus,weekly,garden,bow,rhythm,supportBeforeLimit,support,event,
    capped:rounded>LIMIT,total:Math.min(LIMIT,rounded)};
}
function copyPrice(i,copies) {
  return copyPrices[i][copies]??Infinity;
}
function purchase(i,quantity=bulk) {
  const maximum=quantity==='max';
  const remaining=Math.max(0,copyPrices[i].length-game.owned[i]);
  const requested=maximum?remaining:Math.min(quantity,remaining);
  let cost=0n;
  for(let count=0;count<requested;count++){
    const price=BigInt(copyPrice(i,game.owned[i]+count));
    if(maximum&&cost+price>game.balance)return {count,cost};
    cost+=price;
  }
  return {count:requested,cost};
}
function earn(count) {
  const packed=BigInt(Math.floor(count))+BigInt(WorkshopTasks.releaseReserve(game));
  game.balance+=packed;
  game.earned+=packed;
  game.lifetime+=packed;
  if(packed>0n)WinterShop.unlockSections(game.shop,game.balance,game.series.length>0);
}
function progressOrder(counter,amount,occurred=Date.now()){
  const active=game.order;
  if(!active||occurred>active.deadline)return;
  const order=orders[active.id];
  if((order.counter||'production')===counter)active.progress=Math.min(active.target,active.progress+amount);
}
function settle() {
  const now = performance.now();
  const elapsed = now-lastTick;
  const seconds = elapsed/1000;
  const wallTime=Date.now();
  const bonusSeconds=GiftRain.takeBoost(game.events,wallTime)/1000;
  if (seconds <= 0 && !bonusSeconds) return false;
  const intervalStart=wallTime-elapsed;
  const intervalEnd=wallTime;
  const scene=game.events.scene;
  const bonusEnd=Math.min(wallTime,game.events.boostUntil);
  const bonusStart=bonusEnd-bonusSeconds*1000;
  const bonusWork=bonusSeconds-PackingEvents.frostSeconds(scene,bonusStart,bonusEnd);
  const lost=PackingEvents.lostSeconds(scene,intervalStart,intervalEnd);
  lastTick = now;
  const batch = income()*(Math.max(0,seconds-lost)+bonusWork);
  if (!batch) return false;
  const produced=batch+game.productionCarry;
  const packed=Math.floor(produced+1e-9);
  game.productionCarry=Math.max(0,produced-packed);
  earn(packed);
  const materialTime=Math.max(0,seconds-PackingEvents.frostSeconds(scene,intervalStart,intervalEnd));
  if(materialTime)winter.produce(materialTime);
  const active=game.order;
  if(active && orders[active.id].counter!=='clicks'){
    const allowed=Math.max(0,Math.min(intervalEnd,active.deadline)-intervalStart)/1000;
    const allowedBonus=Math.max(0,bonusSeconds-Math.max(0,bonusEnd-active.deadline)/1000)-
      PackingEvents.frostSeconds(scene,bonusStart,Math.min(bonusEnd,active.deadline));
    const allowedLoss=PackingEvents.lostSeconds(scene,intervalStart,Math.min(intervalEnd,active.deadline));
    const work=Math.max(0,allowed-allowedLoss)+allowedBonus;
    if(work)progressOrder('production',income(active.sources)*work,active.deadline);
  }
  return true;
}

function mountLine(i) {
  const machine=machines[i];
  const row = document.createElement('li');
  row.className = 'machine';
  row.id='workshop-line-'+i;
  row.innerHTML = '<button type="button" class="machine-info" aria-expanded="false"><img src="'+lineIcon(i)+'" width="144" height="144" alt=""><span aria-hidden="true">i</span></button>'+
    '<div class="machine-copy"><strong></strong><p class="machine-wish"></p></div>'+
    '<dl class="machine-stats" hidden></dl><div class="control"><button type="button" class="buy"></button><small class="line-gain"></small></div>';
  row.querySelector('strong').textContent = machine.name;
  row.querySelector('.machine-wish').textContent = '«'+wishes[i]+'»';
  const miniGame=i===WinterGames.gardenLine?['Выращивание ёлок',winter.openGarden]:
    i===MoonKnots.line?['Лунные узлы',winter.openMoon]:
    i===MidnightRehearsal.line?['Репетиция полуночи',winter.openRhythm]:
    i===WorkshopPuzzles.plushLine?['Плюшевое бюро Юци',winter.openPlush]:
    i===WorkshopPuzzles.paperLine?['Раскрой Миён',winter.openPaper]:null;
  if(miniGame){
    const miniLink=document.createElement('button');
    miniLink.type='button';
    miniLink.className='line-mini-link';
    miniLink.textContent=miniGame[0];
    miniLink.addEventListener('click',miniGame[1]);
    row.querySelector('.machine-copy').append(miniLink);
  }
  row.style.setProperty('--member-color',machine.color);
  const buy = row.querySelector('.buy');
  const info = row.querySelector('.machine-info');
  const stats = row.querySelector('.machine-stats');
  stats.id='machine-stats-'+i;
  stats.setAttribute('aria-label','Статистика · '+machine.name);
  info.setAttribute('aria-label','Статистика · '+machine.name);
  info.setAttribute('aria-controls',stats.id);
  let pinned=false, hovering=false;
  function reveal(open){
    stats.hidden=!open;
    info.setAttribute('aria-expanded',String(open));
    if(open)updateStats(stats,i);
  }
  info.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'){hovering=true;reveal(true);}
  });
  row.addEventListener('pointerleave',()=>{
    hovering=false;
    if(!pinned)reveal(false);
  });
  info.addEventListener('click',()=>{
    pinned=!pinned;
    reveal(pinned);
  });
  row.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!stats.hidden){
      event.stopPropagation();
      pinned=false;hovering=false;reveal(false);
      info.focus();
    }
  });
  row.addEventListener('focusout',event=>{
    if(!hovering&&!row.contains(event.relatedTarget)){pinned=false;reveal(false);}
  });
  buy.addEventListener('click',()=>buyMachine(i));
  const later=rows.slice(i+1).find(Boolean);
  store.insertBefore(row,later?.row??null);
  return {row,buy,stats,gain:row.querySelector('.line-gain')};
}
function updateStats(stats,i) {
  const owned=game.owned[i], rate=lineOutput(i), total=rate*owned;
  const next=purchase(i,1);
  const available=canBuyLine(i)?purchase(i,'max').count:0;
  const entries=[
    ['У тебя',numberLabel(owned)],
    ['Одна линия / сек.',rateLabel(rate)],
    ['Одна линия / мин.',rateLabel(rate*60)],
    ['Все твои / сек.',rateLabel(total)],
    ['Все твои / мин.',rateLabel(total*60)],
    ['Цена следующей копии',!next.count?'Достигнут максимум':amountLabel(next.cost)],
    ['Рост цены','+15% за каждую купленную'],
    ['Хватает на покупку',canBuyLine(i)?numberLabel(available):'Закрыто']
  ];
  if(next.count){
    const minutes=Number(next.cost)/rate/60;
    const estimate=minutes<1?Math.ceil(minutes*60)+' сек.':minutes<60?Math.ceil(minutes)+' мин.':
      minutes<1440?displayRate(minutes/60)+' ч.':displayRate(minutes/1440)+' сут.';
    entries.splice(-1,0,['Окупаемость одной копии',estimate]);
  }
  const part=winter.lineParts(i);
  if(part)entries.splice(-1,0,['Детали этой линии / мин.',rateLabel(part.rate)+' · '+part.name]);
  const html=entries.map(([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>').join('');
  if(stats.innerHTML!==html)stats.innerHTML=html;
}
function updateWorkshop() {
  const signature = [game.owned,game.levels].join('|');
  if (signature === shownEquipment) return;
  shownEquipment = signature;
  const hasEquipment = game.owned.some(Boolean);
  byId('workshop-empty').hidden = hasEquipment;
  workshopScroll.hidden = !hasEquipment;
  const shelves = machines.flatMap((machine,i)=>{
    const owned = game.owned[i];
    if (!owned) return [];
    const shelf = document.createElement('li');
    shelf.className = 'workshop-shelf';
    shelf.style.setProperty('--member-color',machine.color);
    shelf.innerHTML = '<div class="shelf-title"><strong></strong><span class="shelf-count"></span></div><div class="illustrated-room" role="img"></div><div class="shelf-scene" aria-hidden="true"></div>';
    shelf.querySelector('strong').textContent = machine.name;
    shelf.querySelector('.shelf-count').textContent = '×'+fmt(owned)+(game.levels[i]?' · Ур. '+(game.levels[i]+1):'');
    shelf.querySelector('.shelf-count').setAttribute('aria-label','Куплено '+fmt(owned));
    const room = shelf.querySelector('.illustrated-room');
    room.setAttribute('aria-label',crewActions[i]||machine.task);
    if(machine.art==='train'){
      room.classList.add('illustrated-train');
      room.classList.toggle('midnight-train',machine.prop==='aurora');
      room.innerHTML='<img class="journey-landscape" src="art/rail-landscape.webp" alt="" loading="lazy">'+
        '<img class="journey-engine" src="art/rail-train.webp" alt="" loading="lazy"><span class="journey-snow" aria-hidden="true"></span>';
    } else {
      room.innerHTML='<img class="room-picture" src="art/rooms/room-'+i+'.webp" alt="" width="640" height="320" loading="lazy">';
    }
    const scene = shelf.querySelector('.shelf-scene');
    scene.hidden = owned < 2;
    for (let copy=1; copy<Math.min(owned,4); copy++) {
      const icon = document.createElement('img');
      icon.className = 'shelf-icon';
      icon.src = lineIcon(i);
      icon.width = icon.height = 144;
      icon.alt = '';
      icon.loading = 'lazy';
      scene.append(icon);
    }
    if (owned>4) {
      const extra = document.createElement('span');
      extra.className = 'shelf-extra';
      extra.textContent = '+'+fmt(owned-4);
      scene.append(extra);
    }
    return [shelf];
  });
  workshopList.replaceChildren(...shelves);
}
const actionsDialog=byId('actions-dialog');
const actionsList=byId('actions-list');
const actionsGroups=byId('actions-groups');
const pinnedRoutePanel=byId('pinned-route');
const workshopGoal=byId('workshop-goal');
let goalAction=null;
let pinnedRoutePlan=null;
let pinnedRouteMarkup='';
const purchaseGoal=byId('purchase-goal');
const purchasePlan=byId('purchase-plan');
const purchaseOptions=byId('purchase-options');
purchaseGoal.innerHTML='<option value="">Следующая новая линия</option>'+machines.map((machine,id)=>
  '<option value="'+id+'">'+machine.name+'</option>').join('');
purchaseGoal.value=game.purchaseGoal??'';
let plannedLine=-1, plannedUpgrades=[];
const taskBoard=byId('workshop-task-board');
let taskTab=null;
let taskReceipt='';
let visibleActions=new Map();
let actionsLayout='';
const productionScroll=byId('production-scroll');
const productionPanel=productionScroll.closest('.store');
function replaceProductionContent(panel,html,prepare){
  const scrollTop=productionScroll.scrollTop;
  const viewport=scrollTop?productionScroll.getBoundingClientRect():null;
  let anchor, anchorTop;
  if(viewport){
    for(const card of panel.querySelectorAll('[data-production-card]')){
      const bounds=card.getBoundingClientRect();
      if(bounds.height&&bounds.bottom>viewport.top&&bounds.top<viewport.bottom){
        anchor=card.dataset.productionCard;
        anchorTop=bounds.top;
        break;
      }
    }
  }
  panel.innerHTML=html;
  panel.dataset.content=html;
  prepare?.();
  const replacement=anchor&&panel.querySelector('[data-production-card="'+anchor+'"]');
  productionScroll.scrollTop=replacement?.getClientRects().length?
    productionScroll.scrollTop+replacement.getBoundingClientRect().top-anchorTop:scrollTop;
}
let targetHighlight=null;
function clearHighlight(root){
  if(!targetHighlight||root&&targetHighlight.root!==root)return;
  window.clearTimeout(targetHighlight.timer);
  const requestedLine=targetHighlight.selector==='#store-note';
  targetHighlight.root.querySelector('[data-target-highlight]')?.removeAttribute('data-target-highlight');
  targetHighlight=null;
  if(requestedLine)updateStoreNote();
}
function restoreHighlight(root){
  if(targetHighlight?.root===root)root.querySelector(targetHighlight.selector)?.setAttribute('data-target-highlight','');
}
function highlightTarget(root,selector){
  if(!root.querySelector(selector))return;
  clearHighlight();
  targetHighlight={root,selector,timer:window.setTimeout(clearHighlight,5000)};
  restoreHighlight(root);
}
function openWorkshopLine(id,single=false,{highlight=false}={}){
  if(single&&bulk!==1){
    bulk=1;
    for(const option of byId('bulk-controls').querySelectorAll('button')){
      option.setAttribute('aria-pressed',String(option.value==='1'));
    }
  }
  changeProduction('lines');
  const row=rows[id]?.row;
  const lockedNote=highlight&&!row&&machines[id]?byId('store-note'):null;
  if(highlight&&row)highlightTarget(productionPanel,'#'+row.id);
  else if(lockedNote){
    lockedNote.dataset.requestedLine=String(id);
    highlightTarget(productionPanel,'#store-note');
    updateStoreNote();
  }
  (row||lockedNote)?.scrollIntoView({block:highlight?'center':'nearest',inline:'nearest'});
  const link=!single&&game.owned[id]?row?.querySelector('.line-mini-link'):null;
  (link||row?.querySelector('.buy:not(:disabled)')||row?.querySelector('.machine-info')||lockedNote||
    document.querySelector('[data-view="lines"]')).focus({preventScroll:true});
}
function openProductionAction(view,selector,{highlight=false}={}){
  changeProduction(view);
  const target=byId(view+'-panel').querySelector(selector);
  const group=target?.closest('[data-production-group]');
  if(group)selectProductionGroup(view,group.dataset.productionGroup);
  for(let detail=target?.closest('details');detail;detail=detail.parentElement.closest('details'))detail.open=true;
  if(highlight&&target)highlightTarget(productionPanel,selector);
  target?.scrollIntoView({block:highlight?'center':'nearest',inline:'nearest'});
  const button=target?.matches('button:not(:disabled)')?target:target?.querySelector('button:not(:disabled)');
  (button||(highlight&&target?.querySelector('h3'))||document.querySelector('[data-view="'+view+'"]')).focus({preventScroll:true});
}
function albumSeriesTarget(){
  const missing=series.map((item,id)=>({item,id})).filter(({id,item})=>!game.series.includes(id)&&
    item.pieces.every(([line])=>canBuyLine(line)));
  const missingCopies=item=>item.pieces.reduce((sum,[line,count])=>sum+Math.max(0,count-game.owned[line]),0);
  return missing.find(({item})=>WorkshopAlbum.ready(item,game.owned)&&item.cost<=game.balance)?.id??
    missing.sort((a,b)=>missingCopies(a.item)-missingCopies(b.item)||a.item.cost-b.item.cost)[0]?.id;
}
function openWorkshopAlbum(id,{highlight=Number.isInteger(id)}={}){
  shopView.open('album');
  if(!game.shop.access.album)return;
  const index=Number.isInteger(id)?id:highlight?albumSeriesTarget():undefined;
  const selector=index===undefined?'.album-head':'#album-series-'+index;
  if(highlight)highlightTarget(albumPanel,selector);
  const target=index===undefined?null:albumPanel.querySelector(selector);
  target?.scrollIntoView({block:'nearest',inline:'nearest'});
  (target?.querySelector('button:not(:disabled)')||target?.querySelector('h3')||byId('winter-shop-close')).focus({preventScroll:true});
}
function pricedAction(key,title,price,label,action){
  const left=BigInt(price)-game.balance;
  return {key,title,ready:left<=0,text:left>0?'Накопи ещё '+amount(left)+' · цена '+amount(price)+'.':amount(price)+'.',
    label,action};
}
function lineAction(id){
  const title=machines[id].name;
  const unlock=BigInt(machines[id].unlock)-game.earned;
  const action=()=>openWorkshopLine(id,true,{highlight:true});
  if(unlock>0&&!game.owned[id]){
    return {key:'line-'+id,title,ready:false,text:'До открытия упакуй ещё '+amount(unlock)+'.',
      label:'К производству',action};
  }
  const {cost}=purchase(id,1);
  const task=pricedAction('line-'+id,game.owned[id]?'Ещё один станок · '+title:title,cost,cost<=game.balance?'К покупке':'К линии',action);
  if(task.ready)task.text='Цена '+amount(cost)+' · +'+displayRate(lineOutput(id))+' подарков/с.';
  return task;
}
function stationAction(id){
  const openLine=()=>openWorkshopLine(id,true,{highlight:true});
  if(!game.owned[id])return {...lineAction(id),action:openLine};
  if(game.levels[id]>=upgradeSteps.length)return null;
  const title='Улучшить станок · '+machines[id].name;
  const label='К станку';
  const action=()=>openProductionAction('equipment','[data-station-card="'+id+'"]',{highlight:true});
  const missing=upgradeTarget(id)-game.owned[id];
  if(missing>0)return {key:'equipment-'+id,ready:false,title,text:'Для улучшения нужно ещё '+fmt(missing)+' шт.',
    label:'К покупке',action:openLine};
  return pricedAction('equipment-'+id,title,upgradePrice(id),label,action);
}
function productionActions(now){
  const tasks=[];
  const boost=WorkshopBoosts.catalog.find(item=>!game.boosts.includes(item.id)&&WorkshopBoosts.ready(item,game)&&item.cost<=game.balance);
  if(boost){
    const view=boost.group==='shop'||boost.group==='hand'?'upgrades':'equipment';
    tasks.push(pricedAction('boost-'+boost.id,boost.name,boost.cost,'К улучшению',
      ()=>openProductionAction(view,'[data-boost-card="'+boost.id+'"]')));
  }
  if(readyWorkshopRewards().length){
    tasks.push({key:'workshop-task',ready:true,title:'Награды за задания',
      text:'Подарки ждут на доске заданий производства.',label:'К наградам',action:openWorkshopRewards});
  }
  if(!game.clicks&&!game.owned.some(Boolean)){
    tasks.push({key:'wrap',ready:true,title:'Первый подарок',text:'Упакуй подарок, чтобы начать копить на стол Миён.',
      label:'К подарку',action:()=>gift.focus()});
  }
  const unowned=machines.findIndex((_,id)=>!game.owned[id]);
  if(unowned>=0)tasks.push(lineAction(unowned));

  const nextCopy=machines.map((_,id)=>{
    if(!game.owned[id])return null;
    const {count,cost}=purchase(id,1);
    return count&&cost<=game.balance?{id,wait:Number(cost)/lineOutput(id)}:null;
  }).filter(Boolean).sort((a,b)=>a.wait-b.wait)[0];
  if(nextCopy)tasks.push(lineAction(nextCopy.id));

  const nextUpgrades=handTracks.map(nextHandUpgrade).filter(id=>id!==undefined&&game.clicks>=specifications[id].clicks);
  const hand=nextUpgrades.sort((a,b)=>specifications[a].cost-specifications[b].cost)[0];
  if(hand!==undefined){
    const item=specifications[hand];
    tasks.push(pricedAction('hand-'+hand,item.name,item.cost,'К усилению',
      ()=>openProductionAction('upgrades','[data-hand-card="'+hand+'"]')));
  }
  const equipment=machines.findIndex((_,id)=>game.levels[id]<upgradeSteps.length&&game.owned[id]>=upgradeTarget(id)&&upgradePrice(id)<=game.balance);
  if(equipment>=0){
    tasks.push(stationAction(equipment));
  }
  const album=series.findIndex((item,id)=>!game.series.includes(id)&&WorkshopAlbum.ready(item,game.owned));
  if(album>=0){
    tasks.push(pricedAction('album','Серия «'+series[album].name+'»',series[album].cost,'В альбом',()=>openWorkshopAlbum(album)));
  }
  const active=game.order;
  if(active){
    const ready=active.progress>=active.target;
    const text=ready?'Награда · '+amount(active.reward)+'.':
      now>active.deadline?'Время вышло. Можно повторить заказ.':fmt(active.progress)+' / '+fmt(active.target)+'.';
    tasks.push({key:'production-order',title:orders[active.id].name,text,ready:ready||now>active.deadline,
      label:'К заданию',action:()=>openTimedWork('.production-card')});
  }else{
    const available=orders.findIndex((_,id)=>!game.fulfilled.includes(id)&&canTakeOrder(id)&&orderTerms(id).available);
    if(available>=0){
      tasks.push({key:'production-order',title:orders[available].name,ready:true,text:'Можно взять задание производства.',
        label:'К заданию',action:()=>openTimedWork('[data-production-action="order"][data-id="'+available+'"]')});
    }
  }
  return tasks;
}
function savingDuration(seconds){
  if(seconds<60)return Math.max(1,Math.ceil(seconds))+' сек.';
  if(seconds<3600)return Math.ceil(seconds/60)+' мин.';
  if(seconds<86400)return displayRate(seconds/3600)+' ч.';
  return displayRate(seconds/86400)+' дн.';
}
function stationGain(id,rate){
  const next=game.levels.map((level,line)=>line===id?level+1:level);
  const oldBonus=WorkshopBoosts.stationProduction(game.levels);
  const nextBonus=WorkshopBoosts.stationProduction(next);
  const gain=lineOutput(id)*game.owned[id]*(machineLevelFactor(id)-1);
  return Math.min(LIMIT,(rate+gain)*nextBonus/oldBonus)-rate;
}
function renderPurchasePlan(){
  if(purchasePlan.hidden||!purchasePlan.open||productionView!=='lines')return;
  const next=machines.findIndex((_,id)=>!game.owned[id]);
  const id=game.purchaseGoal??(next<0?machines.length-1:next);
  const line=machines[id], {count,cost}=purchase(id,1);
  const unlock=game.owned[id]?0:line.unlock;
  const rate=income();
  const time=WorkshopBoosts.savingTime(game.balance,game.earned,rate,cost,unlock);
  plannedLine=id;
  const estimate=count?(time===0?'Можно купить сейчас · '+amount(cost):
    'Копить · '+(Number.isFinite(time)?'≈ '+savingDuration(time)+' · ':'')+amount(cost)):
    'Линия куплена полностью';
  showNumber(byId('purchase-estimate'),estimate,count?exactAmount(cost):'');
  byId('purchase-open').hidden=!count;
  const choices=[];
  if(count&&time>0){
    for(let i=0;i<machines.length;i++){
      const price=copyPrice(i,game.owned[i]);
      if(i!==id&&canBuyLine(i)&&price<=game.balance)choices.push({kind:'line',price,gain:lineOutput(i),
        name:machines[i].name+' ×1',action:()=>openWorkshopLine(i,true)});
      if(game.levels[i]<upgradeSteps.length&&game.owned[i]>=upgradeTarget(i)&&upgradePrice(i)<=game.balance){
        choices.push({kind:'boost',price:upgradePrice(i),gain:stationGain(i,rate),name:'Улучшить '+machines[i].name,
          action:()=>stationAction(i)?.action()});
      }
    }
    for(const boost of WorkshopBoosts.catalog){
      if(!['shop','line'].includes(boost.group)||game.boosts.includes(boost.id)||boost.cost>game.balance||
        !WorkshopBoosts.ready(boost,game))continue;
      choices.push({kind:'boost',price:boost.cost,gain:(boost.group==='shop'?rate:income(boost.lines))*(boost.factor-1),
        name:boost.name,action:()=>openProductionAction(boost.group==='shop'?'upgrades':'equipment','[data-boost-card="'+boost.id+'"]')});
    }
  }
  const best={};
  for(const choice of choices){
    const after=WorkshopBoosts.savingTime(game.balance-BigInt(choice.price),game.earned,Math.min(LIMIT,rate+choice.gain),cost,unlock);
    if(Number.isFinite(after)&&(!best[choice.kind]||after<best[choice.kind].after))best[choice.kind]={...choice,after};
  }
  plannedUpgrades=[best.line,best.boost].filter(Boolean);
  const html=plannedUpgrades.map((choice,index)=>
    '<div class="purchase-choice"><div><strong>'+choice.name+'</strong><p>'+
    amount(choice.price)+' · +'+displayRate(choice.gain)+'/с · до цели ≈ '+savingDuration(choice.after)+
    (choice.after<time?' <b>· быстрее</b>':'')+'</p></div><button type="button" class="winter-button" data-compare-buy="'+index+
    '" aria-label="К покупке: '+choice.name+'">К покупке</button></div>').join('');
  if(purchaseOptions.dataset.content!==html){
    const active=purchaseOptions.contains(document.activeElement)?document.activeElement.dataset.compareBuy:null;
    purchaseOptions.innerHTML=html;
    purchaseOptions.dataset.content=html;
    if(active!=null)(purchaseOptions.querySelector('[data-compare-buy="'+active+'"]')||purchaseGoal).focus({preventScroll:true});
  }
}
function renderPinnedRoute(now){
  const plan=winter.pinnedRoutePlan(now);
  pinnedRoutePlan=plan;
  pinnedRoutePanel.hidden=!plan;
  const sets=!plan?.missingSets.length?'':'<ul class="pinned-route-sets">'+plan.missingSets.map(set=>
    '<li><div><strong>'+set.name+'</strong><p>Осталось '+fmt(set.missing)+' шт. · можно собрать '+fmt(set.craftable)+
    '</p></div><button type="button" class="winter-button" data-pinned-route="recipe-'+set.recipe+
    '" aria-label="К рецепту «'+set.name+'»">К рецепту</button></li>').join('')+'</ul>';
  const parts=!plan?.missingParts.length?'':'<div class="pinned-route-materials"><h4>Детали, которых не хватает на весь груз</h4><ul>'+
    plan.missingParts.map(part=>'<li>'+part.name+' <b>+'+fmt(part.missing)+'</b></li>').join('')+'</ul></div>';
  const next=plan?.next;
  const nextMarkup=next?'<div class="pinned-route-next"><p><b>Следующий шаг</b> · '+next.text+'</p>'+
    next.links.map((link,index)=>'<button type="button" class="winter-button" data-pinned-route="next-'+index+'">'+
      link.label+'</button>').join('')+'</div>':'';
  const html=plan?'<header><div><p>Закреплённый рейс</p><h3 id="pinned-route-title">'+plan.name+'</h3></div>'+
    '<button type="button" class="winter-button pinned-route-unpin" data-pinned-route="unpin">Открепить</button></header>'+
    '<p class="pinned-route-status">'+plan.status+'</p>'+nextMarkup+sets+
    (plan.missingSets.length>1&&plan.missingParts.length?'<p class="pinned-route-note">Запас деталей общий. Возможный выпуск показан для каждого рецепта отдельно.</p>':'')+
    parts+'<button type="button" class="winter-button" data-pinned-route="open">'+plan.label+'</button>':'';
  if(html!==pinnedRouteMarkup){
    const focused=pinnedRoutePanel.contains(document.activeElement)?document.activeElement.dataset.pinnedRoute:null;
    const scroll=actionsList.scrollTop;
    pinnedRouteMarkup=html;
    pinnedRoutePanel.innerHTML=html;
    if(focused)(pinnedRoutePanel.querySelector('[data-pinned-route="'+focused+'"]')||
      pinnedRoutePanel.querySelector('[data-pinned-route="open"]')||byId('actions-close')).focus({preventScroll:true});
    actionsList.scrollTop=scroll;
  }
}
function renderWorkshopActions(now=Date.now()){
  if(!actionsDialog.open)return;
  renderWorkshopGoal(now);
  renderPinnedRoute(now);
  const entries=[...winter.workshopActions(now),...productionActions(now)];
  visibleActions=new Map();
  for(const item of entries){
    if(!visibleActions.has(item.key))visibleActions.set(item.key,item);
  }
  const tasks=[...visibleActions.values()];
  const layout=JSON.stringify(tasks.map(({key,ready})=>[key,ready]));
  if(layout!==actionsLayout){
    actionsLayout=layout;
    const section=(heading,entries,planned=false)=>entries.length?
      '<section class="workshop-action-group'+(planned?' is-planned':'')+'"><h3>'+heading+'</h3><ul>'+entries.map(item=>
        '<li class="workshop-action" data-action-row="'+item.key+'"><div><strong></strong><p></p></div>'+
        '<button type="button" data-workshop-action="'+item.key+'"></button></li>').join('')+'</ul></section>':'';
    const focused=document.activeElement?.dataset.workshopAction;
    const scroll=actionsList.scrollTop;
    actionsGroups.innerHTML=section('Можно сейчас',tasks.filter(task=>task.ready))+
      section('Следующие шаги',tasks.filter(task=>!task.ready),true)||
      '<p>Сейчас новых действий нет. Мастерская продолжает выпуск подарков.</p>';
    actionsList.scrollTop=scroll;
    if(focused)(actionsList.querySelector('[data-workshop-action="'+focused+'"]')||byId('actions-close')).focus({preventScroll:true});
  }
  for(const row of actionsGroups.querySelectorAll('[data-action-row]')){
    const item=visibleActions.get(row.dataset.actionRow);
    for(const [selector,value] of [['strong',item.title],['p',item.text],['button',item.label]]){
      const element=row.querySelector(selector);
      if(element.textContent!==value)element.textContent=value;
    }
  }
}
function availableWorkshopTask(task){
  return task.group!=='arcade'||WinterGames.isUnlocked(game.owned,task.link[1]);
}
function readyWorkshopRewards(){
  return WorkshopTasks.catalog.filter(task=>availableWorkshopTask(task)&&!game.taskRewards[task.id]&&WorkshopTasks.inspect(game,task,0).ready);
}
function readyTimedReward(){
  return game.order&&game.order.progress>=game.order.target&&!game.fulfilled.includes(game.order.id);
}
function openWorkshopRewards(){
  taskTab='ready';
  taskReceipt='';
  openProductionAction('orders','[data-task-claim]:not(:disabled)',{highlight:true});
}
function renderWorkshopGoal(now){
  const nextLine=machines.findIndex((_,id)=>!game.owned[id]);
  const plan=winter.nextWorkshopGoal(now)??(nextLine>=0?lineAction(nextLine):null);
  workshopGoal.hidden=!plan;
  goalAction=plan?.action??null;
  if(!plan)return;
  for(const [id,value] of [
    ['workshop-goal-heading',plan.step?'Следующая цель · первый рейс ('+plan.step+'/6)':'Следующая цель'],
    ['workshop-goal-title',plan.title],['workshop-goal-text',plan.text],['workshop-goal-open',plan.label]
  ]){
    const node=byId(id);
    if(node.textContent!==value)node.textContent=value;
  }
}
function updateStoreNote(){
  const note=byId('store-note');
  const requested=Number(note.dataset.requestedLine);
  if(note.hasAttribute('data-target-highlight')&&machines[requested]&&!canBuyLine(requested)){
    const {name,unlock}=machines[requested];
    const label=name+' · откроется на ';
    showNumber(note,label+fmt(unlock)+' подарков',label+exactNumber(unlock)+' подарков');
    return;
  }
  const hasProgress=game.owned.some(Boolean)||game.earned;
  if(!hasProgress){
    showNumber(note,'','');
    return;
  }
  const next=machines.find((_,i)=>!canBuyLine(i));
  if(!next){
    showNumber(note,'Все линии открыты','');
    return;
  }
  const label='Следующая линия откроется на ';
  showNumber(note,label+fmt(next.unlock)+' подарков',label+exactNumber(next.unlock)+' подарков');
}
function renderBalance() {
  if (shownBalance === game.balance) return;
  shownBalance = game.balance;
  const [digits, suffix] = compactParts(shownBalance);
  const suffixText = suffix ? '\u00a0'+suffix : '';
  if (balanceNumber.textContent !== digits || balanceSuffix.textContent !== suffixText ||
      !balanceDisplay.style.getPropertyValue('--balance-scale')) {
    balanceNumber.textContent = digits;
    balanceSuffix.textContent = suffixText;
    balanceDisplay.style.setProperty('--balance-scale',1/(digits.length*.64+suffix.length*.44));
  }
  balanceDisplay.title = exactAmount(shownBalance);
}
function renderFirstSteps(){
  firstSteps.hidden=!trainingActive;
  if(!trainingActive)return;
  const price=BigInt(machines[WorkshopPuzzles.paperLine].cost);
  const ownsTable=Boolean(game.owned[WorkshopPuzzles.paperLine]);
  const ready=game.balance>=price;
  const title=ownsTable?'Открой «Цели» и посмотри, что делать дальше':
    ready?'Купи упаковочный стол Миён':'Накопи '+price+' подарков';
  const progress=ownsTable||ready?'':game.balance+' / '+price+' подарков';
  if(firstStepTitle.textContent!==title)firstStepTitle.textContent=title;
  if(firstStepProgress.textContent!==progress)firstStepProgress.textContent=progress;
  firstStepAction.hidden=!ownsTable&&!ready;
  firstStepAction.textContent=ownsTable?'Открыть цели':'К станку';
}
function update() {
  if(game.taskRewardReserve)earn(0);
  renderBalance();
  renderFirstSteps();
  updateWorkshop();
  const rate = income();
  const now=Date.now();
  const rewardReady=Boolean(readyTimedReward()||readyWorkshopRewards().length);
  const progress=winter.handProgress();
  const handReading=clickReading(rate,now,undefined,boostEffects.clickShare,progress);
  const click=handReading.total;
  const reading=productionReading(rate,now);
  const displayedRate=reading.total;
  const comparison=displayedRate?' · ≈ '+displayRate(click/displayedRate)+' с автовыпуска':'';
  showNumber(byId('click-yield'),'+'+fmt(click)+' за клик','+'+exactNumber(click)+' за клик'+comparison+' · нажми, чтобы увидеть расчёт');
  const rhythm=game.winter.games.rhythm, ready=byId('rhythm-boost');
  const remaining=shownRhythmSeconds=rhythmSeconds(now);
  ready.hidden=!remaining&&!rhythm.clickBonuses;
  ready.disabled=remaining>0;
  const bonusLabel=remaining?'Базовый клик +50% · '+clock(remaining):
    'Включить +50% к базовому клику'+(rhythm.clickBonuses>1?' · ×'+rhythm.clickBonuses:'');
  if(ready.textContent!==bonusLabel)ready.textContent=bonusLabel;
  const rateSign = displayedRate?'+':'';
  showNumber(byId('rate'),rateSign+displayRate(displayedRate)+' в секунду',
    exactNumber(displayedRate,true)+' подарков в секунду · нажми, чтобы увидеть расчёт');
  if(byId('rate-breakdown').matches(':popover-open'))renderRateBreakdown(reading);
  if(byId('click-breakdown').matches(':popover-open'))renderClickBreakdown(handReading,progress);
  machines.forEach((machine,i)=>{
    if(!canBuyLine(i)){
      rows[i]?.row.remove();
      delete rows[i];
      return;
    }
    const {buy,stats,gain}=rows[i]??(rows[i]=mountLine(i));
    const miniLink=rows[i].row.querySelector('.line-mini-link');
    if(miniLink)miniLink.hidden=!game.owned[i];
    const {count,cost}=purchase(i);
    const maxed=game.owned[i]>=copyPrices[i].length;
    if(!stats.hidden)updateStats(stats,i);
    const label='Купить'+(count>1?' ×'+count:'');
    const quote=count?cost:purchase(i,1).cost;
    const price=amount(quote);
    buy.textContent = !count?(maxed?'Максимум':'Цена ×1 · '+price):
      game.balance>=cost?label+' за '+price:'Цена'+(count>1?' ×'+count:'')+' · '+price;
    const fullPrice=exactAmount(quote);
    buy.title=maxed?'':fullPrice;
    buy.setAttribute('aria-label',count?label+' '+machine.name+' за '+fullPrice:
      (maxed?machine.name+' · достигнут максимум':machine.name+' · цена одной линии '+fullPrice));
    buy.disabled = !count || game.balance < cost;
    const part=winter.lineParts(i);
    const benefit=lineOutput(i)*(count||1);
    const benefitUnit=' подарков/с'+(part?' · '+part.name:'');
    gain.hidden=maxed;
    showNumber(gain,'+'+displayRate(benefit)+benefitUnit,'+'+exactNumber(benefit,true)+benefitUnit);
  });
  renderWorkshopActions();
  updateStoreNote();
  byId('bulk-controls').hidden = game.earned<300;
  purchasePlan.hidden=!game.owned.some(Boolean);
  renderPurchasePlan();
  updateProductionView(rate);
  updateProductionNotices(rewardReady);
  renderAlbum();
  shopView.update();
  toyCollection.update();
  winter.update();
}
function productionReading(rate,now){
  const rain=game.events.boostUntil>now?2:1;
  const event=PackingEvents.productionFactor(game.events.scene,now);
  const uncapped=rate*rain*event;
  return {rate,rain,event,total:Math.min(LIMIT,uncapped),capped:uncapped>LIMIT};
}
const breakdownRow=([label,value])=>'<dt>'+label+'</dt><dd>'+value+'</dd>';
const breakdownFactor=(label,value)=>value===1?'':breakdownRow([label,'×'+rateLabel(value)]);
function renderRateBreakdown({rate,rain,event,total,capped}){
  const row=breakdownRow, factorRow=breakdownFactor;
  const summaryHTML=row(['Выпуск без события',rateLabel(rate)+' / с'])+
    factorRow('Подаркопад',rain)+factorRow(event===0?'Иней':'Заело конвейер',event)+
    (capped?row(['Предел выпуска',rateLabel(LIMIT)+' / с']):'')+
    '<dt class="rate-total">Сейчас</dt><dd class="rate-total">'+rateLabel(total)+' подарков / с</dd>';
  if(rateSummaryHTML!==summaryHTML){
    rateSummaryHTML=summaryHTML;
    byId('rate-summary').innerHTML=summaryHTML;
  }

  const globals=lineProductionFactors(0);
  const key=[game.owned,game.levels,game.duetLevels,game.previousPairs,game.series,game.boosts,game.previousLinkBoosts,
    game.winter.experience,globals.garden,globals.bow,globals.legacy].join('|');
  if(rateContentKey===key)return;
  rateContentKey=key;
  const purchased=WorkshopBoosts.catalog.filter(boost=>game.boosts.includes(boost.id));
  const globalHTML=purchased.filter(boost=>boost.group==='shop').map(boost=>factorRow(boost.name,boost.factor)).join('')+
    factorRow('Общая настройка станков',globals.tuning)+factorRow('Оранжерея Шухуа',globals.garden)+
    factorRow('Выбранный лунный бант',globals.bow)+factorRow('Сохранённый бонус',globals.legacy);
  byId('rate-global').hidden=!globalHTML;
  byId('rate-global-values').innerHTML=globalHTML;

  const list=byId('rate-lines');
  const open=new Set([...list.querySelectorAll('details[open]')].map(item=>item.dataset.rateLine));
  const lines=machines.map((machine,id)=>{
    const copies=game.owned[id];
    if(!copies)return '';
    const factors=lineProductionFactors(id);
    const ratePerCopy=lineOutput(id,factors);
    const collected=game.series.map(index=>series[index]).filter(item=>item.pieces.some(([line])=>line===id));
    const duets=pairings.filter((pair,index)=>game.duetLevels[index]&&pair.lines.includes(id)).map(pair=>pair.members);
    if(game.previousPairs.some(index=>previousDuets[index].lines.includes(id)))duets.push('сохранённые связки');
    const details=row(['Базовый выпуск одной копии',rateLabel(machine.output)+' / с'])+
      factorRow('Станок · уровень '+(game.levels[id]+1),factors.station)+
      factorRow('Дуэты · '+duets.join(', '),factors.duets)+
      factorRow('Серии · '+collected.map(item=>item.name).join(', '),factors.album)+
      factorRow('Опыт участницы',factors.experience)+
      purchased.filter(boost=>boost.factor&&boost.group!=='shop'&&boost.lines.includes(id)&&
        (boost.group!=='pair'||game.previousLinkBoosts.includes(boost.id))).map(boost=>factorRow(boost.name,boost.factor)).join('')+
      row(['Выпуск одной копии с бонусами',rateLabel(ratePerCopy)+' / с']);
    return '<details class="rate-line" data-rate-line="'+id+'"'+(open.has(String(id))?' open':'')+'><summary>'+
      '<img src="'+lineIcon(id)+'" alt="" width="24" height="24"><span>'+machine.name+' <small>×'+fmt(copies)+
      '</small></span><b>'+rateLabel(ratePerCopy*copies)+' / с</b></summary><dl class="rate-values">'+details+'</dl></details>';
  }).join('')||'<p class="rate-empty">Автовыпуск начнётся после покупки первой линии.</p>';
  list.innerHTML=lines;
}
function renderClickBreakdown(reading,progress){
  const {baseWithBonuses,machineBonus,packingBonus,goalBonus,weekly,garden,bow,rhythm,supportBeforeLimit,support,event,capped,total}=reading;
  const row=breakdownRow, factorRow=breakdownFactor;
  const htmlFor={
    'click-summary':row(['Базовая часть с усилениями',rateLabel(baseWithBonuses)])+
      row(['Добавка от автовыпуска',rateLabel(support)])+factorRow('Огни на ёлке',event)+
      (capped?row(['Предел за клик',numberLabel(LIMIT)]):'')+
      '<dt class="rate-total">Итого за клик</dt><dd class="rate-total">'+amountLabel(total)+'</dd>',
    'click-base-values':row(['Начальная награда','1 подарок'])+
      game.hand.map(id=>{
        const item=specifications[id];
        return item.add?row([item.name,'+'+numberLabel(item.add)]):factorRow(item.name,item.factor);
      }).join('')+factorRow('Заказы недели',weekly)+factorRow('Оранжерея Шухуа',garden)+
      factorRow('Выбранный лунный бант',bow)+factorRow('Репетиция полуночи',rhythm),
    'click-support-values':[
      machineBonus?['Фирменная упаковка',rateLabel(machineBonus)]:null,
      packingBonus?['Купленная упаковка от выпуска',rateLabel(packingBonus)]:null,
      machineBonus&&packingBonus?['В расчёт берётся большая добавка',rateLabel(Math.max(machineBonus,packingBonus))]:null,
      goalBonus?['Цели мастерской · '+fmt(progress.percent)+'%',rateLabel(goalBonus)]:null,
      support<supportBeforeLimit?['После множителей, до ограничения',rateLabel(supportBeforeLimit)]:null,
      ['Фактическая добавка',rateLabel(support)]
    ].filter(Boolean).map(row).join(''),
    'click-goals':clickGoalsMarkup(progress)
  };
  byId('click-support').hidden=!supportBeforeLimit;
  for(const [id,html] of Object.entries(htmlFor)){
    const node=byId(id);
    if(node.dataset.content===html)continue;
    node.dataset.content=html;
    node.innerHTML=html;
  }
}
function clickGoalsMarkup({percent,games,stations}){
  const intro=percent?'<p>Сейчас цели добавляют <b>'+fmt(percent)+'%</b> базового автовыпуска в расчёт клика.</p>':
    '<p>Заверши первую поставку в заказах жителей, чтобы открыть бонус от целей.</p>';
  const order='<li>'+(percent?'<span>Первая поставка жителям</span>':
    '<button type="button" data-production-action="hand-orders" data-id="0">Первая поставка жителям</button>')+
    '<b>'+(percent?'✓ ':'')+'+10%</b></li>';
  const goals=games.filter(goal=>WinterGames.isUnlocked(game.owned,goal.screen)).map(goal=>'<li><button type="button" data-production-action="hand-game" data-id="'+goal.screen+'">'+goal.name+'</button>'+
    '<span>'+goal.goal+' · '+goal.progress+' / '+goal.target+' <b>'+(goal.progress===goal.target?'✓ ':'')+'+2 п.п.</b></span></li>').join('');
  const equipment=stations.map(({line,done})=>{
    const name=machines[line].name;
    const target=done?'<span>'+name+'</span>':'<button type="button" data-production-action="hand-station" data-id="'+line+'">'+name+'</button>';
    return '<li>'+target+'<span>Уровень 2 <b>'+(done?'✓ ':'')+'+1 п.п.</b></span></li>';
  }).join('');
  return intro+'<ul>'+order+goals+equipment+'</ul>';
}
function updateProductionNotices(rewardReady){
  const canAfford=cost=>cost<=game.balance;
  const boosts=WorkshopBoosts.catalog.filter(item=>!game.boosts.includes(item.id)&&canAfford(item.cost)&&WorkshopBoosts.ready(item,game));
  const upgrade=handTracks.some(track=>{
    const item=specifications[nextHandUpgrade(track)];
    return item&&game.clicks>=item.clicks&&canAfford(item.cost);
  });
  const station=machines.some((_,id)=>game.levels[id]<upgradeSteps.length&&game.owned[id]>=upgradeTarget(id)&&canAfford(upgradePrice(id)));
  const duet=pairings.some((pair,id)=>{
    const stage=duetStages[game.duetLevels[id]];
    return stage&&pair.lines.every(line=>game.owned[line]>=stage.copies)&&canAfford(pair.cost*stage.priceFactor);
  });
  const equipmentReady={
    line:boosts.some(item=>item.group==='line'),
    pair:boosts.some(item=>item.group==='pair'),
    levels:station,
    duets:duet
  };
  const eventReady=eventUpgrades.some(([id,item])=>{
    const price=item.prices[game.shop.levels[id]];
    return price!==undefined&&canAfford(price);
  });
  const upgradeReady={events:eventReady,shop:boosts.some(item=>item.group==='shop'),
    hand:upgrade||boosts.some(item=>item.group==='hand')};
  const ready={upgrades:Object.values(upgradeReady).some(Boolean),
    equipment:Object.values(equipmentReady).some(Boolean),orders:rewardReady};
  for(const [view,active] of Object.entries(ready)){
    const button=document.querySelector('[data-view="'+view+'"]');
    setProductionNotice(button,active,button.firstElementChild.textContent,
      view==='orders'?'можно забрать награду':'доступно улучшение');
  }
  const groupReady=productionView==='equipment'?equipmentReady:upgradeReady;
  for(const button of byId(productionView+'-panel').querySelectorAll('[data-production-group-tab]')){
    setProductionNotice(button,groupReady[button.dataset.productionGroupTab],button.firstElementChild.textContent,'доступно улучшение');
  }
}
function setProductionNotice(element,active,label,message){
  const marker=element.querySelector('.production-ready-badge');
  if(marker.hidden===active)marker.hidden=!active;
  const accessible=active?label+' · '+message:label;
  if(element.getAttribute('aria-label')!==accessible)element.setAttribute('aria-label',accessible);
}
function actionButton(label,action,id,cost=0,locked=false) {
  return '<button type="button" class="buy" data-production-action="'+action+'" data-id="'+id+'" data-price="'+cost+'"'+(cost?' title="Точная цена · '+exactAmount(cost)+'"':'')+(locked?' data-locked="true" disabled':'')+'>'+label+'</button>';
}
function badge(label,type=''){
  return '<span class="production-badge '+type+'">'+label+'</span>';
}
function card(name,badges,button='',note=''){
  return '<article class="production-card"><h3>'+name+'</h3><div class="card-badges">'+badges+'</div>'+
    (note?'<div class="card-note">'+note+'</div>':'')+button+'</article>';
}
function upgradeTarget(i) {
  return (i>=14?[2,4,6,9]:i>=10?[3,6,10,15]:upgradeSteps)[game.levels[i]];
}
function upgradePrice(i) {
  return Math.min(5e15,Math.ceil(machines[i].cost*[5,22,105,540][game.levels[i]]));
}
function upgradeQuote(quote){
  return '<p class="upgrade-quote">«'+quote+'»</p>';
}
function boostCards(group,rate){
  const items=WorkshopBoosts.catalog.flatMap((boost,index)=>boost.group===group?[{boost,index}]:[]);
  const next=items.find(({boost})=>!boost.lines.every(canBuyLine));
  const cards=items.filter(item=>item===next||item.boost.lines.every(canBuyLine)||game.boosts.includes(item.boost.id));
  return cards.map(({boost,index})=>boostCard(boost,index,rate)).join('');
}
function boostCard(boost,index,rate){
  const purchased=game.boosts.includes(boost.id);
  const ready=WorkshopBoosts.ready(boost,game);
  const general=boost.group==='shop', manual=boost.group==='hand', paired=boost.group==='pair';
  const percent=Math.round(((boost.factor??1)-1)*100);
  const effect=manual?'Базовая доля автовыпуска · '+(boost.clickShare===1/3?'⅓':'½'):
    (paired?boost.workshop:general?'Выпуск всей мастерской ×'+displayRate(boost.factor):'+'+percent+'% к выпуску '+(paired?'обеих линий':'линии'));
  const missing=boost.lines.filter(id=>!game.owned[id]).map(id=>machines[id].name);
  if(boost.after&&!game.boosts.includes(boost.after)){
    missing.push(WorkshopBoosts.catalog.find(item=>item.id===boost.after).name);
  }
  const increase=paired?'Скидка применяется в подарочном ателье.':manual?amountLabel(clickYield(undefined,rate,boost.clickShare))+' за клик':
    '+'+rateLabel(Math.min(LIMIT-rate,(general?rate:income(boost.lines))*(boost.factor-1)))+' подарков/с';
  const image='<img src="art/'+boost.art+'.webp" '+(paired?'class="boost-pair-art" width="768" height="432"':'width="48" height="48"')+' alt="" loading="lazy">';
  const heading='<div><h3 tabindex="-1">'+boost.name+'</h3><strong>'+effect+'</strong></div>';
  const lines=paired?'<ul class="illustrated-list boost-pair-lines">'+boost.lines.map(id=>
    '<li><img src="'+lineIcon(id)+'" alt="" width="24" height="24" loading="lazy">'+machines[id].name+'</li>').join('')+'</ul>':
    general||manual?'':'<p class="boost-card-lines">'+machines[boost.lines[0]].name+'</p>';
  const scrollKey='boost-'+boost.id+(manual&&purchased?'-owned':'');
  return '<article class="production-card boost-card'+(paired?' boost-pair-card':'')+(purchased?' is-purchased':'')+'" data-boost-card="'+boost.id+'" data-production-card="'+scrollKey+'">'+
    (paired?image+'<div class="boost-pair-body">'+heading:'<header>'+image+heading+'</header>')+lines+
    (purchased?'<p class="boost-card-owned">✓ Действует'+(game.previousLinkBoosts.includes(boost.id)?' · сохранено +'+percent+'% к подаркам/с обеих линий':'')+'</p>':
      (ready?'<p class="boost-card-preview">'+(manual?'После покупки · ':'')+increase+'</p>':
        '<p class="boost-card-lines">Нужно купить · '+missing.join(' · ')+'</p>')+
      '<footer><b>'+amountLabel(boost.cost)+'</b>'+actionButton(paired?'Установить':'Купить','boost',index,boost.cost,!ready)+'</footer>')+
      (paired?'</div>':'')+'</article>';
}
function productionHero(title,description,progress,art){
  return '<header class="production-board-hero '+art+'"><h3>'+title+'</h3><p>'+description+'</p><b>'+progress+'</b></header>';
}
function productionUpgradeBoard(view,title,description,earnedLevels,totalLevels,groups){
  const tabs=Object.entries(productionUpgradeTabs[view]);
  const boosts=WorkshopBoosts.catalog.filter(boost=>Object.hasOwn(productionUpgradeTabs[view],boost.group));
  const earned=earnedLevels+boosts.filter(boost=>game.boosts.includes(boost.id)).length;
  const total=totalLevels+boosts.length;
  return productionHero(title,description,'Улучшений получено '+earned+' из '+total,view+'-board-hero')+
    '<nav class="workshop-task-tabs production-upgrade-tabs" aria-label="Разделы вкладки «'+title+'»">'+
    tabs.map(([group,label])=>'<button class="production-tab-corner" type="button" data-production-group-tab="'+group+
      '" aria-pressed="false" aria-controls="'+view+'-group-'+group+'"><span>'+label+'</span>'+
      '<span class="production-ready-badge" aria-hidden="true" hidden>!</span></button>').join('')+'</nav>'+
    tabs.map(([group,label])=>'<section class="production-upgrade-group" id="'+view+'-group-'+group+
      '" data-production-group="'+group+'" aria-label="'+label+'" hidden>'+groups[group]+'</section>').join('');
}
function selectProductionGroup(view,group){
  const panel=byId(view+'-panel');
  selectedProductionGroup[view]=group;
  for(const button of panel.querySelectorAll('[data-production-group-tab]')){
    button.setAttribute('aria-pressed',String(button.dataset.productionGroupTab===group));
  }
  for(const section of panel.querySelectorAll('[data-production-group]')){
    section.hidden=section.dataset.productionGroup!==group;
  }
}
function handUpgradesContent(rate){
  const cards=handUpgradeOrder.map(id=>{
    const item=specifications[id];
    const purchased=game.hand.includes(id);
    const effect=item.add?'+'+amountLabel(item.add)+' к базовому клику':'Базовый клик ×'+item.factor;
    const scrollKey='hand-'+id+(purchased?'-owned':'');
    const header='<article class="click-upgrade" data-hand-card="'+id+'" data-production-card="'+scrollKey+'">'+
      '<header><img src="art/upgrades/'+item.icon+'.webp" alt="" width="144" height="144" loading="lazy">'+
      '<div><h4 tabindex="-1">'+item.name+'</h4><strong>'+effect+'</strong>'+
      (item.assist?'<p>Чем больше подарков мастерская выпускает в секунду, тем больше подарков даёт нажатие.</p>':'')+'</div></header>';
    if(purchased)return {purchased,html:header+'<p class="boost-card-owned">✓ Куплено</p></article>'};
    const next=nextHandUpgrade(handTracks.find(track=>track.includes(id)));
    const prerequisite=next===id?'':'<p class="click-afford">Сначала купи «'+specifications[next].name+'».</p>';
    return {purchased,html:header+upgradeQuote(item.quote)+'<div class="click-upgrade-goal"><p>Нужно всего '+fmt(item.clicks)+' нажатий на большой подарок</p>'+
      '<progress value="0" max="'+item.clicks+'" aria-label="Ручные клики для усиления «'+item.name+'»"></progress><small data-hand-progress></small></div>'+
      prerequisite+(next===id?'<p class="upgrade-result">После покупки <b data-hand-after></b></p>':'')+
      '<footer><span>Цена <b>'+amountLabel(item.cost)+'</b></span>'+actionButton('Купить','hand',id,item.cost,true)+'</footer>'+
      '<p class="click-afford" data-hand-balance hidden></p></article>'};
  });
  WorkshopBoosts.catalog.forEach((boost,index)=>{
    if(boost.group==='hand')cards.push({purchased:game.boosts.includes(boost.id),html:boostCard(boost,index,rate)});
  });
  cards.sort((a,b)=>Number(a.purchased)-Number(b.purchased));
  return '<div class="manual-upgrade-list"><section class="click-intro"><strong id="upgrade-click-yield"></strong></section>'+
    cards.map(card=>card.html).join('')+'</div>';
}
function upgradesContent(rate){
  const autoIntro='<div class="click-intro"><strong>'+displayRate(rate)+' подарков/с</strong>'+
    '<p>Нажми «Купить», чтобы мастерская постоянно выпускала больше подарков. Карточка показывает, сколько подарков в секунду прибавится.</p></div>';
  const earned=eventUpgrades.reduce((sum,[id])=>sum+game.shop.levels[id],game.hand.length);
  const total=eventUpgrades.reduce((sum,[,item])=>sum+item.prices.length,specifications.length);
  return productionUpgradeBoard('upgrades','Усиления','Улучшай события, автовыпуск и ручную упаковку.',earned,total,{
    events:eventUpgrades.map(eventUpgradeCard).join(''),
    shop:autoIntro+boostCards('shop',rate),
    hand:handUpgradesContent(rate)
  });
}
function eventUpgradeCard([id,item],index){
  const level=game.shop.levels[id];
  const price=item.prices[level];
  const current=WinterShop.effectText(id,item.values[level-1]??0);
  const next=price===undefined?'':WinterShop.effectText(id,item.values[level]);
  return '<article class="production-card boost-card event-upgrade-card" data-event-upgrade="'+index+'"><header>'+
    '<img src="'+PackingEvents.artPath(item.art)+'" alt="" width="44" height="44"><div>'+
    '<h3 tabindex="-1">'+item.name+'</h3><span>Уровень '+level+' / '+item.prices.length+'</span></div></header>'+
    '<p class="card-note">'+item.description+'</p><dl class="event-upgrade-stats"><div><dt>'+item.label+
    ' сейчас</dt><dd>'+current+'</dd></div>'+(next?'<div><dt>После покупки</dt><dd>'+next+'</dd></div>':'')+'</dl>'+
    (price===undefined?'<p class="boost-card-owned">Максимальный уровень</p>':
      '<footer><b>'+amountLabel(price)+'</b>'+actionButton('Улучшить','event-upgrade',index,price)+'</footer>')+'</article>';
}
function updateHandUpgrades(panel,rate){
  const total=byId('upgrade-click-yield');
  const currentYield=clickYield(undefined,rate);
  showNumber(total,amount(currentYield)+' за клик',exactAmount(currentYield)+' за клик');
  const nextUpgrades=new Set(handTracks.map(nextHandUpgrade));
  for(const card of panel.querySelectorAll('[data-hand-card]')){
    const id=Number(card.dataset.handCard), item=specifications[id];
    if(game.hand.includes(id))continue;
    const remaining=Math.max(0,item.clicks-game.clicks);
    const progress=card.querySelector('progress');
    const text=card.querySelector('[data-hand-progress]');
    const note=card.querySelector('[data-hand-balance]');
    const buy=card.querySelector('button');
    const after=card.querySelector('[data-hand-after]');
    if(after){
      const nextYield=clickYield(id,rate);
      showNumber(after,amount(nextYield)+' за клик',exactAmount(nextYield)+' за клик');
    }
    const summary=fmt(Math.min(game.clicks,item.clicks))+' / '+fmt(item.clicks)+(remaining?' · осталось '+fmt(remaining):' · условие выполнено');
    progress.value=Math.min(game.clicks,item.clicks);
    if(text.textContent!==summary)text.textContent=summary;
    const locked=remaining>0||!nextUpgrades.has(id);
    buy.dataset.locked=String(locked);
    note.hidden=locked||game.balance>=item.cost;
    if(!note.hidden){
      const shortage=BigInt(item.cost)-game.balance;
      showNumber(note,'Не хватает '+amount(shortage),'Не хватает '+exactAmount(shortage));
    }
  }
}
function equipmentContent(rate){
  const lines=machines.flatMap((machine,i)=>{
    const level=game.levels[i];
    if(!canBuyLine(i)||level>=upgradeSteps.length)return [];
    const target=upgradeTarget(i), cost=upgradePrice(i), ready=game.owned[i]>=target;
    const copies=fmt(game.owned[i]);
    const requirements=ready?'<span class="equipment-ready">Копии линии · куплено '+copies+' · условие выполнено</span>':
      '<span class="equipment-goal">Копии линии · куплено '+copies+' из '+fmt(target)+'</span>'+
      '<button type="button" class="guide-secondary equipment-line-link" data-production-action="equipment-line" data-id="'+i+
      '" aria-label="К линии «'+machine.name+'»">К линии</button>';
    return [{ready,html:'<article class="production-card equipment-card'+(ready?'':' is-waiting')+'" data-station-card="'+i+'" data-production-card="station-'+i+'">'+
      '<header><img src="'+lineIcon(i)+'" alt="" width="144" height="144" loading="lazy"><div>'+
      '<p class="upgrade-level">Уровень '+(level+2)+' · +'+Math.round((machineLevelFactor(i)-1)*100)+'%</p><h3 tabindex="-1">'+machine.name+'</h3>'+
      '<strong>+'+displayRate(stationGain(i,rate))+' подарков/с</strong></div></header>'+upgradeQuote(equipmentQuotes[i])+
      '<div class="equipment-requirement"><div class="equipment-requirement-heading">'+requirements+'</div>'+
      (!ready?'<progress aria-label="Копии линии «'+machine.name+'» для улучшения" max="'+target+'" value="'+game.owned[i]+'"></progress>':'')+
      '</div>'+actionButton('Усилить · '+amount(cost),'upgrade',i,cost,!ready)+'</article>'}];
  });
  const readyLines=lines.filter(item=>item.ready);
  const calibration=WorkshopBoosts.stationProduction(game.levels);
  const calibrated=game.levels.filter(Boolean).length;
  const stationSummary='<section class="click-intro"><strong>Настройка мастерской · +'+Math.round((calibration-1)*100)+'% к автовыпуску</strong>'+
    '<p>Улучшено разных линий · '+calibrated+'. Улучши хотя бы раз 2 разные линии, и вся мастерская будет выпускать на 15% больше подарков. За 5 линий бонус вырастет до 30%, а за 8 линий до 45%.</p></section>';
  const equipment=stationSummary+
    (lines.length?[...readyLines,...lines.filter(item=>!item.ready)].map(item=>item.html).join(''):
      '<p class="production-empty">Здесь появятся улучшения открытых линий.</p>');
  const pairs=pairings.flatMap((pair,i)=>{
    if(!pair.lines.every(canBuyLine))return [];
    const level=game.duetLevels[i];
    const complete=level===duetStages.length;
    const shownLevel=complete?level:level+1;
    const stage=duetStages[shownLevel-1];
    const ready=pair.lines.every(id=>game.owned[id]>=stage.copies);
    const levelLabel=level?'Уровень '+level+' из '+duetStages.length:'До первого уровня';
    const levelMarks=duetStages.map((_,index)=>'<i'+(index<level?' class="is-filled"':'')+'></i>').join('');
    const currentBonus=duetBonus(pair,level);
    const targetBonus=duetBonus(pair,shownLevel);
    const imageName='duet-'+i+(shownLevel===1?'':'-'+shownLevel);
    const title=pair.names[shownLevel-1];
    const gain=pair.lines.reduce((rate,id)=>{
      const extras=pairings.reduce((sum,entry,j)=>sum+(entry.lines.includes(id)?duetBonus(entry,game.duetLevels[j])/100:0),1)+
        game.previousPairs.reduce((sum,j)=>sum+(previousDuets[j].lines.includes(id)?previousDuets[j].bonus:0),0);
      return rate+(targetBonus-currentBonus)/100*lineOutput(id)*game.owned[id]/extras;
    },0);
    const details='<ul class="duet-lines">'+pair.lines.map(id=>{
      const owned=game.owned[id];
      const enough=owned>=stage.copies;
      return '<li'+(enough?' class="is-ready"':'')+'><img src="'+lineIcon(id)+'" alt="" width="24" height="24" loading="lazy">'+
        '<span>'+machines[id].name+(!complete&&!enough?'<small>Докупить '+fmt(stage.copies-owned)+'</small>':'')+'</span>'+
        (complete?'':'<b>Куплено '+fmt(owned)+(enough?' <span role="img" aria-label="Станков хватает">✓</span>':'')+'</b>')+'</li>';
    }).join('')+'</ul>';
    const price=pair.cost*stage.priceFactor;
    const art='<img src="art/duets/'+imageName+'.webp" alt="" width="720" height="320" loading="lazy">';
    const bonus='<div class="duet-effect"><p>Бонус к выпуску двух линий</p>'+
      '<div class="duet-comparison"><div><small>'+(complete?'Постоянно':'Сейчас')+'</small><b>+'+currentBonus+'%</b></div>'+
      (complete?'':'<span aria-hidden="true">→</span><div class="duet-effect-next"><small>После покупки</small><b>+'+targetBonus+'%</b></div>')+
      '</div>'+(complete?'':'<p class="duet-gain">Прибавка · +'+rateLabel(gain)+' подарков/с</p>')+'</div>';
    return [{complete,html:'<article class="production-card duet-card'+(complete?' is-complete':'')+'" data-duet-card="'+i+'" data-production-card="duet-'+i+'">'+
      '<div class="duet-picture">'+art+'<div class="duet-level"><span>'+levelLabel+'</span><span class="duet-level-marks" aria-hidden="true">'+levelMarks+'</span></div></div>'+
      '<div class="duet-body"><header><h3 tabindex="-1">'+pair.members+'</h3><p class="duet-name">'+title+'</p></header>'+
      bonus+'<div class="duet-requirements"><p>'+(complete?'Усиленные линии':'Для уровня '+shownLevel+' нужно по <b>'+stage.copies+'</b> станков каждой линии')+'</p>'+
      details+'</div>'+
      (complete?'':'<footer class="duet-footer"><p class="duet-price"><small>Цена уровня '+shownLevel+'</small><b>'+amountLabel(price)+'</b></p>'+
        actionButton(level?'Улучшить дуэт':'Активировать дуэт','pair',i,price,!ready)+'</footer>')+'</div></article>'}];
  }).sort((a,b)=>Number(a.complete)-Number(b.complete));
  const pairIntro='<div class="click-intro"><p>На карточке связки указаны две линии. Купи хотя бы по одной копии каждой во вкладке «Линии». Потом вернись сюда и нажми «Установить».</p></div>';
  const duets='<div class="duet-guide"><strong>Как открыть дуэт</strong>'+
    '<p>Докупи нужные станки во вкладке «Линии». Потом вернись сюда и оплати уровень подарками.</p>'+
    '<ul>'+duetStages.map(({copies},i)=>'<li><small>Уровень '+(i+1)+'</small><b>По '+copies+' станков</b></li>').join('')+'</ul>'+
    '<p>Количество указано для каждой из двух линий. Уже купленные станки засчитываются.</p></div>'+
    (pairs.map(item=>item.html).join('')||'<p class="production-empty">Дуэты появятся, когда откроются нужные линии.</p>')+
    (pairs.length&&pairs.length<pairings.length?'<p class="production-empty">Остальные дуэты откроются вместе с новыми линиями.</p>':'');
  const earned=[...game.levels,...game.duetLevels].reduce((sum,level)=>sum+level,0);
  const total=machines.length*upgradeSteps.length+pairings.length*duetStages.length;
  return productionUpgradeBoard('equipment','Станки','Улучшай станки и повышай выпуск линий.',earned,total,{
    line:boostCards('line',rate),
    pair:pairIntro+boostCards('pair',rate),
    levels:equipment,
    duets
  });
}
function clock(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function orderSource(order,sources){
  if(order.counter==='clicks')return 'Вручную · каждый клик даёт 1 к цели.';
  const names=sources?.map(id=>canBuyLine(id)?machines[id].name:'Закрытая линия').join(' · ')||'Все станки';
  return '<strong>'+names+'</strong><br>В зачёт идёт их автоматический выпуск. Ручные клики не считаются.';
}
function canTakeOrder(i){
  return game.earned>=orders[i].unlock&&(orders[i].lines?.every(canBuyLine)??true);
}
function openTimedWork(selector){
  taskTab='timed';
  taskReceipt='';
  openProductionAction('orders',selector);
}
const taskTabs={ready:'К получению',shop:'Цех',arcade:'Мини‑игры',rail:'Рейсы',timed:'На время'};
const taskLinks={wrap:'К упаковке',lines:'К линиям',equipment:'К станкам',album:'В альбом',
  factory:'В ателье',mini:'К мини‑игре',rail:'К рейсам'};
function taskCard({task,goals,ready,reward}){
  const [link]=task.link;
  const progress=goals.map(({label,progress,target})=>
    '<label><span>'+label+'<b>'+fmt(progress)+' / '+fmt(target)+'</b></span>'+
    '<progress value="'+progress+'" max="'+target+'"></progress></label>').join('');
  const stockNote=task.supplies?'<p class="workshop-task-stock">Расход · 120 коробок и 120 открыток</p>':'';
  const cargoWarning=ready&&task.supplies?
    winter.pinnedWarningText(task.supplies.map(([part,count])=>['parts',part,count])):'';
  const action=ready?
    '<button type="button" class="buy" data-task-claim="'+task.id+'">Забрать</button>':
    '<button type="button" class="workshop-task-link" data-task-link="'+task.id+'">'+
      (link==='factory'&&!game.owned[10]?'К почте Шухуа':taskLinks[link])+'</button>';
  return '<article class="workshop-task-card'+(ready?' is-ready':'')+'" data-production-card="task-'+task.id+'"><h4>'+task.title+'</h4>'+
    progress+stockNote+(cargoWarning?'<p class="pinned-cargo-warning">'+cargoWarning+'</p>':'')+
    '<footer><span>Награда <b>+'+amountLabel(reward)+'</b></span>'+action+'</footer></article>';
}
function renderTaskBoard(rate){
  const offers=WorkshopTasks.catalog.filter(availableWorkshopTask).map(task=>WorkshopTasks.inspect(game,task,rate));
  const ready=offers.filter(item=>item.ready&&!item.paid);
  const paid=offers.filter(item=>item.paid);
  taskTab??=ready.length?'ready':'shop';
  const timed=taskTab==='timed';
  byId('timed-work-content').hidden=!timed;
  const filtered=taskTab==='ready'?ready:offers.filter(item=>item.task.group===taskTab&&!item.paid);
  const next=new Set();
  const visible=filtered.filter(({task,ready})=>{
    if(ready)return true;
    if(next.has(task.track))return false;
    next.add(task.track);
    return true;
  }).sort((a,b)=>Number(b.ready)-Number(a.ready)||(a.ready&&b.ready?b.reward-a.reward:0));
  const empty=taskTab==='ready'?'Готовые задания появятся здесь. Прогресс можно посмотреть в соседних разделах.':
    taskTab==='arcade'?'Задания появятся, когда откроешь мини-игры или купишь новые станки.':'Все задания этого раздела выполнены.';
  const html=productionHero('Доска заданий','Выполняй цели параллельно и забирай подарки на покупки.',
    'Наград получено '+paid.length+' из '+offers.length,'workshop-task-hero')+
    '<nav class="workshop-task-tabs" aria-label="Разделы доски заданий">'+Object.entries(taskTabs).map(([key,label])=>
      '<button type="button" data-task-tab="'+key+'" aria-pressed="'+(key===taskTab)+'">'+label+
      (key==='ready'&&ready.length?' <b>'+ready.length+'</b>':'')+'</button>').join('')+'</nav>'+
    '<p class="workshop-task-receipt" role="status"'+(taskReceipt?'':' hidden')+'>'+taskReceipt+'</p>'+
    (game.taskRewardReserve?'<p class="workshop-task-reserve"><b>В резерве '+amountLabel(game.taskRewardReserve)+'.</b> Они поступят на баланс после трат.</p>':'')+
    (timed?'':'<div class="workshop-task-list">'+(visible.map(taskCard).join('')||'<p class="production-empty">'+empty+'</p>')+'</div>');
  if(taskBoard.dataset.content===html)return;
  const focused=document.activeElement;
  const attribute=taskBoard.contains(focused)&&['data-task-tab','data-task-claim','data-task-link'].find(key=>focused.hasAttribute(key));
  const value=attribute?focused.getAttribute(attribute):'';
  replaceProductionContent(taskBoard,html);
  if(attribute){
    const same=taskBoard.querySelector('['+attribute+'="'+value+'"]:not(:disabled)');
    (same||taskBoard.querySelector('[data-task-tab="'+taskTab+'"]'))?.focus({preventScroll:true});
  }
}
function openTaskLink(task){
  const [link,id]=task.link;
  if(link==='mini')winter.openMiniGame(id);
  else if(link==='rail')game.owned[5]?winter.openRail():openWorkshopLine(5,true);
  else if(link==='factory')game.owned[10]?winter.openFactory():openWorkshopLine(10,true);
  else if(link==='album')openWorkshopAlbum(undefined,{highlight:true});
  else if(link==='wrap'){
    const wrap=packingFocusTarget();
    wrap.scrollIntoView({block:'nearest'});
    wrap.focus({preventScroll:true});
  } else openProductionAction(link,link==='lines'?'.machine-info':'#equipment-group-levels .equipment-card');
}
function orderContent(){
  const active=game.order;
  if(active){
    const order=orders[active.id], done=active.progress>=active.target;
    const expired=!done&&Date.now()>active.deadline;
    const badges=badge('<span id="order-clock"></span>','accent')+badge('Награда +'+numberLabel(active.reward));
    return card(order.name,badges,done?actionButton('Забрать награду','claim',active.id):
      actionButton(expired?'Повторить':'Отменить',expired?'retry':'cancel',active.id),
      orderSource(order,active.sources)+'<p class="order-progress" id="order-progress" title="'+exactNumber(active.progress)+' / '+exactNumber(active.target)+'">'+fmt(active.progress)+' / '+fmt(active.target)+'</p>'+
      '<progress id="order-meter" aria-label="Готовность заказа" max="'+active.target+'" value="'+active.progress+'"></progress>');
  }
  const remaining=orders.flatMap((order,i)=>game.fulfilled.includes(i)?[]:[i]);
  const ready=remaining.filter(canTakeOrder);
  const cards=ready.map(i=>{
    const order=orders[i], terms=orderTerms(i);
    const badges=badge(clock(terms.duration),'accent')+badge(numberLabel(terms.target)+(order.counter==='clicks'?' кликов':' подарков'))+
      badge('Награда +'+numberLabel(terms.reward));
    return card(order.name,badges,actionButton(terms.available?'Взять заказ':'Нужно больше выпуска','order',i,0,!terms.available),
      orderSource(order,terms.sources));
  });
  if(remaining.length>ready.length)cards.push('<p class="production-empty">Новые задания появятся по мере роста производства.</p>');
  return cards.join('')||'<p>Все производственные заказы выполнены.</p>';
}
function albumBackdropSrc(item){
  return 'art/album/backdrops/'+item.artwork+'.webp';
}
function renderAlbumBackdrop(){
  const item=series[game.albumBackdrop];
  if(item){
    stage.dataset.albumBackdrop=item.artwork;
    stage.style.setProperty('--album-backdrop','url("'+albumBackdropSrc(item)+'")');
  }else{
    delete stage.dataset.albumBackdrop;
    stage.style.removeProperty('--album-backdrop');
  }
}
function renderAlbum(){
  if(!shopDialog.open||albumPanel.hidden)return;
  const signature=[game.owned,game.series,game.albumBackdrop,game.shop.equipped,machines.map((_,i)=>canBuyLine(i))].join('|');
  const grid=byId('album-cards');
  if(signature!==albumSignature){
    albumSignature=signature;
    const giftSrc=gift.querySelector('img').getAttribute('src');
    grid.innerHTML=series.map((item,index)=>{
      const collected=game.series.includes(index);
      if(!collected&&item.pieces.some(([line])=>!canBuyLine(line))){
        return '<article id="album-series-'+index+'" class="album-card album-locked">'+
          '<span class="album-card-visual" aria-hidden="true">?</span><h3 tabindex="-1">Закрытая серия</h3></article>';
      }
      const ready=WorkshopAlbum.ready(item,game.owned);
      const active=game.albumBackdrop===index;
      const titleId='album-series-title-'+index;
      const preview=collected?'<div class="album-card-visual album-scene">'+
        '<img class="album-scene-art" src="'+albumBackdropSrc(item)+'" alt="'+item.description+'" loading="lazy">'+
        '<img class="album-scene-gift" src="'+giftSrc+'" alt="">'+(active?'<span class="album-scene-active">На фоне</span>':'')+'</div>':
        '<div class="album-card-visual"><img class="album-series-icon" src="'+lineIcon(item.icon)+'" alt="" loading="lazy"></div>';
      const lines=item.pieces.map(([line,count,title])=>{
        const complete=collected||game.owned[line]>=count;
        const progress=collected?'✓':Math.min(game.owned[line],count)+' / '+count;
        return '<li'+(complete?' class="fulfilled"':'')+' title="'+title+'"><img src="'+lineIcon(line)+'" alt="" width="18" height="18" loading="lazy">'+
          '<span>'+machines[line].name+'</span><b'+(collected?' aria-label="Собрано"':'')+'>'+progress+'</b></li>';
      }).join('');
      const action=collected?'<button type="button" class="buy" data-album-backdrop="'+index+'" aria-describedby="'+titleId+'">'+
        (active?'Вернуть обычный фон':'Поставить фоном подарка')+'</button>':
        '<button type="button" class="buy" data-album-collect="'+index+'" aria-describedby="'+titleId+'"'+(ready?'':' data-missing="true"')+'>'+
        (ready?'Собрать':'Нужны линии')+' · '+numberLabel(item.cost)+'</button>';
      return '<article id="album-series-'+index+'" class="album-card" style="--series:'+item.color+'" aria-labelledby="'+titleId+'">'+preview+
        '<h3 id="'+titleId+'" tabindex="-1">'+item.name+'</h3><ul class="album-card-lines" aria-label="Линии серии">'+lines+'</ul>'+
        '<p class="album-card-bonus">+'+item.bonus+'% к выпуску навсегда</p>'+action+'</article>';
    }).join('');
    restoreHighlight(albumPanel);
  }
  grid.querySelectorAll('[data-album-collect]').forEach(button=>{
    button.disabled=Boolean(button.dataset.missing)||game.balance<series[Number(button.dataset.albumCollect)].cost;
  });
}
function collectSeries(index){
  const item=series[index];
  settle();
  if(!game.shop.access.album||!item||game.series.includes(index)||item.pieces.some(([line])=>!canBuyLine(line))||
    !WorkshopAlbum.ready(item,game.owned)||game.balance<item.cost)return;
  game.balance-=BigInt(item.cost);
  game.series.push(index);
  byId('album-message').textContent='Памятная карточка «'+item.name+'» открыта. Бонус к выпуску действует.';
  update();
  const selector='#album-series-'+index;
  highlightTarget(albumPanel,selector);
  const card=albumPanel.querySelector(selector);
  card?.scrollIntoView({block:'nearest',inline:'nearest'});
  card?.querySelector('[data-album-backdrop]')?.focus({preventScroll:true});
  save();
}
function updateProductionView(rate=income()){
  if(productionView==='lines')return;
  const active=game.order;
  const stage=active?(active.progress>=active.target?'done':Date.now()>active.deadline?'expired':'active'):'';
  const signature=JSON.stringify([productionView,game.owned,game.levels,game.hand,game.duetLevels,game.fulfilled,
    stage,active?.id,active?.deadline,machines.map((_,i)=>canBuyLine(i)),orders.map((_,i)=>canTakeOrder(i)),game.series,game.winter.games.moon.equippedBow,
    game.boosts,productionView==='orders'?null:rate,
    productionView==='upgrades'?[winter.handProgress().percent,winter.clickFactors(),PackingEvents.handFactor(game.events.scene,Date.now()),game.shop.levels]:null]);
  const isTaskView=productionView==='orders';
  const panel=byId(isTaskView?'timed-work-content':productionView+'-panel');
  if(isTaskView)renderTaskBoard(rate);
  if(signature!==productionSignature||productionView==='orders'&&!active){
    productionSignature=signature;
    const html=productionView==='upgrades'?upgradesContent(rate):productionView==='equipment'?equipmentContent(rate):orderContent();
    if(panel.dataset.content!==html){
      const focused=document.activeElement;
      const focusedTab=panel.contains(focused)&&focused.dataset.productionGroupTab;
      const focusedAction=panel.contains(focused)&&focused.dataset.productionAction;
      const focusedId=focusedAction&&focused.dataset.id;
      replaceProductionContent(panel,html,isTaskView?undefined:
        ()=>selectProductionGroup(productionView,selectedProductionGroup[productionView]));
      restoreHighlight(productionPanel);
      if(focusedTab)panel.querySelector('[data-production-group-tab="'+focusedTab+'"]')?.focus({preventScroll:true});
      if(focusedAction){
        const replacement=panel.querySelector('[data-production-action="'+focusedAction+'"][data-id="'+focusedId+'"]');
        let next=replacement;
        if(focusedAction==='hand'&&(!next||next.disabled)){
          next=panel.querySelector('[data-hand-card="'+focusedId+'"] h4');
        } else if(focusedAction==='event-upgrade'&&(!next||Number(next.dataset.price)>game.balance)){
          next=panel.querySelector('[data-event-upgrade="'+focusedId+'"] h3');
        } else if(focusedAction==='boost'&&!next){
          next=panel.querySelector('[data-boost-card="'+WorkshopBoosts.catalog[focusedId].id+'"] h3');
        } else if(focusedAction==='pair'){
          next=panel.querySelector('[data-duet-card="'+focusedId+'"] h3');
        }
        next?.focus({preventScroll:true});
      }
    }
  }
  if(productionView==='upgrades')updateHandUpgrades(panel,rate);
  panel.querySelectorAll('[data-price]').forEach(button=>{
    button.disabled=button.dataset.locked==='true'||Number(button.dataset.price)>game.balance;
  });
  if(productionView==='orders'&&active){
    const left=Math.max(0,Math.ceil((active.deadline-Date.now())/1000));
    showNumber(byId('order-progress'),fmt(active.progress)+' / '+fmt(active.target),
      exactNumber(active.progress)+' / '+exactNumber(active.target));
    byId('order-clock').textContent=stage==='done'?'Готово':left?clock(left):'Время вышло';
    byId('order-meter').value=active.progress;
  }
}
function changeProduction(view){
  clearHighlight(productionPanel);
  productionView=view;
  productionSignature='';
  for(const button of byId('production-tabs').querySelectorAll('button')){
    const selected=button.dataset.view===view;
    button.setAttribute('aria-pressed',String(selected));
    byId(button.dataset.view+'-panel').hidden=!selected;
  }
  byId('production-scroll').scrollTop=0;
  update();
}
function claimCost(cost,apply){
  if(game.balance<cost)return;
  game.balance-=BigInt(cost);
  apply();
}
function productionAction(action,i){
  if(action==='equipment-line'){openWorkshopLine(i,true,{highlight:true});return;}
  settle();
  if(action==='hand-orders'){winter.openOrders();return;}
  if(action==='hand-game'){winter.openMiniGame(i);return;}
  if(action==='hand-station'){stationAction(i)?.action();return;}
  const active=game.order;
  if(action==='event-upgrade'){
    const entry=eventUpgrades[i];
    if(!entry)return;
    const [id,item]=entry;
    const price=item.prices[game.shop.levels[id]];
    if(price===undefined)return;
    claimCost(price,()=>{
      game.shop.levels[id]++;
      status.textContent=item.name+' · уровень '+game.shop.levels[id];
    });
  } else if(action==='boost'){
    const boost=WorkshopBoosts.catalog[i];
    if(!boost||game.boosts.includes(boost.id)||!WorkshopBoosts.ready(boost,game))return;
    claimCost(boost.cost,()=>{
      game.boosts.push(boost.id);
      boostEffects=WorkshopBoosts.effects(game.boosts,machines.length,game.previousLinkBoosts);
      status.textContent='Улучшение «'+boost.name+'» куплено.';
    });
  } else if(action==='upgrade'&&game.owned[i]>=upgradeTarget(i)){
    claimCost(upgradePrice(i),()=>game.levels[i]++);
  } else if(action==='hand'&&handTracks.some(track=>nextHandUpgrade(track)===i)&&game.clicks>=specifications[i].clicks){
    claimCost(specifications[i].cost,()=>game.hand.push(i));
  } else if(action==='pair'){
    const pair=pairings[i];
    const stage=duetStages[game.duetLevels[i]];
    if(pair&&stage&&pair.lines.every(id=>canBuyLine(id)&&game.owned[id]>=stage.copies)){
      claimCost(pair.cost*stage.priceFactor,()=>game.duetLevels[i]++);
    }
  } else if((action==='order'||action==='retry')&&orders[i]&&canTakeOrder(i)&&!game.fulfilled.includes(i)){
    if(!active||active.id===i&&Date.now()>active.deadline&&active.progress<active.target){
      const {target,reward,duration,sources,available}=orderTerms(i);
      if(available)game.order={id:i,progress:0,target,reward,sources,deadline:Date.now()+duration*1000};
    }
  } else if(action==='cancel'&&active?.id===i&&active.progress<active.target){
    game.order=null;
  } else if(action==='claim'&&active?.id===i&&active.progress>=active.target&&!game.fulfilled.includes(i)){
    game.fulfilled.push(i);
    game.order=null;
    earn(active.reward);
    winter.orderCompleted(orderMembers[i]);
    status.textContent='Заказ выполнен. Получено '+amount(active.reward)+'.';
  }
  update();
  save();
}
function buyMachine(i) {
  settle();
  const {count,cost}=purchase(i);
  if (!canBuyLine(i) || game.balance < cost || !count) return;
  game.balance -= cost;
  game.owned[i]+=count;
  status.textContent = 'Куплено: '+machines[i].name+'. Выпуск · '+displayRate(income())+' в секунду.';
  update();
  save();
}
function wrap(e) {
  settle();
  const gain=clickYield();
  earn(gain);
  game.clicks++;
  progressOrder('clicks',1);
  winter.credit('clicks',1);
  update();
  save();
  const float = document.createElement('span');
  float.className = 'gain';
  float.textContent = '+'+fmt(gain);
  if(gain>99999)float.classList.add('gain-wide');
  float.setAttribute('aria-hidden','true');
  if (e.detail) {
    const box = stage.getBoundingClientRect();
    const x = Math.max(12, Math.min(box.width-36,e.clientX-box.left));
    float.style.setProperty('--x',x+'px');
    float.style.setProperty('--y',e.clientY-box.top+'px');
  }
  stage.append(float);
  window.setTimeout(()=>float.remove(),650);
  gift.classList.remove('bounce');
  void gift.offsetWidth;
  gift.classList.add('bounce');
}

const winter=WinterActivities.attach(game,{
  introduce:topic=>guide.firstVisit(topic),
  line:id=>canBuyLine(id)?machines[id].name:null,
  lineAction,
  lineName:id=>machines[id].name,
  focusPacking:()=>packingFocusTarget().focus({preventScroll:true}),
  stationAction,
  openAlbum:()=>openWorkshopAlbum(undefined,{highlight:true}),
  nextSeriesName:()=>series[albumSeriesTarget()]?.name,
  openLine:(id,single=false)=>openWorkshopLine(id,single,{highlight:true}),
  highlightTarget,restoreHighlight,clearHighlight,
  rate:income,
  earn,
  spend:cost=>{
    if(cost>game.balance)return false;
    game.balance-=BigInt(cost);
    return true;
  },
  sell:(revenue,basis)=>{
    const profit=BigInt(Math.max(0,revenue-basis));
    game.balance+=BigInt(revenue);
    game.earned+=profit;
    game.lifetime+=profit;
    return true;
  },
  gifts:amount,
  giftLabel:amountLabel,
  changed:()=>{update();save();},
  settle
});
const giftRain=GiftRain.attach(game.events,{
  focusGift:()=>packingFocusTarget().focus({preventScroll:true}),
  effects:()=>WinterShop.effects(game.shop),
  nextStamp:()=>GiftRain.nextStamp(game.events,game.winter.postcards),
  routeName:winter.routeName,
  openPostcard:winter.openPostcard,
  addRibbons:count=>{
    const {granted}=winter.rewardParts(1,count);
    return granted===count?'+'+fmt(count)+' лент':granted?
      '+'+fmt(granted)+' · в запас '+fmt(count-granted):'В запас +'+fmt(count)+' лент';
  },
  collectGolden:seconds=>{
    const count=Math.max(0,Math.floor(income()*seconds));
    earn(count);
    return '+'+amount(count);
  },
  changed:()=>{update();save();},
  settle
});
function renderGiftSkin(){
  const {equipped}=game.shop;
  const art=WinterShop.skins[equipped].art;
  const mainImage=gift.querySelector('img');
  if(mainImage.getAttribute('src')===art)return;
  mainImage.src=art;
}
renderGiftSkin();
function renderSiteTheme(){
  const {theme}=game.shop;
  if(theme==='classic')delete document.documentElement.dataset.workshopTheme;
  else document.documentElement.dataset.workshopTheme=theme;
}
renderSiteTheme();
const toyShelfPanel=byId('workshop-toys');
const toyShelf=WorkshopToys.attach(byId('workshop-toy-stage'),{
  autoplay:true,
  room:game.shop.toys.room,
  name:byId('workshop-toy-name'),
  changed:save
});
function renderToyShelf(){
  const {selected}=game.shop.toys;
  toyShelfPanel.hidden=!selected;
  toyShelf.show(selected);
}
renderToyShelf();
function spendShopGifts(price){
  settle();
  const cost=BigInt(price);
  if(game.balance<cost)return false;
  game.balance-=cost;
  return true;
}
const toyCollection=WorkshopToys.attachCollection(game.shop.toys,{
  balance:()=>game.balance,
  lineCount:id=>game.owned[id],
  lineName:id=>machines[id].name,
  lineIcon,
  amount,
  spend:price=>{
    const paid=spendShopGifts(price);
    if(paid&&!game.shop.toys.selected)WorkshopToys.advanceMilestones(game.shop.toys,game.lifetime);
    return paid;
  },
  changed:()=>{
    renderToyShelf();
    update();
    save();
  }
});
const shopView=WinterShop.attach(game.shop,{
  balance:()=>game.balance,
  amount,
  spend:spendShopGifts,
  save,
  changed:()=>{
    renderGiftSkin();
    update();
    save();
  },
  viewChanged:view=>{
    clearHighlight(albumPanel);
    albumHelp.setAttribute('aria-expanded','false');
    if(view==='toys')toyCollection.open();
    if(view==='album'){
      byId('album-message').textContent='';
      renderAlbum();
      communityTree.refreshAlbum();
    }
  }
});
const communityTree=CommunityTree.attach({
  online:account.online,routeName:winter.routeName,
  kits:()=>game.winter.crates[3],
  cargoWarning:count=>winter.pinnedWarningText([['crates',3,count]]),
  designProgress:()=>({
    paper:game.winter.games.miyeon.best.filter(Boolean).length,
    bows:game.winter.games.moon.best
  }),
  recipe:winter.treeRecipe,
  openRecipe:winter.openTreeRecipe,openRail:winter.openRail,openWeekly:winter.openWeekly,
  openPaper:winter.openPaper,openMoon:winter.openMoon,
  nickname:account.treeNickname,saveNickname:account.saveTreeNickname,
  async donate(input){
    if(donating||resetting)return {error:'unsynced'};
    settle();
    donating=true;
    try{
      game.savedAt=Date.now();
      const snapshot=structuredClone(saveSnapshot(game));
      const result=await account.donate(input,snapshot);
      if(!result.error){
        game.winter.crates[3]=snapshot.winter.crates[3];
        update();
      }
      return result;
    }finally{
      donating=false;
    }
  }
});
window.addEventListener('storage',event=>{
  if(!resetting&&account.wasReset(event)){
    resetting=true;
    location.reload();
  }
});
const accountDialog = byId('account-dialog');
if(account.online){
  byId('account-name').textContent=account.profile?.name||'Игрок';
  byId('account-provider').textContent=account.profile?.provider==='google'?'Вход через Google':
    account.profile?.provider==='email'?'Вход через почту':'Вход выполнен';
}
const resetStart = byId('reset-start');
const resetConfirmation = byId('reset-confirmation');
const resetError = byId('reset-error');
function selectAccountView(view){
  byId('account-progress').hidden=view!=='progress';
  byId('account-themes').hidden=view!=='themes';
  for(const button of accountDialog.querySelectorAll('[data-account-view]')){
    button.setAttribute('aria-pressed',String(button.dataset.accountView===view));
  }
  accountDialog.querySelector('.settings-body').scrollTop=0;
}
accountDialog.querySelector('.account-tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-account-view]');
  if(button)selectAccountView(button.dataset.accountView);
});
WinterShop.attachThemes(game.shop,()=>{
  renderSiteTheme();
  settle();
  save();
});
function openAccount(){
  byId('account-backup-tools').open=false;
  resetConfirmation.hidden=true;
  resetStart.setAttribute('aria-expanded','false');
  resetError.hidden=true;
  byId('settings-recovered-backup').hidden=!account.online||!account.backup();
  accountDialog.showModal();
  selectAccountView('progress');
}
byId('account-open').addEventListener('click',openAccount);
resetStart.addEventListener('click',()=>{
  resetConfirmation.hidden=false;
  resetStart.setAttribute('aria-expanded','true');
  byId('reset-cancel').focus();
});
byId('reset-cancel').addEventListener('click',()=>{
  resetConfirmation.hidden=true;
  resetStart.setAttribute('aria-expanded','false');
  resetError.hidden=true;
  resetStart.focus();
});
byId('reset-confirm').addEventListener('click',async ()=>{
  if(resetting)return;
  resetting=true;
  const button=byId('reset-confirm');
  button.disabled=true;
  const blank=load(null,crypto.randomUUID());
  blank.savedAt=Date.now();
  if(await account.reset(saveSnapshot(blank),{resetRanking:true})){
    location.reload();
    return;
  }
  resetting=false;
  button.disabled=false;
  resetError.textContent='Не удалось сбросить прогресс. Попробуй ещё раз.';
  resetError.hidden=false;
});
const promptAccountSignIn=WorkshopHost.prepareAccount(account.online);
function showAccountSignIn(){
  selectAccountView('progress');
  promptAccountSignIn();
}
const guide=WorkshopGuide.attach({
  seenKey:guideSeenKey,
  guest:!account.online&&Boolean(globalThis.WorkshopConfig?.firebase),
  duetCopyRequirements,
  signIn:showAccountSignIn,
  focusPacking:()=>{
    const target=packingFocusTarget();
    target.scrollIntoView({block:'nearest'});
    target.focus({preventScroll:true});
  }
});
byId('account-retry-login').addEventListener('click',showAccountSignIn);
for(const button of document.querySelectorAll('[data-community-sign-in]')){
  button.addEventListener('click',()=>{
    byId('community-tree').close();
    showAccountSignIn();
  });
}
byId('account-signout').hidden=!account.online;
byId('workshop-goal-open').addEventListener('click',()=>{
  if(!goalAction)return;
  actionsDialog.close();
  goalAction();
});
byId('actions-open').addEventListener('click',()=>{
  if(trainingActive&&game.owned[WorkshopPuzzles.paperLine]){
    trainingActive=false;
    try { localStorage.setItem(trainingKey,'done'); } catch {}
    renderFirstSteps();
  }
  actionsDialog.showModal();
  renderWorkshopActions();
  actionsList.scrollTop=0;
  byId('actions-close').focus();
});
firstStepAction.addEventListener('click',()=>{
  if(game.owned[WorkshopPuzzles.paperLine])byId('actions-open').click();
  else openWorkshopLine(WorkshopPuzzles.paperLine,true,{highlight:true});
});
purchaseGoal.addEventListener('change',()=>{
  game.purchaseGoal=purchaseGoal.value===''?null:Number(purchaseGoal.value);
  renderPurchasePlan();
  save();
});
byId('rhythm-boost').addEventListener('click',()=>{
  settle();
  if(!MidnightRehearsal.activateBonus(game.winter.games.rhythm,Date.now()))return;
  update();
  save();
  packingFocusTarget().focus({preventScroll:true});
});
byId('purchase-open').addEventListener('click',()=>{
  openWorkshopLine(plannedLine,true);
});
purchasePlan.addEventListener('toggle',renderPurchasePlan);
purchaseOptions.addEventListener('click',event=>{
  const button=event.target.closest('[data-compare-buy]');
  if(button)plannedUpgrades[Number(button.dataset.compareBuy)]?.action();
});
pinnedRoutePanel.addEventListener('click',event=>{
  const action=event.target.closest('[data-pinned-route]')?.dataset.pinnedRoute;
  const plan=pinnedRoutePlan;
  if(!action||!plan)return;
  if(action==='unpin'){
    winter.unpinRoute();
    byId('actions-close').focus({preventScroll:true});
    return;
  }
  const open=action==='open'?plan.open:action.startsWith('next-')?plan.next?.links[Number(action.slice(5))]?.open:
    plan.missingSets.find(set=>'recipe-'+set.recipe===action)?.open;
  if(open){
    actionsDialog.close();
    open();
  }
});
actionsList.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-workshop-action]');
  const item=visibleActions.get(trigger?.dataset.workshopAction);
  if(!item)return;
  actionsDialog.close();
  item.action();
});
byId('offline-dismiss').addEventListener('click',()=>{
  byId('offline-notification').hidden=true;
  byId('actions-open').focus({preventScroll:true});
});
byId('account-reload').addEventListener('click',()=>{settle();save();location.reload();});
byId('account-backup').addEventListener('click',()=>{settle();save();downloadProgress(game);});
byId('settings-backup').addEventListener('click',()=>downloadProgress(game));
byId('settings-recovered-backup').addEventListener('click',()=>downloadProgress(account.backup()));
byId('offline-example-payout').textContent=exactAmount(offlinePercent);
byId('offline-limit').textContent=offlineHours+' часов';
const saveFile=byId('settings-save-file');
byId('settings-import').addEventListener('click',()=>saveFile.click());
saveFile.addEventListener('change',async()=>{
  const file=saveFile.files[0];
  saveFile.value='';
  if(!file||resetting)return;
  const status=byId('settings-import-status');
  try{
    const data=JSON.parse(await file.text());
    if(!Array.isArray(data?.owned)||!Array.isArray(data?.hand)||!Number.isSafeInteger(data.savedAt)||data.savedAt<=0||
      !Number.isSafeInteger(data.clicks)||data.clicks<0||readGiftTotal(data.balance)===null||readGiftTotal(data.earned)===null)throw new Error('Format');
    if(!window.confirm('Заменить текущий прогресс сохранением из файла?'))return;
    resetting=true;
    const restored=load(data,typeof data.generation==='string'?data.generation:'');
    restored.generation=crypto.randomUUID();
    restored.savedAt=Date.now();
    if(await account.reset(saveSnapshot(restored))){location.reload();return;}
    status.textContent='Не удалось записать прогресс. Проверь подключение и попробуй ещё раз.';
  }catch{
    status.textContent='Этот файл не похож на сохранение MY, Happy New Year.';
  }
  resetting=false;
  status.hidden=false;
});
byId('account-signout').addEventListener('click',async event=>{
  if(resetting)return;
  const button=event.currentTarget;
  const status=byId('account-signout-status');
  button.disabled=true;
  status.hidden=true;
  settle();
  save();
  try{
    if(!(await account.flush())){
      status.textContent='Сохранение не отправилось. Повтори попытку или скачай копию прогресса.';
      status.hidden=false;
      return;
    }
    await WorkshopHost.signOut();
  }catch{
    status.textContent='Не удалось выйти из аккаунта. Попробуй ещё раз.';
    status.hidden=false;
  }finally{
    button.disabled=false;
  }
});
function creditOffline(now){
  const away=Math.max(0,Math.floor((now-game.savedAt)/1000));
  if(!game.savedAt||away<60)return false;
  const frozen=PackingEvents.frostSeconds(game.events.scene,game.savedAt,now);
  const productionTime=Math.min(offlineHours*3600,Math.max(0,away-frozen))*offlinePercent/100;
  if(!productionTime)return false;
  const giftsBefore=game.balance;
  earn(Math.floor(income()*productionTime*winter.bowBoost('offline')));
  const materials=winter.produce(productionTime);
  const gains=[...(game.balance>giftsBefore?[amount(game.balance-giftsBefore)]:[]),...materials];
  if(gains.length){
    byId('offline-notification').hidden=false;
    byId('offline-note').textContent=gains.join(' · ');
  }
  return true;
}
showSync(account.online?(account.pending?'syncing':'saved'):'guest');
const shopUnlocked=WinterShop.unlockSections(game.shop,game.balance,game.series.length>0);
const offlineCredited=creditOffline(Date.now());
if(shopUnlocked||offlineCredited||account.pending)save();
if(account.pending)void account.flush();
document.addEventListener('visibilitychange',()=>{
  if(resetting||donating)return;
  const paused=giftRain.pause(document.hidden||Boolean(document.querySelector('dialog[open]')));
  if(document.hidden){
    settle();
    save();
    if(account.online)void account.flush();
  }else if(paused){update();save();}
});
albumHelp.addEventListener('click',()=>{
  albumHelp.setAttribute('aria-expanded',String(albumHelp.getAttribute('aria-expanded')!=='true'));
});
shopDialog.addEventListener('click',event=>{
  if(!event.target.closest('.album-help'))albumHelp.setAttribute('aria-expanded','false');
});
shopDialog.addEventListener('close',()=>{
  albumHelp.setAttribute('aria-expanded','false');
  clearHighlight(albumPanel);
});
byId('album-cards').addEventListener('click',event=>{
  const collect=event.target.closest('[data-album-collect]');
  if(collect&&!collect.disabled)collectSeries(Number(collect.dataset.albumCollect));
  const backdrop=event.target.closest('[data-album-backdrop]');
  if(backdrop)setAlbumBackdrop(Number(backdrop.dataset.albumBackdrop));
});
function setAlbumBackdrop(index){
  if(!game.series.includes(index))return;
  const restore=game.albumBackdrop===index;
  game.albumBackdrop=restore?null:index;
  renderAlbumBackdrop();
  save();
  shopDialog.close();
  status.textContent=restore?'Обычный фон упаковки восстановлен.':
    'Фон «'+series[index].name+'» установлен.';
  stage.scrollIntoView({block:'nearest'});
  packingFocusTarget().focus({preventScroll:true});
}
renderAlbumBackdrop();
byId('production-tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-view]');
  if(button)changeProduction(button.dataset.view);
});
const clickBreakdown=byId('click-breakdown');
clickBreakdown.addEventListener('beforetoggle',event=>{
  if(event.newState!=='open')return;
  const progress=winter.handProgress();
  renderClickBreakdown(clickReading(income(),Date.now(),undefined,boostEffects.clickShare,progress),progress);
});
clickBreakdown.addEventListener('click',event=>{
  const target=event.target.closest('[data-production-action]');
  if(!target)return;
  clickBreakdown.hidePopover();
  productionAction(target.dataset.productionAction,Number(target.dataset.id));
});
byId('rate-breakdown').addEventListener('beforetoggle',event=>{
  if(event.newState==='open')renderRateBreakdown(productionReading(income(),Date.now()));
});
byId('bulk-controls').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  bulk=button.value==='max'?'max':Number(button.value);
  for(const option of byId('bulk-controls').querySelectorAll('button'))
    option.setAttribute('aria-pressed',String(option===button));
  update();
});
byId('production-scroll').addEventListener('click',event=>{
  const tab=event.target.closest('[data-production-group-tab]');
  if(tab){
    selectProductionGroup(productionView,tab.dataset.productionGroupTab);
    byId('production-scroll').scrollTop=0;
    return;
  }
  const button=event.target.closest('[data-production-action]');
  if(button&&!button.disabled)productionAction(button.dataset.productionAction,Number(button.dataset.id));
});
function claimWorkshopTask(id){
  settle();
  const reward=WorkshopTasks.claim(game,id,income());
  if(!reward)return;
  earn(0);
  taskReceipt='Получено '+amount(reward)+'.';
  status.textContent=taskReceipt;
  update();
  save();
}
taskBoard.addEventListener('click',event=>{
  const button=event.target.closest('button:not(:disabled)');
  if(!button)return;
  const {taskTab:tab,taskLink,taskClaim}=button.dataset;
  if(tab&&Object.hasOwn(taskTabs,tab)){
    taskTab=tab;
    taskReceipt='';
    renderTaskBoard(income());
  }else if(taskLink){
    const task=WorkshopTasks.catalog.find(task=>task.id===taskLink);
    if(task)openTaskLink(task);
  }else if(taskClaim)claimWorkshopTask(taskClaim);
});
update();
byId('game-room').inert=false;
byId('account-open').disabled=false;
byId('winter-shop-open').disabled=false;
byId('game-loading').hidden=true;
gift.addEventListener('click',wrap);
if(newGame)guide.welcome();
let lastBalanceFrame = -Infinity;
let economyChanged = false;
function tickBalance(frameTime) {
  requestAnimationFrame(tickBalance);
  if (resetting || donating || document.hidden || frameTime-lastBalanceFrame<33) return;
  lastBalanceFrame = frameTime;
  economyChanged = settle() || economyChanged;
  renderBalance();
}
requestAnimationFrame(tickBalance);

let lastEventTick=performance.now();
window.setInterval(()=>{
  if(resetting)return;
  const now=performance.now();
  const delta=Math.min(500,Math.max(0,Math.round(now-lastEventTick)));
  lastEventTick=now;
  if(donating)return;
  const blocked=document.hidden||Boolean(document.querySelector('dialog[open]'));
  const pauseChanged=giftRain.pause(blocked);
  if(!document.hidden)communityTree.tick(delta);
  const packed=settle()||economyChanged;
  economyChanged=false;
  const milestone=blocked?null:WorkshopToys.advanceMilestones(game.shop.toys,game.lifetime);
  if(milestone){
    toyShelf.celebrate(milestone);
    save();
  }
  const gardenChanged=winter.growGarden();
  const eventChanged=giftRain.tick(delta,!blocked&&game.owned.some(Boolean))||pauseChanged;
  if (packed||gardenChanged||eventChanged||shownRhythmSeconds!==rhythmSeconds(Date.now())) {
    update();
    if(gardenChanged||eventChanged||Date.now()-game.savedAt>=2500)save();
  } else {
    if(productionView==='orders'&&game.order)updateProductionView();
    if(actionsDialog.open)renderWorkshopActions();
  }
},250);
}

startWorkshop().catch(error=>{
  console.error(error);
  document.getElementById('game-loading').textContent='Не удалось открыть мастерскую. Обнови страницу, чтобы попробовать снова.';
});
