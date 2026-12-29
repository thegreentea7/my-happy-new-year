'use strict';

const WorkshopChat=(()=>{
  const refreshInterval=5000;
  const timeFormat=new Intl.DateTimeFormat('ru',{hour:'2-digit',minute:'2-digit'});
  const dateFormat=new Intl.DateTimeFormat('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const errors={
    invalid_chat_message:'Напиши сообщение до 400 символов. В нике можно использовать буквы, цифры, пробел, точку, дефис, подчёркивание и ♥.',
    chat_rate_limit:'Подожди несколько секунд перед следующим сообщением.',
    chat_moderation_forbidden:'Это действие доступно только модератору.',
    chat_player_not_found:'Этому игроку сейчас нельзя ограничить отправку сообщений.'
  };

  function attach({online,signIn}){
    const find=part=>document.getElementById('workshop-chat-'+part);
    const panel=find('panel');
    const toggle=find('toggle');
    const feed=find('feed');
    const note=find('note');
    const messages=find('messages');
    const form=find('compose');
    const nickname=form.elements.nickname;
    const body=form.elements.body;
    const sendButton=form.querySelector('button[type=submit]');
    const status=find('status');
    const rows=new Map();
    let timer, loading, draftRequest;
    let ready=false, busy=false, mutedUntil=null, guest=!online, moderator=false;

    function syncCompose(){
      const muted=mutedUntil>Date.now();
      sendButton.disabled=!ready||busy||muted;
      if(muted)showStatus('Ты сможешь писать снова в '+timeFormat.format(mutedUntil)+'.');
    }

    function showStatus(text){
      status.textContent=text;
      status.hidden=!text;
    }

    function showGuest(){
      guest=true;
      find('guest').hidden=false;
      feed.hidden=true;
      form.hidden=true;
      clearInterval(timer);
    }

    async function request(payload){
      const options={cache:'no-store',signal:AbortSignal.timeout(7000)};
      if(payload)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const response=await WorkshopHost.request('chat',options);
      return {code:response.status,data:await response.json()};
    }

    function renderMessage(message){
      const item=document.createElement('li');
      item.className='workshop-chat-message';
      item.classList.toggle('is-own',Boolean(message.own));
      const header=document.createElement('header');
      const author=document.createElement('strong');
      author.textContent=message.nickname;
      const time=document.createElement('time');
      const date=new Date(message.sentAt);
      time.dateTime=date.toISOString();
      time.textContent=date.toDateString()===new Date().toDateString()?timeFormat.format(date):dateFormat.format(date);
      const text=document.createElement('p');
      text.textContent=message.body;
      header.append(author,time);
      item.append(header,text);
      if(moderator){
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
        item.append(tools);
      }
      return item;
    }

    function updateFeed(data){
      const firstLoad=!ready;
      const atEnd=feed.scrollHeight-feed.clientHeight-feed.scrollTop<35;
      const ids=new Set(data.messages.map(message=>message.id));
      if(moderator!==data.moderator){
        moderator=data.moderator;
        rows.clear();
        messages.replaceChildren();
      }
      for(const [id,row] of rows){
        if(ids.has(id))continue;
        row.remove();
        rows.delete(id);
      }
      for(const message of data.messages){
        if(rows.has(message.id))continue;
        const row=renderMessage(message);
        messages.append(row);
        rows.set(message.id,row);
      }
      if(firstLoad&&!nickname.value)nickname.value=data.nickname;
      if(mutedUntil&&mutedUntil!==data.mutedUntil&&!data.mutedUntil)showStatus('');
      mutedUntil=data.mutedUntil;
      note.textContent=data.messages.length?'':'В чате пока тихо. Поздоровайся первым!';
      note.hidden=Boolean(data.messages.length);
      ready=true;
      syncCompose();
      if(firstLoad||atEnd)feed.scrollTop=feed.scrollHeight;
    }

    async function refresh(){
      if(guest||panel.hidden||document.hidden)return;
      if(loading)return loading;
      loading=(async()=>{
        try{
          const {code,data}=await request();
          if(code===401){showGuest();return;}
          if(code!==200)throw new Error('Chat is unavailable');
          updateFeed(data);
        }catch{
          note.textContent='Не удалось обновить чат. Пробуем снова…';
          note.hidden=false;
        }finally{
          loading=null;
        }
      })();
      return loading;
    }

    function setOpen(open){
      panel.hidden=!open;
      toggle.setAttribute('aria-expanded',String(open));
      clearInterval(timer);
      if(!open){toggle.focus({preventScroll:true});return;}
      find('title').focus({preventScroll:true});
      if(guest){showGuest();return;}
      feed.hidden=false;
      form.hidden=false;
      if(!ready){note.textContent='Открываем чат…';note.hidden=false;}
      else feed.scrollTop=feed.scrollHeight;
      void refresh();
      timer=setInterval(refresh,refreshInterval);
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
        if(payload.action==='send')feed.scrollTop=feed.scrollHeight;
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
    panel.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        event.preventDefault();
        setOpen(false);
      }
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});

    form.addEventListener('input',()=>{draftRequest=null;});
    body.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){
        event.preventDefault();
        if(!sendButton.disabled)form.requestSubmit();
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
        if(!panel.hidden&&document.activeElement===sendButton)body.focus();
      }
    });
    messages.addEventListener('click',event=>{
      const button=event.target.closest('button[data-action]');
      if(!button||busy)return;
      const action=button.dataset.action;
      if(action==='mute'&&!window.confirm('Запретить этому игроку писать в чат на один час?'))return;
      if(action==='hide')feed.focus({preventScroll:true});
      void post({action,id:Number(button.dataset.id)});
    });
  }
  return {attach};
})();
