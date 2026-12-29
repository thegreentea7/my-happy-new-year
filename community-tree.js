'use strict';

const CommunityTree = (() => {
  const {compact:format,exact,show:showNumber}=WorkshopNumbers;
  const clock=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'});
  const percentage=new Intl.NumberFormat('ru-RU',{style:'percent',maximumFractionDigits:4});
  const set=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  const defaultRibbon={id:'none',name:'Бант коробки'};
  const report={
    sign_in_required:'Войди в аккаунт, чтобы сделать взнос.',
    insufficient_tree_gifts:'Столько подарков для ёлки сейчас нет. Выбери меньшую сумму или дождись пополнения.',
    workshop_reward_unavailable:'Этот взнос уже использован или ещё не заработан. Обновляем список.',
    missing_kit:'На складе не хватает полуночных наборов.',
    design_locked:'Этот узор или бант ещё закрыт. Выбери оформление из своей коллекции.',
    invalid_contribution:'Проверь сумму и ник. Для ника подойдут буквы, цифры, пробел, точка, дефис, подчёркивание и ♥.',
    newer_save:'Прогресс изменился в другой вкладке. Открой сохранение из аккаунта, чтобы продолжить.',
    celebration_closed:'Приём подарков завершился.',
    unsynced:'Подарок не отправлен. Мастерской пока не удалось синхронизировать баланс.',
    receipt_unknown:'Подтверждение взноса потерялось. Открой сохранение из аккаунта, чтобы сверить баланс и вклад.'
  };
  function attach(api){
    const el=id=>document.getElementById('community-'+id);
    const dialog=document.getElementById('community-tree');
    const form=el('donation');
    const card=el('card-dialog');
    const scroll=dialog.querySelector('.community-shell');
    const input=el('amount');
    const kitInput=el('kit-count');
    if(matchMedia('(max-width:720px)').matches)el('customize').open=false;
    let fund='wallet', selectedReward='', rewardKey='';
    let nicknameDraft=api.nickname?.()??null;
    const fundTabs=[...form.querySelectorAll('[data-fund]')];
    const links={paper:api.openPaper,moon:api.openMoon,rail:api.openRail,recipe:api.openRecipe};
    const album=el('album-card');
    const pile=el('boxes');
    const nodes=new Map();
    const gifts=new Map();
    let lastGift=0, layoutKey='';
    let state=null, reading=null, busy=false, blocked=false, selectedId=null, newGift=null, elapsed=0;
    const unbindStatus=()=>{
      el('receipt').hidden=true;
      el('receipt').textContent='';
    };
    function note(text,error=false){
      el('receipt').hidden=false;
      el('receipt').dataset.error=String(error);
      set(el('receipt'),text);
    }
    function network(text,error=false){
      el('network').hidden=!text;
      el('network').toggleAttribute('data-error',error);
      set(el('network'),text);
    }
    function giftStyle(paper,ribbon){
      const design=state?.styles?.wrapping;
      const bows=state?.styles?.ribbon;
      return [design?.find(option=>option.id===paper)??design?.[0],bows?.find(option=>option.id===ribbon)];
    }
    function palettes(){
      if(!state)return;
      const progress=api.designProgress();
      for(const [kind,designs] of Object.entries(state.styles)){
        const unlocked=designs.filter(design=>kind==='wrapping'?progress.paper>=design.unlockAt:progress.bows[design.unlockAt-1]>0);
        const choices=kind==='ribbon'?[defaultRibbon,...unlocked]:unlocked;
        const panel=el(kind+'-swatches');
        if(!choices.some(choice=>choice.id===form.elements[kind].value))form.elements[kind].value=choices[0]?.id??'none';
        const signature=choices.map(choice=>choice.id).join(',');
        if(panel.dataset.choices===signature)continue;
        panel.dataset.choices=signature;
        panel.replaceChildren();
        if(kind==='ribbon')el('ribbon-empty').hidden=Boolean(unlocked.length);
        for(const choice of choices){
          const swatch=document.createElement('button');
          swatch.type='button';
          swatch.className='community-swatch';
          swatch.dataset.choice=kind;
          swatch.dataset.value=choice.id;
          if(choice.color)swatch.style.setProperty('--swatch',choice.color);
          swatch.setAttribute('aria-pressed','false');
          const picture=document.createElement(choice===defaultRibbon?'span':'img');
          if(choice===defaultRibbon){
            picture.className='community-swatch-symbol';
            picture.textContent='✦';
            picture.setAttribute('aria-hidden','true');
          }else{
            picture.src=kind==='wrapping'?CommunityGift.artFor(choice.id):choice.src;
            picture.alt='';
            picture.loading='lazy';
          }
          const name=document.createElement('span');
          name.textContent=choice.name;
          swatch.append(picture,name);
          panel.append(swatch);
        }
      }
    }
    function view(page){
      dialog.dataset.page=page;
      for(const button of dialog.querySelectorAll('[data-community-page]')){
        const selected=button.dataset.communityPage===page;
        button.setAttribute('aria-pressed',String(selected));
        el(button.dataset.communityPage+'-panel').hidden=!selected;
      }
      scroll.scrollTop=0;
    }
    function material(kind){
      for(const button of form.querySelectorAll('[data-material]')){
        const active=button.dataset.material===kind;
        button.setAttribute('aria-pressed',String(active));
        el(button.dataset.material+'-options').hidden=!active;
      }
    }
    function layoutGifts(){
      const width=pile.clientWidth, height=pile.clientHeight;
      if(!width||!height)return;
      const signature=[nodes.size,width,height].join('/');
      if(signature===layoutKey)return;
      const {size,points}=CommunityGift.scatter(nodes.size,width,height);
      for(const [index,item] of [...nodes.values()].entries()){
        const {x,y,tilt,scale}=points[index];
        item.style.setProperty('--gift-left',x+'px');
        item.style.setProperty('--gift-top',y+'px');
        item.style.setProperty('--gift-tilt',tilt+'deg');
        item.style.setProperty('--gift-scale',scale);
      }
      pile.style.setProperty('--gift-size',size+'px');
      layoutKey=signature;
    }
    function addGifts(batch){
      const fragment=document.createDocumentFragment();
      for(const box of batch){
        if(gifts.has(box.id))continue;
        gifts.set(box.id,box);
        lastGift=Math.max(lastGift,box.id);
        const item=document.createElement('button');
        item.type='button';
        item.className='community-box';
        item.dataset.gift=String(box.id);
        item.setAttribute('aria-label','Открыть бирку · '+box.name+' · '+exact(box.amount));
        const art=document.createElement('span');
        art.className='community-gift-art';
        art.setAttribute('aria-hidden','true');
        const [paper,ribbon]=giftStyle(box.wrapping,box.ribbon);
        CommunityGift.paint(art,paper,ribbon);
        item.append(art);
        nodes.set(box.id,item);
        fragment.append(item);
      }
      pile.append(fragment);
      layoutGifts();
      if(newGift!==null&&nodes.has(newGift)){
        nodes.get(newGift).classList.add('community-new-box');
        newGift=null;
      }
    }
    function sourceName(value){
      if(value?.startsWith('route-'))return 'Первый рейс «'+api.routeName(Number(value.slice(6)))+'»';
      if(value?.startsWith('week-'))return 'Взнос мастерской';
      return '';
    }
    function rating(){
      const podium=[], leaders=[];
      for(const entry of state.leaders){
        const item=document.createElement('li');
        item.dataset.place=String(entry.place);
        item.classList.toggle('community-mine',entry.mine);
        const place=document.createElement('span');
        place.className='community-place';
        place.textContent=entry.place<=3?entry.place+' место':entry.place;
        const name=document.createElement('span');
        name.className='community-rank-name';
        name.textContent=entry.name;
        if(entry.mine){
          const self=document.createElement('small');
          self.textContent='Ты';
          name.append(self);
        }
        const result=document.createElement('span');
        result.className='community-rank-amount';
        const total=document.createElement('b');
        showNumber(total,format(entry.amount)+' подарков',exact(entry.amount)+' подарков');
        result.append(total);
        if(BigInt(entry.workshop)>0n){
          const fromWorkshop=document.createElement('small');
          showNumber(fromWorkshop,'От мастерской · '+format(entry.workshop),exact(entry.workshop)+' подарков от мастерской');
          result.append(fromWorkshop);
        }
        item.append(place,name,result);
        (entry.place<=3?podium:leaders).push(item);
      }
      el('podium').replaceChildren(...podium);
      el('leaders').replaceChildren(...leaders);
      el('ranking').hidden=false;
      el('ranking-empty').hidden=Boolean(state.leaders.length);
      el('ranking-invite').hidden=Boolean(state.mine)||state.closed;
      el('personal').hidden=!state.mine;
      if(state.mine){
        set(el('personal-place'),'№ '+state.mine.place);
        showNumber(el('personal-total'),format(state.mine.amount)+' подарков',exact(state.mine.amount)+' подарков');
      }
    }
    function giftPreview(){
      const paper=form.elements.wrapping.value, ribbon=form.elements.ribbon.value;
      const [wrap,bow]=giftStyle(paper,ribbon);
      const preview=el('preview');
      const backdrop=api.giftBackdrop();
      if(backdrop){
        preview.dataset.albumBackdrop='';
        preview.style.setProperty('--community-backdrop','url("'+backdrop+'")');
      }else{
        delete preview.dataset.albumBackdrop;
        preview.style.removeProperty('--community-backdrop');
      }
      CommunityGift.paint(el('preview-box'),wrap,bow);
      set(el('preview-name'),[wrap?.name,bow?.name].filter(Boolean).join(' · '));
      for(const swatch of form.querySelectorAll('[data-choice]')){
        swatch.setAttribute('aria-pressed',String(form.elements[swatch.dataset.choice].value===swatch.dataset.value));
      }
    }
    function renderRewards(){
      const funds=state?.workshop??[];
      if(!funds.some(reward=>reward.source===selectedReward))selectedReward=funds[0]?.source??'';
      const signature=JSON.stringify(funds);
      const list=el('rewards');
      if(rewardKey!==signature){
        rewardKey=signature;
        const buttons=funds.map(reward=>{
          const button=document.createElement('button');
          button.type='button';
          button.dataset.reward=reward.source;
          const name=document.createElement('span');
          const amount=document.createElement('strong');
          name.textContent=sourceName(reward.source);
          showNumber(amount,'+'+format(reward.amount),exact(reward.amount)+' подарков');
          button.append(name,amount);
          return button;
        });
        if(!buttons.length){
          const empty=document.createElement('p');
          empty.className='community-hint';
          empty.textContent='Доступных наград пока нет.';
          buttons.push(empty);
        }
        list.replaceChildren(...buttons);
      }
      for(const button of list.querySelectorAll('[data-reward]')){
        button.setAttribute('aria-pressed',String(button.dataset.reward===selectedReward));
      }
    }
    function availableKits(){
      return state?.kitValue?Math.min(api.kits(),Math.floor(Number.MAX_SAFE_INTEGER/state.kitValue)):0;
    }
    function pledge(){
      if(fund==='rewards'){
        const reward=state?.workshop.find(option=>option.source===selectedReward);
        return reward?{source:reward.source,amount:reward.amount,kitCount:0}:null;
      }
      if(fund==='craft'){
        const count=kitInput.valueAsNumber;
        return Number.isSafeInteger(count)&&count>=1&&count<=availableKits()?
          {source:'kit',amount:count*state.kitValue,kitCount:count}:null;
      }
      const value=input.value.replace(/\s/g,'');
      const amount=Number(value);
      return /^\d+$/.test(value)&&Number.isSafeInteger(amount)&&amount>0&&amount<=(state?.wallet?.available??0)?
        {source:'',amount,kitCount:0}:null;
    }
    function wallet(){
      if(fund==='rewards')renderRewards();
      const plan=pledge();
      const balance=state?.wallet?.available??0;
      const kits=availableKits();
      if(state&&!state.closed){
        const perMinute=state.wallet.giftsPerMinute;
        showNumber(el('square-wallet'),'Доступно '+format(balance)+' · +'+format(perMinute)+' в минуту',
          'Доступно '+exact(balance)+' подарков. Пополнение на '+exact(perMinute)+' подарков в минуту.');
        set(el('square-rewards'),state.workshop.length?'Наград доступно '+format(state.workshop.length):'Наград пока нет');
        set(el('square-kits'),'На складе '+format(api.kits())+' шт.');
      }
      if(fund==='wallet'){
        if(state?.wallet){
          const {openingGifts,giftsPerMinute}=state.wallet;
          showNumber(el('wallet'),format(balance)+' подарков',exact(balance)+' подарков');
          showNumber(el('wallet-rules'),'При первом визите начисляется '+format(openingGifts)+' подарков. Дальше запас пополняется на '+format(giftsPerMinute)+' в минуту.',
            'При первом визите '+exact(openingGifts)+' подарков. Пополнение на '+exact(giftsPerMinute)+' подарков в минуту.');
        }
      }
      if(fund==='craft'){
        kitInput.max=String(Math.max(1,kits));
        kitInput.disabled=!kits;
        el('kit-max').disabled=!kits;
        set(el('kit-stock'),kits?'Можно отправить до '+format(kits)+' шт.':'Собери наборы из деталей в ателье.');
        set(el('recipe'),'На набор · '+api.recipe());
        if(state)showNumber(el('kit-value'),'1 набор = '+format(state.kitValue)+' подарков под ёлку',exact(state.kitValue)+' подарков за набор');
        const warning=plan?api.cargoWarning(plan.kitCount):'';
        set(el('cargo-warning'),warning);
        el('cargo-warning').hidden=!warning;
      }
      const summary=el('pledge-total');
      summary.hidden=!plan;
      if(plan)showNumber(summary,'Под ёлку отправится '+format(plan.amount)+' подарков',exact(plan.amount)+' подарков');
      const hint=fund==='wallet'?
        (plan?'В запасе ёлки останется '+format(balance-plan.amount)+' подарков.':
          input.value.trim()?'Укажи целую сумму от 1 до доступного запаса.':balance?'Введи сумму или выбери долю запаса.':'Запас пополнится автоматически.'):
        fund==='rewards'?(plan?sourceName(plan.source):'Получи первую открытку с нового маршрута.'):
          (plan?'Со склада уйдёт '+format(plan.kitCount)+' шт.':kits?'Укажи количество наборов со склада.':'На складе пока нет полуночных наборов.');
      set(el('pledge-hint'),hint);
      el('fields').disabled=busy||blocked||!state||state.closed||!api.online;
      el('submit').disabled=!plan;
    }
    function showFund(next){
      fund=next;
      for(const button of fundTabs){
        const selected=button.dataset.fund===fund;
        button.setAttribute('aria-pressed',String(selected));
        el(button.dataset.fund+'-fund').hidden=!selected;
      }
      kitInput.disabled=fund!=='craft';
      unbindStatus();
      wallet();
    }
    function draw(){
      const total=BigInt(state.total);
      const goal=BigInt(state.steps.at(-1).amount);
      const reached=total>=goal;
      const ratio=reached?1:Number(total)/Number(goal);
      const percent=total>0n&&ratio<0.000001?'<0,0001 %':percentage.format(ratio);
      set(el('deadline'),state.closed?'Приём подарков завершился':'До '+clock.format(state.closeAt)+' МСК');
      showNumber(el('total'),format(total),exact(total)+' подарков');
      showNumber(el('target'),format(goal),exact(goal)+' подарков');
      set(el('count'),'Взносов '+format(state.count)+' · участников '+format(state.participants));
      showNumber(el('next'),reached?'Общая цель достигнута':'До общей цели осталось '+format(goal-total)+' подарков',
        reached?'':exact(goal-total)+' подарков');
      const progress=ratio*100;
      const meter=el('meter-track');
      meter.style.setProperty('--progress',progress+'%');
      meter.toggleAttribute('data-started',total>0n);
      el('progress').value=progress;
      el('progress').setAttribute('aria-valuetext',percent);
      set(el('percent'),percent);
      dialog.classList.toggle('community-midnight',state.closed);
      palettes();
      el('closed').hidden=!state.closed;
      form.hidden=!api.online||state.closed;
      for(const source of ['wallet','rewards','kits'])el('square-'+source).hidden=state.closed;
      el('postcard').hidden=!state.cardAvailable;
      album.hidden=!state.cardAvailable;
      rating();
      giftPreview();
      wallet();
    }
    async function refresh(showFailure=dialog.open){
      if(reading)return reading;
      if(!api.online)return false;
      reading=(async()=>{
        try{
          let more;
          do{
            const response=await WorkshopHost.request('tree?after='+lastGift,{cache:'no-store',signal:AbortSignal.timeout(5000)});
            if(!response.ok)throw new Error('Could not load square');
            const updated=await response.json();
            const diff=JSON.stringify([updated.total,updated.count,updated.participants,updated.closed,updated.cardAvailable,updated.mine,updated.leaders])!==JSON.stringify(
              state&&[state.total,state.count,state.participants,state.closed,state.cardAvailable,state.mine,state.leaders]);
            const cursor=lastGift;
            state=updated;
            if(nicknameDraft===null&&typeof updated.nickname==='string')form.elements.nickname.value=updated.nickname;
            addGifts(updated.boxes);
            network('');
            if(diff)draw();
            else wallet();
            more=updated.hasMore&&lastGift>cursor;
          }while(more&&dialog.open);
          return true;
        }catch{
          if(showFailure)network('Площадь пока недоступна. Попробуем обновить её снова.',true);
          return false;
        }finally{
          reading=null;
        }
      })();
      return reading;
    }
    function open(){
      unbindStatus();
      elapsed=0;
      view('square');
      el('guest').hidden=api.online;
      el('rating-guest').hidden=api.online;
      form.hidden=!api.online||!state||state.closed;
      dialog.showModal();
      if(nicknameDraft!==null)form.elements.nickname.value=nicknameDraft;
      palettes();
      giftPreview();
      wallet();
      if(api.online){
        if(!state)network('Загружаем общую ёлку…');
        void refresh();
      }
      else {
        set(el('next'),'Войди в аккаунт, чтобы увидеть общую площадь');
        el('deadline').textContent='';
      }
    }
    function showCard(){
      if(!state?.cardAvailable)return;
      const caption=card.querySelector('figcaption');
      const place=state.mine?.place;
      set(caption,(place&&place<=3?'✦ Место '+place+' в рейтинге · ':'')+'С Новым годом, Неверленды! Спасибо, что под этой ёлкой есть и твой подарок.');
      card.showModal();
    }
    el('tree-open').addEventListener('click',open);
    el('postcard').addEventListener('click',showCard);
    album.addEventListener('click',showCard);
    dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();});
    dialog.querySelector('.community-nav').addEventListener('click',event=>{
      const tab=event.target.closest('[data-community-page]');
      if(tab)view(tab.dataset.communityPage);
    });
    el('square-panel').addEventListener('click',event=>{
      const source=event.target.closest('[data-community-source]');
      if(!source)return;
      view('gift');
      showFund(source.dataset.communitySource);
      el('gift-panel').focus({preventScroll:true});
    });
    new ResizeObserver(layoutGifts).observe(pile);
    el('tag-close').addEventListener('click',()=>{
      el('gift-tag').hidden=true;
      nodes.get(selectedId)?.focus({preventScroll:true});
      selectedId=null;
    });
    form.addEventListener('input',event=>{
      if(event.target===form.elements.nickname){
        nicknameDraft=event.target.value;
        api.saveNickname?.(nicknameDraft);
      }
      unbindStatus();
      wallet();
    });
    form.addEventListener('click',event=>{
      const tab=event.target.closest('[data-material]');
      if(tab){material(tab.dataset.material);return;}
      const fundTab=event.target.closest('[data-fund]');
      if(fundTab){showFund(fundTab.dataset.fund);return;}
      const link=event.target.closest('[data-tree-open]');
      if(link){
        dialog.close();
        links[link.dataset.treeOpen]?.();
        return;
      }
      const swatch=event.target.closest('[data-choice]');
      if(swatch){
        form.elements[swatch.dataset.choice].value=swatch.dataset.value;
        giftPreview();
        return;
      }
      const reward=event.target.closest('[data-reward]');
      if(reward){
        selectedReward=reward.dataset.reward;
        unbindStatus();
        wallet();
        return;
      }
      if(event.target.closest('#community-kit-max')){
        kitInput.value=String(availableKits());
        unbindStatus();
        wallet();
        return;
      }
      const preset=event.target.closest('[data-share]');
      if(!preset||fund!=='wallet')return;
      const share=BigInt(preset.dataset.share);
      const available=state?.wallet?.available??0;
      const use=BigInt(available)*share/100n;
      input.value=use?exact(use):available?'1':'';
      unbindStatus();
      wallet();
    });
    el('boxes').addEventListener('click',event=>{
      const gift=event.target.closest('[data-gift]');
      const box=gift&&gifts.get(Number(gift.dataset.gift));
      if(!box)return;
      selectedId=box.id;
      const tag=el('gift-tag');
      tag.hidden=false;
      const sourceLabel=box.source==='kit'?'Полуночный набор ×'+format(Math.round(Number(box.amount)/state.kitValue)):
        sourceName(box.source);
      showNumber(el('tag-text'),box.name+' · '+format(box.amount)+' подарков'+(box.verified?'':' · Ранний взнос вне рейтинга')+
        (sourceLabel?' · '+sourceLabel:'')+(box.note?' · «'+box.note+'»':''),exact(box.amount)+' подарков');
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(busy||blocked||!state||state.closed||!api.online)return;
      const data=new FormData(form);
      const plan=pledge();
      if(!plan)return;
      const nickname=String(data.get('nickname')).trim().normalize('NFC');
      if(nickname&&!/^[\p{L}\p{N} ._\-♥]{1,24}$/u.test(nickname)){note(report.invalid_contribution,true);return;}
      busy=true;
      el('close').disabled=true;
      wallet();
      note('Кладём подарок под ёлку…');
      try{
        const result=await api.donate({...plan,requestId:crypto.randomUUID(),amount:String(plan.amount),nickname,
          wrapping:data.get('wrapping'),ribbon:data.get('ribbon'),note:String(data.get('note'))});
        if(result.error){
          blocked=['newer_save','receipt_unknown','sign_in_required'].includes(result.error);
          note(report[result.error]||'Не удалось отправить подарок. Попробуй ещё раз.',true);
          if(['celebration_closed','insufficient_tree_gifts','workshop_reward_unavailable'].includes(result.error))void refresh();
        }else{
          if(plan.source==='kit')kitInput.value='1';
          else if(plan.source){
            state.workshop=state.workshop.filter(option=>option.source!==plan.source);
            selectedReward='';
          }else if(state.wallet){
            state.wallet.available=Math.max(0,state.wallet.available-plan.amount);
            input.value='';
          }
          newGift=result.id;
          note('Подарок под ёлкой · +'+format(result.amount)+' к твоему вкладу.');
          if(reading)await reading;
          void refresh();
        }
      }finally{
        busy=false;
        el('close').disabled=false;
        wallet();
      }
    });

    return {
      tick(delta){
        if(!dialog.open)return;
        wallet();
        elapsed+=delta;
        if(elapsed>=8000){
          elapsed=0;
          if(!busy)void refresh();
        }
      },
      refreshAlbum:()=>void refresh(false)
    };
  }
  return {attach};
})();
