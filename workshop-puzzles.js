'use strict';

const WorkshopPuzzles = (() => {
  const command=(action,key,label,attrs='',disabled=false)=>'<button type="button" data-winter-action="games-'+action+
    '" data-key="'+key+'" '+attrs+(disabled?' disabled':'')+'>'+label+'</button>';
  const titleAttr=(title)=>'aria-label="'+title+'" title="'+title+'"';
  const safeId=(id,size)=>Number.isInteger(id)&&id>=0&&id<size;
  const countBad=value=>Number.isSafeInteger(value)&&value>=0?Math.min(999,value):0;
  const seedFrom=value=>{
    let seed=value>>>0;
    return max=>{
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return Math.floor(seed/4294967296*max);
    };
  };
  function shuffle(items,choose){
    const result=items.slice();
    for(let i=result.length-1;i>0;i--){
      const j=choose(i+1);
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  const playHeader=(image,title,description)=>'<header class="puzzle-hero"><img src="art/minigames/'+image+
    '.webp" alt="" width="1440" height="480"><div><h2 id="workshop-puzzle-title" tabindex="-1">'+title+
    '</h2><p>'+description+'</p></div></header>';
  const stars=(score)=>score?'★'.repeat(score)+'☆'.repeat(3-score):'';
  const bestScores=(source,size)=>Array.from({length:size},(_,i)=>Math.min(3,countBad(source?.[i])));
  const completed=best=>best.filter(Boolean).length;
  const boost=best=>Math.min(16,Math.floor(completed(best)/4)*2);
  const levelOpen=(best,id)=>safeId(id,best.length)&&(id===0||best[id-1]>0);
  const nextLevel=best=>{
    const index=best.findIndex(score=>!score);
    return index<0?best.length-1:index;
  };
  function nextButton(prefix,level,best,label){
    return levelOpen(best,level+1)?command(prefix+'-level',level+1,label,'class="puzzle-primary"'):'';
  }
  const playTabs=(prefix,tab,entries)=>'<nav class="puzzle-tabs" aria-label="Раздел игры">'+entries.map((label,id)=>
    command(prefix+'-tab',id,label,'aria-pressed="'+(tab===id)+'"')).join('')+'</nav>';
  const locked=(prefix,desc)=>'<div class="puzzle-panel puzzle-locked"><p>'+desc+'</p>'+
    command(prefix+'-line',0,'К производству','class="puzzle-primary"')+'</div>';
  function completion(title,detail,score,actions){
    return '<section class="puzzle-win" role="status"><div class="puzzle-stars" aria-label="'+score+
      ' из 3 звёзд">'+stars(score)+'</div><h3>'+title+'</h3><p>'+detail+'</p><div class="puzzle-actions">'+actions+'</div></section>';
  }

  const toyCount=32;
  const furs=['Алый','Синий','Зелёный','Фиолетовый','Медовый','Розовый','Снежный'];
  const toyFurs=[0,1,2,3,6,4,2,5,3,1,6,4,2,1,3,5,4,2,5,3,6,0,1,4,6,5,3,2,0,4,1,0];
  const scarves=[
    ['алый','#a82e48','#f8c191','полоски'],
    ['лиловый','#745395','#ead7ff','крапинки'],
    ['еловый','#25836e','#e6daa1','полоски'],
    ['голубой','#477a9f','#b5f3f4','крапинки']
  ];
  const marks=['звезда','луна','сердечко','ромб'];
  const locations=['на левом ухе','на правом ухе','на спине'];
  const toyNames=[
    'Пончик с ярмарки','Плюш у книжного окна','Почтальон Марципан','Мохнатый конькобежец','Соня в снежном шаре','Кролик из театра','Дежурный в оранжерее','Неуловимый Крош',
    'Звёздный пассажир','Сосед с третьей полки','Тёплый Пломбир','Сторож фонариков','Корица к завтраку','Плюшевый капитан','Ночной Марс','Пуговка на гастролях',
    'Печенье для метели','Варежкин друг','Чайный беглец','Песенка в кармане','Белый билет','Алый дозор','Непромокаемый Плюш','Крендель у камина',
    'Снег на макушке','Кролик с секретом','Тихий Гром','Гость из соседнего дома','Письмо под шарфом','Мороз и какао','Вахта на маяке','Последний с ярмарки'
  ];
  const toyStories=[
    'Пончик пропал у прилавка с пончиками. На допросе кондитер уверял, что это совпадение.',
    'Хозяйка читала ему по главе перед сном. Пока они были в разлуке, она держала закладку на той же странице.',
    'Марципан сам вёз письмо под шарфом. Получатель догадался, кто почтальон, по крошкам пряника.',
    'Его придумали взять на каток, потому что он ни разу там не падал. Это технически правда: все круги его носили на руках.',
    'Подруга оставила его у витрины со снежными шарами. Теперь каждый вечер с улицы машет ему продавец.',
    'Под первые аплодисменты он свалился с кресла. Его подняли три соседа сразу.',
    'Юци решила, что он охраняет ёлки. Шухуа нашла его спящим под самой маленькой.',
    'В поисках Кроша обошли весь квартал. Сам Крош всё это время терпеливо сидел у чайника.',
    'Он ехал к бабушке под отдельным билетом. Контролёр пробил два места и ни о чём не спросил.',
    'За ним вернулись с деревянной лестницей. Плюш так и остался самым высоким жителем квартиры.',
    'Он пахнет ванилью. Хозяин настаивает, что всему виной соседство с рождественским печеньем.',
    'Улицу украсили фонарями, а ему доверили самый маленький. Он носит его даже днём.',
    'Корица спала рядом с сахарницей. К утру на ней лежала одна снежинка из сахарной пудры.',
    'В лодочке плавал только по ковру. На капитанском мостике это считается службой.',
    'У его кровати висели бумажные звёзды. Пока он пропадал, никто их не снимал.',
    'После школьного концерта Пуговку приняли за часть декораций. У неё теперь собственный поклон.',
    'Кролика завернули в полотенце вместе с тёплым печеньем. Разворачивали его всей семьёй.',
    'Они потерялись одновременно. Варежку нашли первой, и она терпеливо ждала кролика в бюро.',
    'На каждую чашку хозяин ставит две ложки. Одну он бережёт для своего кролика.',
    'Хозяйка напевала ему в кармане пальто. После возвращения она наконец вспомнила последний куплет.',
    'Билет до дома хранился под шарфом. По дороге кролик видел снегоуборщик и два рассвета.',
    'У красного кролика была ночная смена у окна. Домой он вернулся к первому снегу.',
    'Плюша нашли у фонтана. Он уверял взглядом, что пришёл туда только полюбоваться.',
    'Однажды Крендель помог сделать гирлянду из сушёных апельсинов. С тех пор он отвечает за запах праздника.',
    'Снежинку на макушке стряхнули, прежде чем посадить его к батарее. Она не успела растаять в дороге.',
    'Секрет обнаружили во втором кармане. Там лежала записка «Спасибо, что вернули меня домой».',
    'Гром сидел рядом, когда в доме выключили свет. Так ему и придумали имя.',
    'Его нашла соседка и принесла вместе с пирогом. На этот раз ушли домой четверо, считая пирог.',
    'Из-под шарфа достали письмо с рисунком. Кролику на рисунке уже завязали новый бант.',
    'Его ждала кружка игрушечного какао. Рядом поставили настоящую, для Юци.',
    'Кролик вернулся к смотрителю маяка. В домике ему отвели сухую полку с видом на снег.',
    'Последнюю игрушку с ярмарки встретили хлопушкой. Колпачок пришлось срочно перешивать под два уха.'
  ];
  const toyPortrait=(id)=>{
    const choose=seedFrom((id+1)*165923);
    return {fur:toyFurs[id],scarf:choose(scarves.length),mark:choose(marks.length),
      location:id<4?id%2:id<8?2:id%3,button:choose(2),patch:choose(2)};
  };
  const toyScenes=[0,2,0,1,0,0,1,2,0,2,2,0,2,3,2,0,2,1,2,0,1,1,3,2,1,2,2,0,0,2,3,0];
  const toys=toyNames.map((name,id)=>({name,story:toyStories[id],scene:toyScenes[id],...toyPortrait(id)}));
  function caseSize(level){return level<12?1:level<24?2:3;}
  function shelfFor(level){
    const choose=seedFrom((level+31)*56401813);
    const cases=Array.from({length:caseSize(level)},(_,index)=>index?level-index:level);
    const shelf=cases.map((id,order)=>({...toys[id],caseOrder:order}));
    const signature=toy=>[toy.fur,toy.scarf,toy.mark,toy.location,toy.button,toy.patch].join('');
    for(let i=shelf.length;i<(level<4?5:level<12?8:level<24?10:12);i++){
      const model=shelf[i%cases.length];
      const known=level<4?['fur','scarf','location','mark']:['mark','scarf','fur','location','button','patch'];
      const toy={...model,caseOrder:-1};
      if(i<cases.length+2){
        const unusedFurs=furs.map((_,id)=>id).filter(id=>!shelf.some(item=>item.fur===id));
        toy.fur=unusedFurs[choose(unusedFurs.length)];
      }else{
        const key=known[choose(known.length)];
        const range={fur:furs.length,scarf:scarves.length,mark:marks.length,location:locations.length,button:2,patch:2}[key];
        toy[key]=(toy[key]+1+choose(range-1))%range;
      }
      if(shelf.some(item=>signature(item)===signature(toy))){
        toy.fur=choose(furs.length);toy.scarf=choose(scarves.length);toy.mark=choose(marks.length);toy.location=choose(locations.length);
        if(shelf.some(item=>signature(item)===signature(toy))){i--;continue;}
      }
      shelf.push(toy);
    }
    return {cases,shelf:shuffle(shelf,choose)};
  }
  function toyDraft(source,best){
    if(!levelOpen(best,source?.level))return null;
    const found=countBad(source.found);
    if(found>=caseSize(source.level))return null;
    return {level:source.level,found,misses:countBad(source.misses)};
  }
  function restoreYuqi(source){
    const best=bestScores(source?.best,toyCount), drafts={};
    for(const item of Object.values(source?.drafts||{})){
      const draft=toyDraft(item,best);
      if(draft)drafts[draft.level]=draft;
    }
    const legacy=toyDraft(source?.draft,best);
    if(legacy&&!drafts[legacy.level])drafts[legacy.level]=legacy;
    const last=levelOpen(best,source?.last)?source.last:legacy?.level??null;
    return {best,drafts,last};
  }
  const toyFeatures=toy=>[
    'Шёрстка «'+furs[toy.fur]+'»',
    'Шарф '+scarves[toy.scarf][0]+' в '+scarves[toy.scarf][3],
    'Нашивка '+marks[toy.mark]+' '+locations[toy.location],
    toy.button?'На жилете одна пуговица':'На жилете две пуговицы',
    toy.patch?'На спине есть заплатка':'Спинка без заплатки'
  ];
  function visibleToy(toy,back){
    const clues=toyFeatures(toy);
    return [clues[0],clues[1],...(back?[clues[4]]:[clues[3]]),...((toy.location===2)===back?[clues[2]]:[])];
  }

  function toyArt(toy,back,lazy=false){
    const [,scarf,stripe,pattern]=scarves[toy.scarf];
    return '<span class="toy-figure rabbit-fur-'+toy.fur+(back?' toy-back':'')+'" aria-hidden="true" style="--scarf:'+scarf+';--stitch:'+stripe+'">'+
      '<img src="art/minigames/bureau/rabbit-'+(back?'back':'front')+'.webp" width="256" height="256" alt=""'+(lazy?' loading="lazy"':'')+'>'+
      '<i class="toy-scarf'+(pattern==='крапинки'?' is-dotted':'')+'"></i>'+
      (back?(toy.patch?'<i class="toy-patch"></i>':''):'<i class="toy-buttons'+(toy.button?' is-single':'')+'"></i>')+
      (((toy.location===2)===back)?'<i class="toy-mark mark-'+toy.mark+' location-'+toy.location+'"></i>':'')+'</span>';
  }
  function postcard(toy,title=toy.name,headingAttrs=''){
    return '<article class="plush-postcard"><div class="plush-postcard-art scene-'+toy.scene+'">'+toyArt(toy,false)+'</div>'+
      '<div class="plush-postcard-letter"><h4'+headingAttrs+'>'+title+'</h4><p>'+toy.story+'</p></div></article>';
  }
  function attachYuqi(state,api){
    let level=state.last??nextLevel(state.best), tab=0, selected=-1, back=false, result=null, note='';
    const tabs=['Поиск','Уровни','Правила'];
    let story=null;
    let room=shelfFor(level), zoom=false, marked=-1;
    const twinCase=()=>room.cases.length===1&&level%3===1;
    let found=state.drafts[level]?.found||0, misses=state.drafts[level]?.misses||0;
    function start(id){
      level=id;
      room=shelfFor(level);
      found=state.drafts[level]?.found||0;
      misses=state.drafts[level]?.misses||0;
      selected=-1;back=false;zoom=false;marked=-1;result=null;note='';
      state.last=id;
    }
    function saveCase(){
      state.last=level;
      state.drafts[level]={level,found,misses};
    }
    function rewardNotice(){
      const pending=api.pending();
      return pending?'<p class="puzzle-reward">'+pending+' игрушек ждут места на складе. '+command('plush-claim',0,'Забрать')+'</p>':'';
    }
    function play(){
      const large=zoom&&room.shelf[selected];
      const compare=twinCase()&&marked>=0&&marked!==selected;
      const shelf=result?win():large?
        '<div class="plush-zoom-stage">'+(compare?'<figure>'+toyArt(room.shelf[marked],back)+'<figcaption>Игрушка № '+(marked+1)+'</figcaption></figure>':'')+
        '<figure>'+toyArt(large,back)+'<figcaption>Игрушка № '+(selected+1)+' · '+(back?'спинка':'лицевая сторона')+'</figcaption></figure></div>':
        '<div class="plush-shelf" style="--shelf-rows:'+Math.ceil(room.shelf.length/(room.shelf.length===5?3:4))+
        '" data-size="'+room.shelf.length+'">'+
        room.shelf.map((item,id)=>{
          const returned=item.caseOrder>=0&&item.caseOrder<found;
          return command('plush-pick',id,toyArt(item,false)+'<span>'+(returned?'Дома':'№ '+(id+1))+'</span>',
            'class="plush-spot'+(marked===id?' is-marked':'')+'" '+titleAttr('Игрушка № '+(id+1)+(returned?' · возвращена':''))+' aria-pressed="'+(id===selected)+'"',returned);
        }).join('')+'</div>';
      return '<section class="puzzle-panel plush-shelf-panel"><div class="puzzle-panel-head">'+
        '<h3>Полка находок</h3><span>Уровень '+(level+1)+
        '</span></div><div class="plush-shelf-stage">'+shelf+'</div>'+
        (result?'':'<p class="puzzle-footnote">'+(large?'Нажми «К полке», чтобы снова увидеть все игрушки.':'Выбери игрушку на полке, чтобы рассмотреть её')+'</p>')+'</section>';
    }
    function win(){
      const toy=toys[room.cases[result.storyIndex]];
      const picker=room.cases.length>1?'<div class="plush-win-stories" role="group" aria-label="Истории найденных кроликов">'+
        room.cases.map((id,index)=>command('plush-win-story',index,toyArt(toys[id],false),
          titleAttr(toys[id].name)+' aria-pressed="'+(index===result.storyIndex)+'"')).join('')+'</div>':'';
      return '<section class="puzzle-win plush-win" aria-label="Итог уровня"><div class="plush-win-header" aria-live="polite">'+
        '<div class="puzzle-stars" aria-label="'+result.score+' из 3 звёзд">'+stars(result.score)+'</div>'+
        '<h3>Уровень пройден</h3></div><div class="plush-win-story" tabindex="0" role="region" aria-label="История кролика">'+
        postcard(toy,'<span class="plush-win-name">'+toy.name+'</span><span class="plush-win-home">Кролик вернулся домой</span>')+
        '<p class="plush-win-reward">'+result.text+'</p></div>'+picker+'<div class="puzzle-actions">'+
        nextButton('plush',level,state.best,'Следующий уровень')+command('plush-win-album',level,'К уровням')+
        command('plush-restart',level,'Повторить')+'</div></section>';
    }
    function desk(){
      if(result)return '<h3>Уровень завершён</h3><p class="puzzle-footnote">Открытка с кроликом во вкладке «Уровни».</p>';
      const target=toys[room.cases[found]], toy=room.shelf[selected];
      const mode=room.cases.length>1?'Заявка '+(found+1)+' из '+room.cases.length:
        level%3===2?'Заявка с открыткой':twinCase()?'Сравнение близнецов':'Пропавший кролик';
      const clues=toyFeatures(target);
      const icon='mark-'+target.mark;
      const postcardClue=mode==='Заявка с открыткой'?'<li class="plush-clue-picture"><span class="plush-clue-art scene-'+target.scene+'"><i class="toy-mark '+icon+
        '" aria-hidden="true"></i></span><span>С рисунка на открытке · '+clues[2].toLowerCase()+'</span></li>':'';
      const controls=toy?'<div class="puzzle-actions plush-inspect-actions">'+command('plush-turn',0,'Повернуть')+
        command('plush-zoom',0,zoom?'К полке':marked>=0&&marked!==selected?'Сравнить':'Крупнее','aria-pressed="'+zoom+'"')+
        (twinCase()&&!zoom?command('plush-mark',0,marked===selected?'Снять отметку':'Запомнить','aria-pressed="'+(marked===selected)+'"'):'')+
        command('plush-submit',0,'Вернуть хозяину','class="puzzle-primary"')+'</div>':'';
      return '<div class="plush-desk"><div class="plush-desk-body" tabindex="0" role="region" aria-label="Приметы кролика">'+
        '<div class="puzzle-panel-head"><h3>'+mode+'</h3></div><div class="plush-letter"><ul>'+
        clues.map((clue,index)=>postcardClue&&index===2?postcardClue:'<li>'+clue+'</li>').join('')+'</ul></div>'+
        (toy?'<div class="plush-inspect"><div class="plush-portrait">'+toyArt(toy,back)+'<span>'+(back?'Спинка':'Лицевая сторона')+
          '</span></div><div><strong>Игрушка № '+(selected+1)+'</strong><ul>'+visibleToy(toy,back).map(clue=>'<li>'+clue+'</li>').join('')+
          '</ul></div></div>':'<p class="puzzle-footnote">Некоторые приметы можно увидеть только со спины</p>')+
        '</div><p class="puzzle-feedback" role="status">'+note+'</p>'+controls+'</div>';
    }
    function caseCard(toy,id){
      const score=state.best[id], number='Уровень '+(id+1);
      if(score){
        return command('plush-story',id,'<span class="plush-album-art">'+toyArt(toy,false,true)+'</span>'+
          '<span class="plush-album-caption"><strong>'+toy.name+'</strong><small>'+number+
          ' · <span class="plush-card-stars" aria-hidden="true">'+stars(score)+'</span></small></span>',
          'class="seed-card plush-album-card" aria-label="Открытка · '+toy.name+' · '+number+' · '+score+' из 3 звёзд"');
      }
      const playable=levelOpen(state.best,id), draft=state.drafts[id];
      return command('plush-level',id,'<span class="garden-mystery" aria-hidden="true">?</span>'+
        '<span class="plush-album-caption"><strong>'+number+'</strong><small>'+
        (draft?'Продолжить':playable?'Открыть':'Закрыто')+'</small></span>',
        'class="seed-card plush-album-card is-unknown'+(playable?'':' seed-locked')+'"'+
        (id===level?' aria-current="step"':'')+' aria-label="'+number+
        (draft?' · продолжить · возвращено '+draft.found+' из '+caseSize(id):playable?' · открыть':' · закрыто')+'"',!playable);
    }
    function caseAlbum(){
      if(story!==null)return '<section class="plush-album-story">'+
        command('plush-story-back',story,'К уровням','class="plush-album-back"')+
        postcard(toys[story],toys[story].name,' id="plush-story-title" tabindex="-1"')+
        command('plush-level',story,state.drafts[story]?'Продолжить уровень':'Повторить уровень','class="plush-album-replay"')+'</section>';
      return '<section class="plush-album"><ul class="seed-grid plush-album-grid" aria-label="Уровни и открытки">'+toys.map((toy,id)=>
        '<li>'+caseCard(toy,id)+'</li>').join('')+'</ul></section>';
    }
    function rules(){
      return '<ol class="paper-rules">'+[
        ['<span class="plush-rule-symbol">☷</span>','Прочитай заявку','В ней перечислены приметы пропавшего кролика.'],
        [toyArt(toys[0],false)+'<b>↻</b>'+toyArt(toys[0],true),'Осмотри кролика','Сверь цвет и узоры. Если кролики похожи, запомни одного, выбери другого и нажми «Сравнить». Часть примет видна со спины.'],
        ['<span class="paper-rule-stars">★★★</span>','Верни игрушку','Без ошибок получишь три звезды, за одну ошибку две.'],
        ['<span class="plush-rule-symbol">+2%</span>','Получай больше игрушек для ателье','После 4 пройденных уровней линии Юци производят на 2% больше игрушек для наборов. После 8 уровней бонус растёт до +4%. Максимум +16%.']
      ].map(([art,heading,description])=>'<li><div class="paper-rule-picture" aria-hidden="true">'+art+
        '</div><div><strong>'+heading+'</strong><p>'+description+'</p></div></li>').join('')+'</ol>';
    }
    function markup(){
      const header=playHeader('yuqi-lost-and-found-v2','Плюшевое бюро Юци','Сверь приметы потерянных кроликов и верни их хозяевам.');
      if(!api.owned())return '<section class="workshop-puzzle plush-game">'+header+locked('plush','Купи первый «Плюшевый цех Юци», чтобы открыть бюро.')+'</section>';
      return '<section class="workshop-puzzle plush-game arcade-game">'+header+'<div class="garden-bonuses arcade-bonuses"><span>Пройдено <b>'+completed(state.best)+' / '+toyCount+
        '</b></span><span>К выпуску игрушек для ателье <b>+'+boost(state.best)+'%</b></span></div>'+
        '<div class="arcade-layout plush-layout'+(tab?' is-browsing':'')+'">'+play()+'<aside class="arcade-sidebar" aria-label="Меню бюро">'+
        playTabs('plush',tab,tabs)+
        '<div class="arcade-side-panel'+(!tab&&!result?' is-plush-desk':'')+'"'+(tab===1&&story===null?' id="plush-album-scroll"':'')+
        '>'+[desk,caseAlbum,rules][tab]()+'</div>'+rewardNotice()+'</aside></div></section>';
    }
    function act(action,id){
      if(action==='line'){api.openLine();return;}
      if(!api.owned())return;
      if(action==='claim'){
        const {granted}=api.reward(0);
        api.changed(granted?'Игрушек на складе: +'+granted:'На складе пока нет места.');
        return;
      }
      if(action==='tab'&&safeId(id,tabs.length)){
        tab=id;
        story=null;
      }else if(action==='story'&&tab===1&&safeId(id,toyCount)&&state.best[id])story=id;
      else if(action==='story-back'&&tab===1)story=null;
      else if(action==='win-story'&&result&&safeId(id,room.cases.length))result.storyIndex=id;
      else if(action==='win-album'&&result){
        story=null;
        tab=1;
      }
      else if(action==='level'&&levelOpen(state.best,id)){
        if(level!==id||result)start(id);
        tab=0;api.changed();return;
      }else if(action==='restart'&&level===id){
        delete state.drafts[level];
        start(level);tab=0;api.changed();return;
      }
      else if(!result&&action==='zoom'&&selected>=0)zoom=!zoom;
      else if(!result&&action==='mark'&&twinCase()&&selected>=0)marked=marked===selected?-1:selected;
      else if(!result&&action==='pick'&&safeId(id,room.shelf.length)){
        const item=room.shelf[id];
        if(item.caseOrder>=0&&item.caseOrder<found)return;
        selected=id;back=false;note='';tab=0;
      }else if(tab===0&&!result&&action==='turn'&&selected>=0)back=!back;
      else if(tab===0&&!result&&action==='submit'&&selected>=0){
        if(room.shelf[selected].caseOrder!==found){
          misses++;
          saveCase();
          note='Приметы расходятся. Осмотри шарф, нашивку и пуговицы.';
        }else {
          found++;
          selected=-1;back=false;zoom=false;marked=-1;note='Игрушка дома. Юци уже открывает следующую заявку!';
          if(found===room.cases.length){
            const score=misses===0?3:misses===1?2:1;
            const first=!state.best[level];
            state.best[level]=Math.max(score,state.best[level]);
            const reward=first?api.reward(12+4*level):null;
            const message=first?(reward.granted?'На склад добавлено игрушек: '+reward.granted+'.':'Награда ждёт свободного места на складе.'):'Лучший результат: '+state.best[level]+' из 3 звёзд.';
            result={score,storyIndex:0,text:[message,first?api.rewardContext?.():''].filter(Boolean).join(' ')};
            delete state.drafts[level];
            state.last=null;
          }else saveCase();
        }
        api.changed();return;
      }else return;
      api.refresh();
    }
    return {markup,act};
  }

  const paperPatterns=[
    ['Ёлки в снегу','fir'],['Снеговики в шарфах','snowmen'],['Цветочные печати Миён','miyeon'],['Северные снежинки','frost'],
    ['Фонарики в сумерках','lanterns'],['Лунные банты Минни','minnie'],['Полуночные ноты Соён','soyeon'],['Хвойная почта Шухуа','shuhua'],
    ['Лунное золото','gold'],['Красные кролики Юци','yuqi'],['Огни Неверлендов','lights'],['Полуночный экспресс','express']
  ];
  const paperCount=36, paperDailyReward=45;
  const maxPieceSize=5;
  function normalized(cells){
    const minX=Math.min(...cells.map(([x])=>x)), minY=Math.min(...cells.map(([,y])=>y));
    return cells.map(([x,y])=>[x-minX,y-minY]);
  }
  function rotate(cells,turn){
    for(let i=0;i<turn;i++)cells=normalized(cells.map(([x,y])=>[-y,x]));
    return cells;
  }
  function paperBoard(level,seed=level+1){
    const choose=seedFrom(Math.imul(seed,275604541));
    const size=level<6?4:level<18?5:level<30?6:7;
    const blocked=level<6?[]:level<18?[choose(2)?0:size*size-1]:
      [choose(2)?0:size-1,choose(2)?size*(size-1):size*size-1];
    const available=Array.from({length:size*size},(_,id)=>id).filter(id=>!blocked.includes(id));
    const makeSet=(start,cells)=>{
      const points=cells.map(id=>[id%size,Math.floor(id/size)]);
      const x=Math.min(...points.map(([x])=>x)), y=Math.min(...points.map(([,y])=>y));
      const spin=start===0&&level===0?0:choose(4);
      return {shape:rotate(normalized(points),spin),solution:{x,y,turn:(4-spin)%4},
        grain:level>=12&&start%3===0, window:level>=20&&start===1?cells[choose(cells.length)]:null};
    };
    const pieces=[];
    const free=new Set(available);
    while(free.size){
      const rest=[...free];
      const head=rest[choose(rest.length)];
      const cell=[head];
      free.delete(head);
      const quota=level<6?3:2+choose(maxPieceSize-1);
      while(cell.length<quota){
        const neighbors=[...new Set(cell.flatMap(id=>[
          id%size? id-1:-1,(id+1)%size? id+1:-1,id-size,id+size
        ]))].filter(id=>free.has(id));
        if(!neighbors.length)break;
        const next=neighbors[choose(neighbors.length)];
        free.delete(next);
        cell.push(next);
      }
      pieces.push(makeSet(pieces.length,cell));
    }
    return {size,blocked,pieces:shuffle(pieces,choose)};
  }

  function cellsFor(board,piece,{x,y,turn}){
    return rotate(board.pieces[piece].shape,turn).map(([dx,dy])=>[x+dx,y+dy]);
  }
  function checkPlacement(board,positions,id,position){
    const piece=board.pieces[id];
    const marks=cellsFor(board,id,position);
    if(marks.some(([x,y])=>x<0||y<0||x>=board.size||y>=board.size))return 'Деталь выходит за край листа.';
    const ids=marks.map(([x,y])=>y*board.size+x);
    if(ids.some(cell=>board.blocked.includes(cell)))return 'Здесь лист порван. Смести деталь.';
    if(piece.grain&&position.turn%2!==piece.solution.turn%2)return 'Полосы узора здесь должны идти '+(piece.solution.turn%2?'горизонтально.':'вертикально.');
    const window=board.pieces.find(item=>item.window!==null);
    if(piece.window!==null&&!ids.includes(piece.window))return 'Закрой серебряную метку деталью с окошком.';
    if(window&&piece!==window&&ids.includes(window.window))return 'Серебряная метка нужна детали с окошком.';
    if(positions.some((other,index)=>other&&index!==id&&cellsFor(board,index,other).some(([x,y])=>ids.includes(y*board.size+x)))){
      return 'Детали накладываются. Проверь свободные клетки.';
    }
    return '';
  }
  function cleanPlacements(raw,board){
    const positions=board.pieces.map(()=>null);
    for(const [id] of board.pieces.entries()){
      const p=raw?.[id];
      if(p&&safeId(p.x,board.size)&&safeId(p.y,board.size)&&safeId(p.turn,4)&&!checkPlacement(board,positions,id,p)){
        positions[id]={x:p.x,y:p.y,turn:p.turn};
      }
    }
    return positions;
  }
  // A change stores its piece index and previous position. One byte holds any position on a 7×7 sheet.
  const undoLimit=32;
  const positionRange=256;
  function restoreUndo(raw,board){
    if(!Array.isArray(raw))return [];
    return raw.slice(-undoLimit).filter(step=>Array.isArray(step)&&step.length>0&&step.length<=board.pieces.length&&
      step.every(code=>Number.isSafeInteger(code)&&code>=0&&Math.floor(code/positionRange)<board.pieces.length&&
        code%positionRange<=board.size**2*4)&&new Set(step.map(code=>Math.floor(code/positionRange))).size===step.length);
  }
  function paperDraft(source,best,dailyDay=0){
    if(!source||!dailyDay&&!levelOpen(best,source.level))return null;
    const board=dailyDay?paperBoard(23,dailyDay):paperBoard(source.level);
    return {level:dailyDay?23:source.level,positions:cleanPlacements(source.positions,board),undo:restoreUndo(source.undo,board),
      selected:safeId(source.selected,board.pieces.length)?source.selected:-1,turn:safeId(source.turn,4)?source.turn:null,
      mistakes:countBad(source.mistakes),hints:countBad(source.hints)};
  }
  function restoreMiyeon(source){
    const best=bestScores(source?.best,paperCount);
    const unlocked=1+Math.floor(completed(best)/3), drafts={};
    for(const raw of Object.values(source?.drafts||{})){
      const draft=paperDraft(raw,best);
      if(draft)drafts[draft.level]=draft;
    }
    const legacy=paperDraft(source?.draft,best);
    if(legacy&&!drafts[legacy.level])drafts[legacy.level]=legacy;
    const dailyDraftDay=countDay(source?.dailyDraft?.day);
    const dailyDraft=dailyDraftDay?paperDraft(source.dailyDraft,best,dailyDraftDay):null;
    return {best,introSeen:source?.introSeen===true||Boolean(completed(best)||Object.keys(drafts).length||dailyDraft),
      day:countDay(source?.day),dayBest:Math.min(3,countBad(source?.dayBest)),
      paper:safeId(source?.paper,Math.min(paperPatterns.length,unlocked))?source.paper:0,drafts,
      last:levelOpen(best,source?.last)?source.last:legacy?.level??null,
      dailyDraft:dailyDraft?{...dailyDraft,day:dailyDraftDay}:null};
  }
  function countDay(value){
    // Older saves could start the next daily puzzle two hours earlier.
    const latest=WorkshopCalendar.day(Date.now()+2*3600000);
    return Number.isSafeInteger(value)&&value>=0&&value<=latest?value:0;
  }

  function pieceTiles(piece,turn){
    const shape=rotate(piece.shape,turn);
    const style='--print-turn:'+turn*90+'deg;';
    return shape.map(([x,y])=>{
      const near=(dx,dy)=>shape.some(([sx,sy])=>sx===x+dx&&sy===y+dy);
      return {x,y,edge:(piece.grain?' has-grain':'')+(!near(0,-1)?' edge-n':'')+(!near(1,0)?' edge-e':'')+(!near(0,1)?' edge-s':'')+(!near(-1,0)?' edge-w':''),
        style};
    });
  }
  function fabricTile(tile,extra='',attrs=''){
    return '<i class="paper-fabric'+tile.edge+'" aria-hidden="true" style="'+tile.style+extra+'"'+attrs+'></i>';
  }
  function pieceIcon(piece,turn){
    const tiles=pieceTiles(piece,turn);
    const width=1+Math.max(...tiles.map(tile=>tile.x)), height=1+Math.max(...tiles.map(tile=>tile.y));
    return '<span class="paper-shape" aria-hidden="true" style="--shape-w:'+width+';--shape-h:'+height+'">'+tiles.map((tile,index)=>
      fabricTile(tile,'--shape-x:'+(tile.x+1)+';--shape-y:'+(tile.y+1),' data-grab-tile="'+index+'"')).join('')+'</span>';
  }
  function attachMiyeon(state,api){
    let level=state.last??nextLevel(state.best), tab=0, daily=false, day=0, selected=0, turn=0, hint=-1,moving=false;
    let board=paperBoard(level),positions=board.pieces.map(()=>null);
    let mistakes=0,hints=0,result=null,note='';
    let undo=[], shownDay=WorkshopCalendar.day();
    const tabs=['Детали','Уровни','Бумага','Правила'];
    const openPapers=()=>Math.min(paperPatterns.length,1+Math.floor(completed(state.best)/3));
    const availablePiece=()=>positions.findIndex(spot=>!spot);
    const prefix='paper';
    const choosePiece=id=>{
      selected=id;
      turn=positions[id]?.turn??0;
      hint=-1;
      moving=false;
    };
    function restoreDraft(draft){
      if(draft){
        positions=draft.positions;
        undo=draft.undo||[];
        mistakes=draft.mistakes;
        hints=draft.hints;
      }
      choosePiece(draft?.selected>=0?draft.selected:availablePiece());
      if(draft?.turn!=null)turn=draft.turn;
    }
    restoreDraft(state.drafts[level]);
    function reset(nextLevelId=level,dailyDay=0){
      level=nextLevelId;daily=Boolean(dailyDay);day=dailyDay;
      board=daily?paperBoard(23,day):paperBoard(level);
      positions=board.pieces.map(()=>null);
      selected=turn=mistakes=hints=0;
      hint=-1;moving=false;undo=[];result=null;note='';
    }
    function saveDraft(){
      const draft={level,positions,undo:[...undo],mistakes,hints,selected,turn};
      if(daily){
        if(!(state.dailyDraft?.day>day))state.dailyDraft={...draft,day};
      }else{
        state.last=level;
        state.drafts[level]=draft;
      }
    }
    function setPositions(next){
      const changes=positions.flatMap((old,id)=>{
        if(old===next[id])return [];
        const position=old?1+(old.y*board.size+old.x)*4+old.turn:0;
        return [id*positionRange+position];
      });
      if(changes.length){
        undo.push(changes);
        if(undo.length>undoLimit)undo.shift();
        positions=next;
      }
    }
    function undoMove(){
      const previous=positions.slice();
      for(const code of undo.pop()){
        const id=Math.floor(code/positionRange), value=code%positionRange-1;
        const tile=Math.floor(value/4);
        previous[id]=value<0?null:{x:tile%board.size,y:Math.floor(tile/board.size),turn:value%4};
      }
      positions=cleanPlacements(previous,board);
      choosePiece(availablePiece());
      note='';
    }
    function clear(){
      setPositions(board.pieces.map(()=>null));
      choosePiece(0);
      note='';
    }
    function removeSelected(){
      setPositions(positions.map((position,index)=>index===selected?null:position));
      moving=false;hint=-1;note='';
    }
    function placedPieceAt(id){
      const x=id%board.size, y=Math.floor(id/board.size);
      return positions.findIndex((position,index)=>position&&cellsFor(board,index,position).some(([px,py])=>px===x&&py===y));
    }
    function rotateSelected(direction=1){
      const old=positions[selected];
      hint=-1;
      note='';
      if(!old){turn=(turn+direction+4)%4;return;}
      const rotated={...old,turn:(old.turn+direction+4)%4};
      note=checkPlacement(board,positions,selected,rotated);
      if(note){
        note='Повернуть здесь не получится. '+note;
        return;
      }
      setPositions(positions.map((position,index)=>index===selected?rotated:position));
      turn=rotated.turn;
    }
    function clickPlacement(id){
      const origin={x:id%board.size,y:Math.floor(id/board.size),turn};
      if(!checkPlacement(board,positions,selected,origin))return origin;
      // If the outline's top-left corner is empty, a player may click the fabric itself.
      const tiles=rotate(board.pieces[selected].shape,turn);
      const ordered=tiles.slice().sort(([x,y],[xx,yy])=>y-yy||x-xx);
      for(const [x,y] of ordered){
        const candidate={x:origin.x-x,y:origin.y-y,turn};
        if(!checkPlacement(board,positions,selected,candidate))return candidate;
      }
      return origin;
    }
    function place(id){
      if(!safeId(id,board.size**2)||selected<0)return false;
      const position=clickPlacement(id);
      return commitPlacement(position);
    }
    function commitPlacement(position){
      note=checkPlacement(board,positions,selected,position);
      if(note){mistakes++;return true;}
      setPositions(positions.map((old,index)=>index===selected?position:old));
      if(positions.every(Boolean)){
        const score=hints?1:mistakes>1?2:3;
        const first=daily?state.day<day:!state.best[level];
        if(daily){
          if(state.day<=day){
            state.dayBest=first?score:Math.max(score,state.dayBest);
            state.day=day;
          }
          if(!(state.dailyDraft?.day>day))state.dailyDraft=null;
        }else{
          state.best[level]=Math.max(score,state.best[level]);
          delete state.drafts[level];
          state.last=null;
        }
        const boxes=first?api.reward(daily?paperDailyReward:18+level*4):null;
        result={score,text:first?(boxes.granted?'На склад добавлено коробок: '+boxes.granted+'. ':'Награда ждёт свободного места на складе. ')+
          (daily?'Раскрой дня завершён.':'Раскрой завершён.'+(completed(state.best)===5?' '+(api.rewardContext?.()??''):'')):daily?'Лучший результат сегодня: '+(state.day===day?state.dayBest:score)+' из 3 звёзд.':'Лучший результат: '+state.best[level]+' из 3 звёзд.'};
      }else choosePiece(availablePiece());
      return true;
    }
    function boardMarkup(){
      const used=new Map();
      positions.forEach((spot,id)=>{
        if(!spot)return;
        const tiles=pieceTiles(board.pieces[id],spot.turn);
        const first=Math.min(...tiles.map(tile=>tile.y*board.size+tile.x));
        for(const tile of tiles){
          used.set((spot.y+tile.y)*board.size+spot.x+tile.x,{id,tile,anchor:tile.y*board.size+tile.x===first});
        }
      });
      const window=board.pieces.find(piece=>piece.window!==null)?.window;
      const hints=hint<0?[]:cellsFor(board,hint,board.pieces[hint].solution).map(([x,y])=>y*board.size+x);
      return '<div class="paper-grid" style="--paper-size:'+board.size+'" role="group" aria-label="Лист с клетками">'+
        Array.from({length:board.size**2},(_,id)=>{
          const filled=used.get(id), blocked=board.blocked.includes(id);
          const piece=filled?.id, picked=filled&&piece===selected;
          const type=blocked?' · порванный край':filled?' · деталь '+(piece+1):id===window?' · серебряная метка':'';
          const label=filled?fabricTile(filled.tile)+(filled.anchor?'<span class="paper-piece-number">'+(piece+1)+'</span>':'')+
            (id===window?'<i class="paper-window-mark" aria-hidden="true">◈</i>':''):id===window?'◈':'';
          return command('paper-cell',id,label,'class="paper-cell'+(blocked?' is-torn':'')+
            (filled?' is-used piece-'+(piece%8):'')+(picked?' is-picked':'')+
            (id===window?' is-window':'')+(hints.includes(id)?' is-hinted':'')+'" '+
            titleAttr('Ряд '+(1+Math.floor(id/board.size))+', столбец '+(1+id%board.size)+type)+
            (filled?' data-piece="'+piece+'" aria-pressed="'+Boolean(picked)+'"':''));
        }).join('')+'</div>';
    }
    function field(){
      const sheet=result?completion(daily?'Раскрой дня готов':'Раскрой готов',result.text,result.score,
        (daily?'':(api.tutorialButton?.()??'')+nextButton(prefix,level,state.best,'Следующий уровень'))+
        (daily?command('paper-daily-restart',0,'Повторить'):command('paper-restart',level,'Повторить'))):
        boardMarkup();
      return '<section class="puzzle-panel paper-field" aria-label="Игровое поле"><div class="puzzle-panel-head"><h3 id="paper-board-title" tabindex="-1">'+
        (daily?'Раскрой дня · '+WorkshopCalendar.dateLabel(day):'Уровень '+(level+1))+'</h3><div class="paper-board-controls">'+
        command('paper-undo',0,'<span aria-hidden="true">↶</span>',titleAttr('Отменить ход'),Boolean(result)||!undo.length)+
        command('paper-clear',0,'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg>',
          titleAttr('Убрать все детали'),Boolean(result)||!positions.some(Boolean))+
        command('paper-rotate',1,'<span aria-hidden="true">⟲</span>',titleAttr('Против часовой стрелки'),selected<0||Boolean(result))+
        command('paper-rotate',0,'<span aria-hidden="true">⟳</span>',titleAttr('По часовой стрелке'),selected<0||Boolean(result))+'</div></div>'+
        '<div class="paper-board-stage"><div class="paper-frame pattern-'+paperPatterns[state.paper][1]+'">'+sheet+'</div></div>'+
        '<p class="puzzle-feedback" role="status">'+(result?'':note)+'</p></section>';
    }
    function details(){
      const piece=board.pieces[selected];
      const finished=Boolean(result);
      return '<div class="puzzle-actions paper-tools">'+command('paper-hint',0,'Подсказка','',finished||selected<0)+'</div>'+
        '<div class="paper-pieces" tabindex="0" role="group" aria-label="Все детали" data-workshop-scroll="paper-pieces-'+
        (daily?'day-'+day:level)+'">'+board.pieces.map((item,id)=>{
          const placed=Boolean(positions[id]);
          return command('paper-piece',id,'<strong>'+(id+1)+'</strong><span class="paper-piece-preview">'+
            pieceIcon(item,id===selected?turn:positions[id]?.turn??0)+'</span>'+
            '<small>'+(placed?'✓':item.window!==null?'<span aria-hidden="true">◈</span>':item.grain?'<span aria-hidden="true">'+(item.solution.turn%2?'↔':'↕')+'</span>':'')+'</small>',
            'class="paper-piece piece-'+(id%8)+(placed?' is-placed':'')+'" '+titleAttr('Деталь '+(id+1)+
              (placed?' · на листе':'')+(item.window!==null?' · с окошком':item.grain?' · узор '+(item.solution.turn%2?'по горизонтали':'по вертикали'):''))+
            ' aria-pressed="'+(!finished&&id===selected)+'"',finished);
        }).join('')+'</div>'+
        (finished?'<p class="paper-instruction">Выбери следующий уровень или повтори этот.</p>':piece?
          '<p class="paper-instruction">'+(moving&&positions[selected]?'Выбери новое место на листе.':
            '<strong>Деталь № '+(selected+1)+'.</strong> '+(piece.grain?'Полосы идут '+(piece.solution.turn%2?'горизонтально.':'вертикально.'):
              piece.window!==null?'Совмести окошко с меткой.':'Перетащи на лист. ПКМ поворачивает.'))+'</p>':'')+
        (!finished&&positions.some(Boolean)?'<p class="paper-return-hint">Перетащи деталь с листа сюда, чтобы снять её.</p>':'')+
        (!finished&&positions[selected]?'<div class="puzzle-actions paper-management">'+
          command('paper-move',0,moving?'Отмена переноса':'Переставить','aria-pressed="'+moving+'"')+
          command('paper-remove',0,'Снять с листа')+'</div>':'');
    }
    function levels(){
      return '<div class="paper-levels" role="group" aria-label="Уровни раскроя">'+state.best.map((score,id)=>{
          const open=levelOpen(state.best,id);
          const partial=state.drafts[id]?.positions.some(Boolean);
          const label='Уровень '+(id+1)+(partial?' · продолжить':score?' · '+score+' из 3 звёзд':!open?' · закрыт':'');
          return command('paper-level',id,'<b>'+String(id+1).padStart(2,'0')+'</b><small aria-hidden="true">'+
            (partial?'↻':score?stars(score):open?'✧':'▣')+'</small>',
            'class="paper-level'+(score?' is-done':'')+'" '+titleAttr(label)+' aria-pressed="'+(!daily&&id===level)+'"',!open);
        }).join('')+'</div>';
    }
    function collection(){
      const open=openPapers();
      return '<div class="puzzle-panel-head paper-album-head"><h3>Узоры бумаги</h3><span>'+open+' / '+paperPatterns.length+
        '</span></div><div class="seed-grid paper-patterns">'+paperPatterns.map(([name,style],id)=>{
          return id<open?command('paper-pattern',id,'<span class="paper-swatch pattern-'+style+'" aria-hidden="true"></span><strong>'+name+'</strong>'+
            (state.paper===id?'<small class="paper-picked">Выбрано</small>':''),'class="seed-card paper-pattern" aria-pressed="'+(id===state.paper)+'"'):
            '<div class="seed-card seed-locked paper-pattern"><span class="garden-mystery" aria-hidden="true">?</span>'+
            '<strong>После '+(id*3)+' уровней</strong></div>';
        }).join('')+'</div>';
    }
    function dailyPanel(today){
      const played=state.day===today;
      return '<section class="paper-daily-panel"><div><h3>Раскрой дня</h3> <span>'+WorkshopCalendar.dateLabel(today)+'</span>'+
        '<p>'+(played?'<span class="paper-daily-stars" aria-label="'+state.dayBest+' из 3 звёзд">'+
          stars(state.dayBest)+'</span> · Готово':'+'+paperDailyReward+' коробок за первое решение')+'</p><p>'+WorkshopCalendar.resetLabel+'</p></div>'+
        command('paper-daily',0,state.dailyDraft?.day===today?'Продолжить':played?'Сыграть ещё раз':'Начать','class="puzzle-primary"')+'</section>';
    }
    function rules(){
      const sample={shape:[[0,0],[0,1],[1,1]],grain:false};
      return '<ol class="paper-rules">'+[
        ['piece-2',pieceIcon(sample,0)+'<b>→</b><i class="paper-rule-grid"></i>','Перетащи','Уложи деталь в свободные клетки.'],
        ['piece-1',pieceIcon(sample,0)+'<b>↻</b>'+pieceIcon(sample,1),'Поверни','Стрелки над листом поворачивают деталь влево и вправо. ПКМ поворачивает вправо.'],
        ['piece-2','<i class="paper-rule-grid"></i><b>→</b>'+pieceIcon(sample,0),'Верни деталь','Перетащи её с листа в панель «Детали».'],
        ['piece-0','<i class="paper-rule-grid rule-target">'+pieceIcon(sample,0)+'</i>','Закрой лист','Заполни целые клетки. «Подсказка» покажет место.'],
        ['piece-3','<span class="paper-rule-stars">★★★</span>','Забери награду','Каждые 4 уровня дают +2% к выпуску коробок, до +16%.']
      ].map(([style,art,heading,description])=>'<li><div class="paper-rule-picture '+style+'" aria-hidden="true">'+art+
        '</div><div><strong>'+heading+'</strong><p>'+description+'</p></div></li>').join('')+
        '</ol><p class="paper-rule-note">Три звезды дают за прохождение без подсказок и с одной ошибкой максимум.</p>';
    }
    function syncDaily(today){
      if(today===shownDay)return false;
      shownDay=today;
      if(daily&&day!==today){
        reset(level,today);
        restoreDraft(state.dailyDraft?.day===today?state.dailyDraft:null);
      }
      return true;
    }
    function live(now){
      if(syncDaily(WorkshopCalendar.day(now)))api.refresh();
    }
    function markup(now=Date.now()){
      const today=WorkshopCalendar.day(now);
      syncDaily(today);
      const header=playHeader('miyeon-paper-atelier-v2','Раскрой Миён','Уложи детали на лист и открой новые узоры для подарков.');
      if(!api.owned())return '<section class="workshop-puzzle paper-game">'+header+locked(prefix,'Купи первый «Упаковочный стол Миён», чтобы открыть раскрой.')+'</section>';
      return '<section class="workshop-puzzle paper-game">'+header+'<div class="garden-bonuses paper-bonuses"><span>Раскрои <b>'+completed(state.best)+' / '+paperCount+
        '</b></span><span>Выпуск коробок <b>+'+boost(state.best)+'%</b></span><span>Экономная сборка <b>'+
        (completed(state.best)>=5?'−1 коробка':'после 5 раскроев')+'</b></span></div><div class="puzzle-layout paper-layout'+(tab?' is-browsing':'')+'">'+field()+
        '<aside class="paper-sidebar" aria-label="Меню раскроя">'+playTabs(prefix,tab,tabs)+(tab===1?dailyPanel(today):'')+
        '<div class="puzzle-panel paper-tray'+(tab===0?' paper-tray-details':' paper-tray-reference')+'"'+(tab===0&&!result?' data-paper-return':'')+
        (tab===1?' data-workshop-scroll="paper-levels"':tab===2?' data-workshop-scroll="paper-patterns"':'')+
        ' role="region" aria-label="'+tabs[tab]+'">'+[details,levels,collection,rules][tab]()+'</div>'+
        (api.pending()?'<p class="puzzle-reward"><span title="Коробки к получению">Коробки · '+api.pending()+
          '</span>'+command('paper-claim',0,'Забрать','aria-label="Забрать коробки"')+'</p>':'')+'</aside></div></section>';
    }
    function act(action,id){
      if(action==='line'){api.openLine();return;}
      if(!api.owned())return;
      if(daily&&syncDaily(WorkshopCalendar.day())){
        api.refresh();
        return;
      }
      if(action==='claim'){
        const {granted}=api.reward(0);
        api.changed(granted?'Коробок на складе: +'+granted:'На складе пока нет места.');
        return;
      }
      if(action==='tab'&&safeId(id,tabs.length)){tab=id;api.refresh();return;}
      if(action==='level'&&levelOpen(state.best,id)){
        if(daily||level!==id||result){
          reset(id);
          restoreDraft(state.drafts[id]);
        }
        tab=0;saveDraft();api.changed();return;
      }
      if(action==='daily'){
        const today=WorkshopCalendar.day();
        if(!daily||day!==today||result){
          reset(level,today);
          restoreDraft(state.dailyDraft?.day===today?state.dailyDraft:null);
        }
        tab=0;api.refresh();return;
      }
      if(action==='daily-restart'&&daily){reset(level,WorkshopCalendar.day());saveDraft();api.changed();return;}
      if(action==='pattern'&&safeId(id,openPapers())){state.paper=id;api.changed();return;}
      if(action==='restart'&&!daily&&level===id){reset(level);saveDraft();api.changed();return;}
      if(result)return;
      if(action==='piece'&&safeId(id,board.pieces.length)){
        choosePiece(id);
        moving=!positions[id];
      }
      else if(action==='rotate'&&selected>=0)rotateSelected(id===1?-1:1);
      else if(action==='move'&&positions[selected]){moving=!moving;hint=-1;note='';}
      else if(action==='cell'){
        if(!safeId(id,board.size**2))return;
        const placed=placedPieceAt(id);
        if(placed>=0&&!moving){choosePiece(placed);note='';api.refresh();return;}
        if(!place(id))return;
        if(!result)saveDraft();
        api.changed();return;
      }else if(action==='remove'&&positions[selected])removeSelected();
      else if(action==='undo'&&undo.length)undoMove();
      else if(action==='clear'&&positions.some(Boolean))clear();
      else if(action==='hint'&&selected>=0){
        hints++;
        hint=selected;
        turn=board.pieces[hint].solution.turn;
        moving=true;
        note='Подсвечено место для детали № '+(hint+1)+' в одном из решений. Если там уже лежит другая деталь, её можно переставить.';
      }else return;
      saveDraft();
      api.changed();
    }
    function bindPointer(root){
      let grab=null, suppressClick=false;
      const coordinates=id=>[id%board.size,Math.floor(id/board.size)];
      const onPaper=target=>target.closest('.paper-layout');
      function dragTarget(target){
        const button=target.closest('.paper-piece,.paper-cell.is-used');
        if(!button||!onPaper(button))return null;
        if(button.matches('.paper-piece')){
          const id=Number(button.dataset.key);
          const shownTurn=id===selected?turn:positions[id]?.turn??0;
          return {id,turn:shownTurn,tile:Number(target.closest('[data-grab-tile]')?.dataset.grabTile??0)};
        }
        const id=Number(button.dataset.piece), position=positions[id];
        const [x,y]=coordinates(Number(button.dataset.key));
        const index=rotate(board.pieces[id].shape,position.turn)
          .findIndex(([dx,dy])=>x===position.x+dx&&y===position.y+dy);
        return {id,turn:position.turn,tile:index};
      }
      function drawGhost(){
        const grid=root.querySelector('.paper-grid');
        if(!grid||!grab.ghost.isConnected)return;
        const underPointer=document.elementFromPoint(grab.x,grab.y);
        const cell=underPointer?.closest('.paper-grid .paper-cell');
        grab.returning=Boolean(positions[grab.id]&&underPointer?.closest('[data-paper-return]'));
        grab.tray?.classList.toggle('is-return-target',grab.returning);
        const [dx,dy]=rotate(board.pieces[grab.id].shape,grab.turn)[grab.tile];
        const [x,y]=cell?coordinates(Number(cell.dataset.key)):[0,0];
        grab.target=cell?{x:x-dx,y:y-dy,turn:grab.turn}:null;
        const measure=(cell||grid.firstElementChild).getBoundingClientRect();
        const box=grab.ghost;
        box.style.setProperty('--fabric-cell',measure.width+'px');
        box.style.left=(cell?measure.left-dx*measure.width:grab.x-(dx+.5)*measure.width)+'px';
        box.style.top=(cell?measure.top-dy*measure.height:grab.y-(dy+.5)*measure.height)+'px';
        const problem=grab.target?checkPlacement(board,positions,grab.id,grab.target):'';
        box.classList.toggle('is-invalid',Boolean(problem));
        const feedback=root.querySelector('.paper-field .puzzle-feedback');
        const message=problem||(grab.returning?'Отпусти, чтобы вернуть деталь':grab.target?'Можно положить сюда':note);
        if(feedback&&feedback.textContent!==message)feedback.textContent=message;
      }
      function endDrag(){
        if(!grab)return;
        grab.ghost?.remove();
        const feedback=root.querySelector('.paper-field .puzzle-feedback');
        if(feedback&&feedback.textContent!==note)feedback.textContent=note;
        grab.tray?.classList.remove('is-return-target');
        grab.board?.classList.remove('is-dragging');
        if(grab.ghost)for(const cell of root.querySelectorAll('.is-carried'))cell.classList.remove('is-carried');
        if(root.hasPointerCapture(grab.pointerId))root.releasePointerCapture(grab.pointerId);
        grab=null;
      }
      root.addEventListener('pointerdown',event=>{
        if(event.button!==0||!event.isPrimary)return;
        suppressClick=false;
        if(event.pointerType==='touch'&&event.target.closest('.paper-piece')&&!event.target.closest('[data-grab-tile]'))return;
        const item=dragTarget(event.target);
        if(!item||!api.owned()||result)return;
        grab={...item,pointerId:event.pointerId,x:event.clientX,y:event.clientY};
      });
      root.addEventListener('pointermove',event=>{
        if(!grab||grab.pointerId!==event.pointerId)return;
        if(!grab.ghost){
          if(!event.buttons){endDrag();return;}
          if(Math.hypot(grab.x-event.clientX,grab.y-event.clientY)<5)return;
          const layout=root.querySelector('.paper-layout');
          if(!layout){endDrag();return;}
          const ghost=document.createElement('div');
          ghost.className='paper-drag-ghost piece-'+(grab.id%8);
          ghost.setAttribute('aria-hidden','true');
          ghost.innerHTML=pieceIcon(board.pieces[grab.id],grab.turn);
          layout.append(ghost);
          grab.board=layout;
          grab.tray=layout.querySelector('[data-paper-return]');
          grab.ghost=ghost;
          layout.classList.add('is-dragging');
          for(const cell of layout.querySelectorAll('.paper-cell[data-piece="'+grab.id+'"]'))cell.classList.add('is-carried');
          root.setPointerCapture(event.pointerId);
        }
        grab.x=event.clientX;
        grab.y=event.clientY;
        drawGhost();
      });
      root.addEventListener('scroll',()=>{if(grab?.ghost)drawGhost();},true);
      function drop(event){
        const dragged=Boolean(grab.ghost);
        if(dragged){
          grab.x=event.clientX;grab.y=event.clientY;
          drawGhost();
        }
        const {id,target,returning}=grab;
        endDrag();
        if(!dragged)return;
        suppressClick=true;
        if(!target&&!returning)return;
        choosePiece(id);
        if(daily&&syncDaily(WorkshopCalendar.day())){
          api.refresh();
          return;
        }
        if(returning)removeSelected();
        else{
          turn=target.turn;
          commitPlacement(target);
          if(note&&positions[id])turn=positions[id].turn;
        }
        if(!result)saveDraft();
        api.changed();
      }
      root.addEventListener('pointerup',event=>{
        if(grab?.pointerId===event.pointerId&&event.button===0)drop(event);
      });
      root.addEventListener('mouseup',event=>{
        // Mouseup also fires when the left button is released while the right remains held.
        if(grab&&event.button===0)drop(event);
      });
      root.addEventListener('pointercancel',endDrag);
      root.addEventListener('lostpointercapture',endDrag);
      root.closest('dialog')?.addEventListener('close',endDrag);
      window.addEventListener('blur',endDrag);
      root.addEventListener('click',event=>{
        if(!suppressClick||event.detail===0)return;
        suppressClick=false;
        event.stopImmediatePropagation();
      },true);
      root.addEventListener('contextmenu',event=>{
        if(result||!api.owned())return;
        if(grab?.ghost){
          event.preventDefault();
          grab.turn=(grab.turn+1)%4;
          grab.ghost.innerHTML=pieceIcon(board.pieces[grab.id],grab.turn);
          drawGhost();
          return;
        }
        const item=dragTarget(event.target);
        if(!item&&!event.target.closest('.paper-grid'))return;
        event.preventDefault();
        if(item&&item.id!==selected)choosePiece(item.id);
        if(selected>=0)act('rotate',0);
      });
    }
    if(api.root)bindPointer(api.root);
    return {markup,act,live};
  }

  const paperLine=0, plushLine=3;
  const partBoost=(games,part)=>1+boost((part===0?games.miyeon:part===3?games.yuqi:null)?.best??[])/100;
  return {paperLine,plushLine,paperDailyReward,restoreYuqi,restoreMiyeon,attachYuqi,attachMiyeon,partBoost};
})();
