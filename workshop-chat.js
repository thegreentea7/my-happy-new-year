'use strict';

const WorkshopChat=(()=>{
  const refreshInterval=5000;
  const timeFormat=new Intl.DateTimeFormat('ru',{hour:'2-digit',minute:'2-digit'});
  const dayFormat=new Intl.DateTimeFormat('ru',{day:'numeric',month:'long'});
  const dateFormat=new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const plurals=new Intl.PluralRules('ru');
  const newLabel={one:'новое сообщение',few:'новых сообщения',many:'новых сообщений',other:'новых сообщений'};
  const helpDestinations={
    start:'[data-workshop-guide="start"]',
    account:'#account-open',
    tree:'#community-tree-open'
  };
  const emojis=[
    ['🎄','Ёлка'],['🎁','Подарок'],['✨','Искры'],['❄️','Снежинка'],['☃️','Снеговик'],['🍊','Мандарин'],
    ['😊','Улыбка'],['😂','Смех до слёз'],['🥹','Растроганное лицо'],['🎉','Хлопушка'],['🥳','Праздник'],['🙌','Поднятые руки'],
    ['❤️','Красное сердце'],['💜','Фиолетовое сердце'],['🩵','Голубое сердце'],['🫶','Сердце руками'],['⭐','Звезда'],['☕','Горячий напиток'],
    ['🐰','Кролик'],['🐭','Мышка'],['🦁','Лев'],['🦒','Жираф'],['🐺','Волк'],['🦊','Лиса']
  ];
  const emojiLengthError='Эмодзи не помещается. Освободи место или выдели текст для замены.';
  const errors={
    invalid_chat_message:'Напиши сообщение до 400 символов. В нике можно использовать буквы, цифры, пробел, точку, дефис, подчёркивание и ♥.',
    chat_rate_limit:'Подожди несколько секунд перед следующим сообщением.',
    chat_moderation_forbidden:'Это действие доступно только модератору.',
    chat_player_not_found:'Этому игроку сейчас нельзя ограничить отправку сообщений.'
  };

  function attach({online,signIn}){
    const find=part=>document.getElementById('workshop-chat-'+part);
    const dock=document.getElementById('workshop-chat');
    const panel=find('panel');
    const toggle=find('toggle');
    const tabs=find('tabs');
    const tabButtons=[...tabs.querySelectorAll('button')];
    const conversation=find('conversation');
    const help=find('help');
    const history=find('history');
    const feed=find('feed');
    const note=find('note');
    const messages=find('messages');
    const connection=find('connection');
    const latest=find('latest');
    const newMessages=find('new');
    const form=find('compose');
    const nickname=form.elements.nickname;
    const nameDetails=find('name');
    const namePreview=find('nickname');
    const body=form.elements.body;
    const count=find('count');
    const emojiToggle=find('emoji-toggle');
    const emojiPicker=find('emojis');
    const sendButton=form.querySelector('button[type=submit]');
    const status=find('status');
    const rows=new Map();
    const unseen=new Set();
    let timer, loading, draftRequest;
    let view='chat';
    let ready=false, busy=false, mutedUntil=null, guest=!online, moderator=false;

    for(const [emoji,label] of emojis){
      const option=document.createElement('button');
      option.type='button';
      option.dataset.emoji=emoji;
      option.textContent=emoji;
      option.setAttribute('aria-label',label);
      option.title=label;
      emojiPicker.append(option);
    }

    function showEmojis(open){
      emojiPicker.hidden=!open;
      emojiToggle.setAttribute('aria-expanded',String(open));
      if(open)emojiPicker.querySelector('button').focus({preventScroll:true});
    }

    function syncCompose(){
      const muted=mutedUntil>Date.now();
      const name=nickname.value.trim();
      namePreview.textContent=name||'Указать';
      count.textContent=body.textLength+' / '+body.maxLength;
      sendButton.disabled=!ready||busy||muted||!name||!body.value.trim();
      if(muted)showStatus('Ты сможешь писать снова в '+timeFormat.format(mutedUntil)+'.');
    }

    function showStatus(text){
      if(status.textContent!==text)status.textContent=text;
      status.hidden=!text;
    }

    function updateDraft(){
      draftRequest=null;
      if(status.textContent===emojiLengthError)showStatus('');
      syncCompose();
    }

    function showGuest(){
      showEmojis(false);
      guest=true;
      find('guest').hidden=false;
      history.hidden=true;
      form.hidden=true;
      connection.hidden=true;
      clearInterval(timer);
    }

    const nearLatest=()=>feed.scrollHeight-feed.clientHeight-feed.scrollTop<35;
    function renderLatest(){
      const total=unseen.size;
      latest.hidden=total===0;
      if(total)newMessages.textContent=total+' '+newLabel[plurals.select(total)];
    }

    function jumpToLatest(){
      feed.scrollTop=feed.scrollHeight;
      unseen.clear();
      renderLatest();
    }

    function fitViewport(){
      const viewport=window.visualViewport;
      if(!viewport||panel.hidden)return;
      const following=view==='chat'&&nearLatest();
      const height=viewport.scale===1?viewport.height:window.innerHeight;
      const covered=viewport.scale===1?Math.max(0,window.innerHeight-height-viewport.offsetTop):0;
      dock.style.setProperty('--chat-visible-height',Math.round(height)+'px');
      dock.style.setProperty('--chat-keyboard-offset',Math.round(covered)+'px');
      if(following)feed.scrollTop=feed.scrollHeight;
    }

    async function request(payload){
      const options={cache:'no-store',signal:AbortSignal.timeout(7000)};
      if(payload)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const response=await WorkshopHost.request('chat',options);
      return {code:response.status,data:await response.json()};
    }

    function renderMessage(message){
      const date=new Date(message.sentAt);
      const item=document.createElement('li');
      const day=document.createElement('div');
      day.className='workshop-chat-day';
      day.textContent=dayFormat.format(date);
      day.hidden=true;
      const line=document.createElement('div');
      line.className='workshop-chat-line';
      const avatar=document.createElement('span');
      avatar.className='workshop-chat-avatar';
      const initial=Array.from(message.nickname.trim())[0]||'?';
      avatar.textContent=initial.toLocaleUpperCase('ru');
      avatar.dataset.tint=String(initial.toLocaleLowerCase('ru').codePointAt(0)%3);
      avatar.setAttribute('aria-hidden','true');
      const bubble=document.createElement('div');
      item.className='workshop-chat-message';
      if(message.own)item.classList.add('is-own');
      bubble.className='workshop-chat-bubble';
      const header=document.createElement('header');
      const author=document.createElement('strong');
      author.textContent=message.nickname;
      const time=document.createElement('time');
      time.dateTime=date.toISOString();
      time.textContent=timeFormat.format(date);
      time.title=dateFormat.format(date);
      const text=document.createElement('p');
      text.textContent=message.body;
      header.append(author,time);
      if(moderator){
        const menu=document.createElement('details');
        menu.className='workshop-chat-menu';
        menu.name='workshop-chat-moderation';
        const summary=document.createElement('summary');
        summary.setAttribute('aria-label','Действия с сообщением от '+message.nickname);
        summary.textContent='⋯';
        const tools=document.createElement('div');
        tools.className='workshop-chat-tools';
        for(const [action,label] of [['hide','Скрыть'],['mute','Пауза на час']]){
          if(action==='mute'&&message.own)continue;
          const button=document.createElement('button');
          button.className='guide-secondary';
          button.type='button';
          button.dataset.action=action;
          button.dataset.id=String(message.id);
          button.textContent=label;
          tools.append(button);
        }
        menu.append(summary,tools);
        header.append(menu);
      }
      bubble.append(header,text);
      if(message.own)line.append(bubble);
      else line.append(avatar,bubble);
      item.append(day,line);
      return {item,day,date:date.toDateString()};
    }

    function updateFeed(data){
      const firstLoad=!ready;
      const following=firstLoad||nearLatest();
      const ids=new Set(data.messages.map(message=>message.id));
      const previous=new Set(rows.keys());
      if(moderator!==data.moderator){
        moderator=data.moderator;
        rows.clear();
        messages.replaceChildren();
      }
      for(const [id,row] of rows){
        if(ids.has(id))continue;
        row.item.remove();
        rows.delete(id);
      }
      for(const id of unseen)if(!ids.has(id))unseen.delete(id);
      for(const message of data.messages){
        if(rows.has(message.id))continue;
        const row=renderMessage(message);
        messages.append(row.item);
        rows.set(message.id,row);
        if(!following&&!previous.has(message.id)&&!message.own)unseen.add(message.id);
      }
      let previousDay='';
      for(const {day,date} of rows.values()){
        day.hidden=date===previousDay;
        previousDay=date;
      }
      if(firstLoad&&!nickname.value){
        nickname.value=data.nickname;
        if(!nickname.value)nameDetails.open=true;
      }
      if(mutedUntil&&mutedUntil!==data.mutedUntil&&!data.mutedUntil)showStatus('');
      mutedUntil=data.mutedUntil;
      note.textContent=data.messages.length?'':'В чате пока тихо. Поздоровайся первым!';
      note.hidden=Boolean(data.messages.length);
      ready=true;
      syncCompose();
      if(following)jumpToLatest();
      else renderLatest();
    }

    async function refresh(){
      if(guest||panel.hidden||view!=='chat'||document.hidden)return;
      if(loading)return loading;
      loading=(async()=>{
        try{
          const {code,data}=await request();
          if(code===401){showGuest();return;}
          if(panel.hidden||view!=='chat')return;
          if(code!==200)throw new Error('Chat is unavailable');
          connection.hidden=true;
          updateFeed(data);
        }catch{
          if(panel.hidden||view!=='chat')return;
          if(!connection.textContent)connection.textContent='Нет связи. Пробуем снова…';
          connection.hidden=false;
          if(!ready)note.textContent='Ждём подключения к чату.';
        }finally{
          loading=null;
        }
      })();
      return loading;
    }

    function startChat(jump){
      if(guest){showGuest();return;}
      history.hidden=false;
      form.hidden=false;
      if(!ready){note.textContent='Открываем чат…';note.hidden=false;}
      else if(jump)jumpToLatest();
      void refresh();
      timer=setInterval(refresh,refreshInterval);
    }

    function selectView(next){
      if(next!==view){
        showEmojis(false);
        view=next;
        panel.dataset.view=view;
        for(const button of tabButtons){
          const selected=button.dataset.chatView===view;
          button.setAttribute('aria-selected',String(selected));
          button.tabIndex=selected?0:-1;
        }
        conversation.hidden=view!=='chat';
        help.hidden=view!=='help';
        clearInterval(timer);
        if(view==='chat')startChat(false);
        fitViewport();
      }
      find('tab-'+view).focus({preventScroll:true});
    }

    function setOpen(open){
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.hidden=open;
      clearInterval(timer);
      if(!open){
        showEmojis(false);
        toggle.focus({preventScroll:true});
        return;
      }
      find('title').focus({preventScroll:true});
      if(view==='chat')startChat(true);
      fitViewport();
    }

    async function post(payload){
      busy=true;
      syncCompose();
      showStatus('');
      try{
        const {code,data}=await request(payload);
        if(code===401){showGuest();return false;}
        if(!data.ok){
          if(data.error==='chat_muted')mutedUntil=data.mutedUntil;
          else showStatus(errors[data.error]||'Действие не сохранилось. Попробуй ещё раз.');
          return false;
        }
        await loading;
        await refresh();
        if(payload.action==='send'&&!panel.hidden&&view==='chat')jumpToLatest();
        if(payload.action==='hide')showStatus('Сообщение скрыто.');
        if(payload.action==='mute')showStatus('Игрок не сможет писать в чат в течение часа.');
        return true;
      }catch{
        showStatus('Связь с чатом прервалась. Попробуй ещё раз.');
        return false;
      }finally{
        busy=false;
        syncCompose();
      }
    }

    toggle.addEventListener('click',()=>setOpen(panel.hidden));
    find('close').addEventListener('click',()=>setOpen(false));
    find('sign-in').addEventListener('click',()=>{setOpen(false);signIn();});
    tabs.addEventListener('click',event=>{
      const tab=event.target.closest('[data-chat-view]');
      if(tab)selectView(tab.dataset.chatView);
    });
    tabs.addEventListener('keydown',event=>{
      const index=tabButtons.indexOf(event.target);
      if(index<0)return;
      const last=tabButtons.length-1;
      const next={
        ArrowLeft:index===0?last:index-1,ArrowRight:index===last?0:index+1,
        Home:0,End:last
      }[event.key];
      if(next===undefined)return;
      event.preventDefault();
      selectView(tabButtons[next].dataset.chatView);
    });
    find('ask').addEventListener('click',()=>selectView('chat'));
    help.addEventListener('click',event=>{
      const target=event.target.closest('[data-chat-help]');
      if(!target)return;
      const destination=document.querySelector(helpDestinations[target.dataset.chatHelp]);
      if(!destination||destination.disabled)return;
      setOpen(false);
      destination.click();
    });
    panel.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        event.preventDefault();
        if(emojiPicker.hidden)setOpen(false);
        else{
          showEmojis(false);
          emojiToggle.focus({preventScroll:true});
        }
      }
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
    window.visualViewport?.addEventListener('resize',fitViewport);
    window.visualViewport?.addEventListener('scroll',fitViewport);
    feed.addEventListener('scroll',()=>{
      if(!panel.hidden&&view==='chat'&&unseen.size&&nearLatest()){
        unseen.clear();
        renderLatest();
      }
    },{passive:true});
    latest.addEventListener('click',()=>{
      feed.focus({preventScroll:true});
      jumpToLatest();
    });

    emojiToggle.addEventListener('click',()=>showEmojis(emojiPicker.hidden));
    emojiPicker.addEventListener('click',event=>{
      const option=event.target.closest('button[data-emoji]');
      if(!option)return;
      const emoji=option.dataset.emoji;
      const start=body.selectionStart,end=body.selectionEnd;
      showEmojis(false);
      body.focus({preventScroll:true});
      if(body.textLength-(end-start)+emoji.length>body.maxLength){
        showStatus(emojiLengthError);
        return;
      }
      body.setRangeText(emoji,start,end,'end');
      updateDraft();
    });
    document.addEventListener('pointerdown',event=>{
      if(!emojiPicker.hidden&&!emojiPicker.contains(event.target)&&!emojiToggle.contains(event.target))showEmojis(false);
    });
    form.addEventListener('input',updateDraft);
    body.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
        event.preventDefault();
        if(!sendButton.disabled)form.requestSubmit();
        else if(ready&&body.value.trim()&&!nickname.value.trim()){
          nameDetails.open=true;
          nickname.focus();
        }
      }
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(sendButton.disabled)return;
      const message=body.value.trim();
      const name=nickname.value.trim();
      if(!message||!name){showStatus('Укажи ник и напиши сообщение.');return;}
      const requestId=draftRequest??=crypto.randomUUID();
      if(await post({action:'send',nickname:name,body:message,requestId})&&draftRequest===requestId){
        body.value='';
        draftRequest=null;
        if(document.activeElement!==nickname)nameDetails.open=false;
        syncCompose();
        if(!panel.hidden&&view==='chat'&&(document.activeElement===sendButton||document.activeElement===document.body))body.focus({preventScroll:true});
      }
    });
    messages.addEventListener('click',event=>{
      const button=event.target.closest('button[data-action]');
      if(!button||busy)return;
      const action=button.dataset.action;
      if(action==='mute'&&!window.confirm('Запретить этому игроку писать в чат на один час?'))return;
      if(action==='hide')feed.focus({preventScroll:true});
      const menu=button.closest('details');
      menu.open=false;
      if(action==='mute')menu.querySelector('summary').focus({preventScroll:true});
      void post({action,id:Number(button.dataset.id)});
    });
  }
  return {attach};
})();
