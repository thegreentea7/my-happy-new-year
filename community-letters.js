'use strict';

const CommunityLetters = (() => {
  const statuses={pending:'На проверке',approved:'Одобрено',rejected:'Отклонено'};
  const errors={
    invalid_letter:'Укажи ник и напиши письмо до 800 символов. В нике можно использовать буквы, цифры, пробел, @, точку, дефис, подчёркивание и ♥.',
    letter_pending:'Сначала дождись решения по предыдущему письму.',
    letter_reviewed:'По этому письму уже принято решение.',
    letter_review_forbidden:'Модерация доступна владельцу игры.'
  };

  function attach({online,changed,signIn}){
    const dialog=document.getElementById('community-mail');
    const title=document.getElementById('community-mail-title');
    const form=document.getElementById('community-mail-form');
    const history=document.getElementById('community-mail-history');
    const queue=document.getElementById('community-mail-queue');
    const reader=document.getElementById('community-mail-reader');
    const status=document.getElementById('community-mail-status');
    let data={inbox:[],submitted:[],queue:[],moderator:false};
    let loading=null, busy=false, mode='write', trigger=null;
    const message=(text,error=false)=>{
      status.textContent=text;
      status.hidden=!text;
      status.classList.toggle('is-error',error);
    };

    function render(){
      const pending=data.submitted.some(letter=>letter.status==='pending');
      form.querySelector('fieldset').disabled=busy||pending;
      form.querySelector('legend').textContent=pending?'Твоё письмо ждёт проверки':'Новогоднее письмо';
      history.replaceChildren(...data.submitted.map(letter=>{
        const item=document.createElement('li');
        const text=document.createElement('span');
        text.textContent=letter.body;
        const state=document.createElement('strong');
        state.textContent=statuses[letter.status];
        item.append(text,state);
        return item;
      }));
      history.hidden=!data.submitted.length;
      queue.replaceChildren(...data.queue.map(letter=>{
        const item=document.createElement('article');
        const heading=document.createElement('h3');
        heading.textContent=letter.nickname;
        const text=document.createElement('p');
        text.textContent=letter.body;
        const actions=document.createElement('div');
        for(const [decision,label] of [['approved','Одобрить'],['rejected','Отклонить']]){
          const button=document.createElement('button');
          button.type='button';
          button.className=decision==='approved'?'winter-button':'guide-secondary';
          button.dataset.id=String(letter.id);
          button.dataset.decision=decision;
          button.disabled=busy;
          button.textContent=label;
          actions.append(button);
        }
        item.append(heading,text,actions);
        return item;
      }));
      if(!data.queue.length){
        const empty=document.createElement('p');
        empty.textContent='Новых писем на проверке пока нет.';
        queue.append(empty);
      }
    }

    async function refresh(fresh=false){
      if(!online)return false;
      if(fresh&&loading)await loading;
      if(loading)return loading;
      loading=(async()=>{
        try{
          const response=await WorkshopHost.request('letters',{cache:'no-store',signal:AbortSignal.timeout(5000)});
          if(!response.ok)return false;
          const next=await response.json();
          const previous=JSON.stringify(data);
          data=next;
          if(JSON.stringify(data)!==previous){
            changed();
            if(dialog.open)render();
          }
          return true;
        }catch{
          return false;
        }finally{
          loading=null;
        }
      })();
      return loading;
    }

    async function request(payload){
      try{
        const response=await WorkshopHost.request('letters',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload),signal:AbortSignal.timeout(7000)
        });
        return await response.json();
      }catch{
        return {};
      }
    }

    function show(next){
      if(!online){signIn();return false;}
      trigger=document.activeElement;
      mode=next;
      title.textContent=next==='write'?'Написать письмо':next==='review'?'Письма на проверке':'Письмо от картонщика';
      form.hidden=next!=='write';
      queue.hidden=next!=='review';
      reader.hidden=next!=='read';
      message('');
      render();
      dialog.showModal();
      return true;
    }

    function openEditor(next='write'){
      if(next==='review'&&!data.moderator)return;
      if(!show(next))return;
      void refresh().then(ok=>{
        if(!ok&&dialog.open&&mode===next)message('Письма пока недоступны. Попробуй открыть окно ещё раз.',true);
      });
    }

    async function read(id){
      const letter=data.inbox.find(item=>item.id===id);
      if(!letter||!show('read'))return;
      reader.querySelector('h3').textContent='От '+letter.nickname;
      reader.querySelector('p').textContent=letter.body;
      if(!letter.read&&(await request({action:'read',id})).ok){
        const current=data.inbox.find(item=>item.id===id);
        if(current)current.read=1;
        changed();
      }
    }

    form.addEventListener('submit',async event=>{
      event.preventDefault();
      if(busy)return;
      const fields=new FormData(form);
      busy=true;
      render();
      const result=await request({action:'submit',nickname:fields.get('nickname'),body:fields.get('body')});
      if(result.ok)form.reset();
      await refresh(true);
      busy=false;
      render();
      message(result.ok?'Письмо отправлено на проверку. После одобрения его сможет получить другой игрок.':
        errors[result.error]||'Письмо пока не отправилось. Попробуй ещё раз.',!result.ok);
    });

    queue.addEventListener('click',async event=>{
      const button=event.target.closest('[data-decision]');
      if(!button||busy)return;
      const decision=button.dataset.decision;
      busy=true;
      render();
      const result=await request({action:'review',id:Number(button.dataset.id),status:decision});
      await refresh(true);
      busy=false;
      render();
      message(result.ok?(decision==='approved'?'Письмо одобрено и может выпасть за заказ.':'Письмо отклонено.'):
        errors[result.error]||'Решение пока не сохранилось. Попробуй ещё раз.',!result.ok);
    });

    dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}));

    function inboxMarkup(){
      if(!online)return '';
      const section=document.createElement('section');
      section.className='community-mail-inbox';
      const heading=document.createElement('h3');
      heading.textContent='Письма игроков';
      section.append(heading);
      if(!data.inbox.length){
        const empty=document.createElement('p');
        empty.textContent='Письма игроков могут прийти за выполненные заказы жителей.';
        section.append(empty);
      }
      const list=document.createElement('ul');
      for(const letter of data.inbox){
        const row=document.createElement('li');
        const author=document.createElement('strong');
        author.textContent=letter.read?'От '+letter.nickname:'Новое письмо от игрока';
        const button=document.createElement('button');
        button.type='button';
        button.className='winter-button';
        button.dataset.winterAction='read-community-letter';
        button.dataset.key=String(letter.id);
        button.textContent=letter.read?'Прочитать':'Открыть конверт';
        row.append(author,button);
        list.append(row);
      }
      section.append(list);
      return section.outerHTML;
    }

    return {refresh,openEditor,read,inboxMarkup,moderator:()=>data.moderator,unread:()=>data.inbox.some(letter=>!letter.read)};
  }
  return {attach};
})();
