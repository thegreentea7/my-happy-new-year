'use strict';

const MidnightRehearsal = (() => {
  const line=2;
  const clickMultiplier=1.5;
  const bonusDuration=120000;
  const travel=1500;
  const stampPosition=18;
  const lanes=[
    {key:'KeyD',label:'Печать луны',letter:'D',mark:'☾',tone:'violet'},
    {key:'KeyF',label:'Печать снега',letter:'F',mark:'❄',tone:'blue'},
    {key:'KeyJ',label:'Печать звезды',letter:'J',mark:'✦',tone:'gold'}
  ];
  const charts=[
    {name:'Первая смена',bpm:84,lanes:1,good:185,perfect:95,tags:24,
      pattern:['0...0...','0.0.0...','0..00...','0.0.0.0.','0...0...','0.0.0.0.']},
    {name:'В ритме конвейера',bpm:108,lanes:3,good:150,perfect:78,tags:60,
      pattern:['0.1.2.1.','0..12.1.','0.1.2..1','2.1.0.2.','1..02.0.','0.2.1.2.','0.1.2.0.','2.0.1.2.']},
    {name:'Последний удар',bpm:132,lanes:3,good:118,perfect:62,tags:120,
      pattern:['0.12.102','2.01..20','1.2012.0','02.1.210','1.2.012.','0.21.021','2.01.20.','01.2012.','02.120.1','210.012.']}
  ].map(chart=>{
    const beat=60000/chart.bpm;
    const notes=chart.pattern.join('').split('').flatMap((beatLane,i)=>beatLane==='.'?[]:[{lane:Number(beatLane),time:beat*(1+i/2)}]);
    return {...chart,beat,notes,duration:notes.at(-1).time+chart.good+300};
  });
  const songCharts=[
    {name:'Лёгкая',lanes:1,good:185,perfect:95,tags:30},
    {name:'Обычная',lanes:3,good:145,perfect:75,tags:75},
    {name:'Сложная',lanes:3,good:106,perfect:60,tags:150}
  ];
  const groups=[{name:'Тренировка',art:'art/upgrades/gold-bell.webp',theme:'practice',first:0,charts:charts.slice()}];
  function addSong({name,bpm,source,duration,notes,art,theme}){
    const difficulties=songCharts.map((item,id)=>({
      ...item,bpm,source,duration,
      notes:notes[id].map(([time,lane])=>({time,lane}))
    }));
    groups.push({name,art,theme,first:charts.length,charts:difficulties});
    charts.push(...difficulties);
  }
  addSong({name:'QUEENCARD',bpm:130,source:'audio/queencard.mp3',duration:31977,notes:QueencardNotes,
    art:'art/upgrades/rhythm-tag.webp',theme:'queencard'});
  addSong({name:'MONO',bpm:115,source:'audio/mono.mp3',duration:32418,notes:MonoNotes,
    art:'art/minigames/moon-ribbons/gift.webp',theme:'mono'});
  const button=(label,action,id=0,attrs='',disabled=false)=>'<button type="button" data-winter-action="games-rhythm-'+action+
    '" data-key="'+id+'"'+attrs+(disabled?' disabled':'')+'>'+label+'</button>';
  const isInt=n=>Number.isSafeInteger(n)&&n>=0;
  const rating=value=>value>=95?3:value>=80?2:value>=60?1:0;
  const clock=ms=>Math.ceil(Math.max(0,ms)/1000)+' с';
  const songLength=ms=>{
    const seconds=Math.round(ms/1000);
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  };
  const encoreTags=12;
  const maximumTags=charts.reduce((sum,chart)=>sum+chart.tags+(chart.source?encoreTags:0),0);
  const calibrationLimit=180;
  const setOffset=value=>Math.max(-calibrationLimit,Math.min(calibrationLimit,value));
  const offsetLabel=value=>(value>0?'+':'')+value+' мс';

  function restore(source){
    return {
      best:charts.map((_,i)=>isInt(source?.best?.[i])?Math.min(100,source.best[i]):0),
      group:isInt(source?.group)&&source.group<groups.length?source.group:1,
      muted:source?.muted===true,
      volume:isInt(source?.volume)?Math.min(100,source.volume):100,
      inputOffset:Number.isInteger(source?.inputOffset)?setOffset(source.inputOffset):0,
      encore:charts.map((chart,id)=>Boolean(chart.source&&source?.encore?.[id]===true)),
      bonusUntil:isInt(source?.bonusUntil)?source.bonusUntil:0,
      clickBonuses:isInt(source?.clickBonuses)?Math.min(source.clickBonuses,charts.length):0,
      pending:isInt(source?.pending)?Math.min(source.pending,maximumTags):0
    };
  }
  function clickBoost(state,now){
    return state.bonusUntil>now?clickMultiplier:1;
  }

  function activateBonus(state,now){
    if(!state.clickBonuses||state.bonusUntil>now)return false;
    state.clickBonuses--;
    state.bonusUntil=now+bonusDuration;
    return true;
  }

  function attach(state,api){
    const group=()=>groups[state.group];
    function nextChart(){
      const {first,charts:items}=group();
      const next=items.findIndex((_,index)=>state.best[first+index]<60);
      return first+(next===-1?items.length-1:next);
    }
    const tabs=['Партитуры','Правила','Калибровка'];
    let selected=nextChart(),side=0,run=null,result=null,audio=null,calibration=null;
    const songBuffers=new Map();
    const chart=()=>charts[selected];
    const unlocked=()=>api.lineOwned()>0;
    const groupFor=id=>groups.findIndex(item=>id>=item.first&&id<item.first+item.charts.length);
    const open=(id,track)=>id===track.first||state.best[id-1]>=60;
    function elapsed(now){
      if(run.loading||run.paused)return run.offset;
      return now-run.started;
    }
    const volume=()=>state.muted?0:state.volume/100;
    function setVolume(value,commit=true){
      if(!Number.isInteger(value)||value<0||value>100)return;
      if(commit){
        state.volume=value;
        state.muted=!value;
        if(value&&!chart().source)ensureAudio();
      }
      if(run?.gain)run.gain.gain.value=value/100;
    }
    const keys=()=>chart().lanes===1?[{...lanes[1],letter:'Пробел'}]:lanes;

    function audioContext(){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!audio&&Context)audio=new Context();
      return audio;
    }
    function ensureAudio(){
      if(state.muted)return;
      try{audioContext()?.resume().catch(()=>{});}catch{}
    }
    function stopSong(attempt){
      const node=attempt.node;
      if(!node)return;
      attempt.node=null;
      attempt.gain=null;
      node.stop();
    }
    async function playSong(attempt,source){
      attempt.loading=true;
      try{
        const context=audioContext();
        if(!context)throw new Error('AudioContext unavailable');
        const resumed=context.resume();
        if(!songBuffers.has(source)){
          const loading=fetch(source).then(response=>{
            if(!response.ok)throw new Error('Song unavailable');
            return response.arrayBuffer();
          }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{
            songBuffers.delete(source);
            throw error;
          });
          songBuffers.set(source,loading);
        }
        const [,buffer]=await Promise.all([resumed,songBuffers.get(source)]);
        if(run!==attempt)return;
        attempt.loading=false;
        attempt.songDuration=buffer.duration*1000;
        if(!attempt.paused){
          const offset=Math.max(0,attempt.offset/1000);
          if(offset>=buffer.duration){finish();return;}
          const current=context.currentTime;
          const when=current+Math.max(0,-attempt.offset/1000);
          const node=context.createBufferSource(), gain=context.createGain();
          node.buffer=buffer;
          gain.gain.value=volume();
          node.connect(gain);
          gain.connect(context.destination);
          node.onended=()=>{
            node.disconnect();
            gain.disconnect();
          };
          node.start(when,offset);
          const audioStart=when-offset;
          const stamp=context.getOutputTimestamp?.();
          attempt.started=stamp?.performanceTime>0?
            stamp.performanceTime+(audioStart-stamp.contextTime)*1000:
            performance.now()+(audioStart-current+(context.outputLatency||0))*1000;
          attempt.node=node;
          attempt.gain=gain;
        }
        api.refresh();
      }catch{
        if(run!==attempt)return;
        run=null;
        api.tell('Не удалось запустить '+group().name+'. Попробуй ещё раз.');
        api.refresh();
      }
    }
    function tone(strong){
      const strength=volume();
      if(!strength||!audio||audio.state!=='running')return;
      const oscillator=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime;
      oscillator.frequency.setValueAtTime(strong?520:355,time);
      gain.gain.setValueAtTime((strong?.15:.075)*strength,time);
      gain.gain.exponentialRampToValueAtTime(.0001,time+.085);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time+.09);
    }

    function deliver(){
      const granted=state.pending?api.reward(state.pending):0;
      state.pending-=granted;
      return granted;
    }
    function finish(){
      const current=chart();
      const accuracy=Math.floor(100*run.points/(current.notes.length*2));
      const first=accuracy>=60&&state.best[selected]<60;
      result={accuracy,first,streak:run.bestStreak,misses:current.notes.length-run.hits,reward:0};
      state.best[selected]=Math.max(accuracy,state.best[selected]);
      stopSong(run);
      run=null;
      if(first){
        state.pending+=current.tags;
        result.reward=deliver();
        state.clickBonuses++;
      }else if(current.source&&accuracy>=90&&!state.encore[selected]){
        state.encore[selected]=true;
        state.pending+=encoreTags;
        result.reward=deliver();
        result.encore=true;
      }
      api.changed();
    }
    function expire(time){
      for(const [id,note] of chart().notes.entries()){
        if(!run.checked[id]&&time-note.time>chart().good){
          run.checked[id]=true;
          run.streak=0;
          run.feedback='Пропуск';
          run.feedbackUntil=time+380;
        }
      }
    }
    function hit(lane,now=performance.now()){
      if(!run||run.paused)return false;
      if(run.loading)return true;
      const time=elapsed(now)-state.inputOffset;
      if(time<0)return true;
      expire(time);
      const notes=chart().notes;
      let nearest=-1,delta=chart().good+1;
      notes.forEach((note,id)=>{
        const distance=Math.abs(note.time-time);
        if(!run.checked[id]&&note.lane===lane&&distance<=chart().good&&distance<delta){nearest=id;delta=distance;}
      });
      if(nearest===-1){
        run.streak=0;
        const note=notes.reduce((nearest,note)=>note.lane===lane&&(!nearest||Math.abs(note.time-time)<Math.abs(nearest.time-time))?note:nearest,null);
        run.feedback=note&&Math.abs(note.time-time)<450?(time<note.time?'Слишком рано':'Слишком поздно'):'Мимо ритма';
      } else {
        const perfect=delta<=chart().perfect;
        run.checked[nearest]=true;
        run.points+=perfect?2:1;
        run.hits++;
        run.streak++;
        run.bestStreak=Math.max(run.bestStreak,run.streak);
        run.feedback=perfect?'Точно!':time<notes[nearest].time?'Чуть рано':'Чуть поздно';
      }
      run.feedbackUntil=time+450;
      return true;
    }
    function recordCalibration(now=performance.now()){
      if(!calibration)return false;
      const beat=Math.round((now-calibration.start)/600);
      const offset=Math.round(now-calibration.start-beat*600);
      if(beat>=0&&beat<8&&Math.abs(offset)<=240)calibration.taps.set(beat,offset);
      return true;
    }
    function settings(){
      const value=offsetLabel(state.inputOffset);
      return '<section class="rhythm-calibration"><h3>Задержка нажатия</h3>'+
        '<p>Нажимай пробел или кнопку в такт восьми вспышкам. Со звуком можно сверяться по щелчку.</p>'+
        '<div class="calibration-lamp" id="calibration-lamp" aria-hidden="true">✦</div>'+
        '<p id="calibration-status" role="status">'+(calibration?'Приготовься…':'Текущая поправка · '+value)+'</p>'+
        '<div class="puzzle-actions">'+(calibration?button('Поставить печать','calibration-tap'):
          button('Начать проверку','calibrate',0,' class="rehearsal-main"',Boolean(run)))+'</div>'+
        '<div class="puzzle-actions">'+button('−10 мс','offset',0,'',Boolean(calibration))+
        button('Сбросить','offset',1,'',Boolean(calibration))+button('+10 мс','offset',2,'',Boolean(calibration))+'</div></section>';
    }
    function key(code){
      if(calibration&&code==='Space')return recordCalibration();
      if(chart().lanes===1)return code==='Space'&&hit(0);
      const lane=lanes.findIndex(item=>item.key===code);
      return lane>=0&&hit(lane);
    }
    function pause(now=performance.now()){
      calibration=null;
      if(!run||run.paused)return false;
      run.offset=elapsed(now);
      run.paused=true;
      stopSong(run);
      return true;
    }

    function decorate(){
      return '<header class="rehearsal-hero"><img src="art/minigames/rehearsal-soyeon.webp" width="1200" height="418" '+
        'alt="Соён ставит печать на подарок у золотой черты конвейера"><div><h2>Репетиция полуночи</h2>'+
        '<p>Ставь печати на подарки в такт. Соён держит ритм, а ты ведёшь конвейер.</p></div></header>';
    }
    function choices(){
      return '<div class="rehearsal-modes">'+groups.map(track=>{
        const cards=track.charts.map((item,index)=>{
          const id=track.first+index, best=state.best[id], stars=rating(best), playable=open(id,track);
          const lanes=item.lanes===1?'1 дорожка':'3 дорожки';
          const title=track.name+' · '+item.name+' · '+item.bpm+' BPM · '+lanes;
          const encore=stars&&item.source?(state.encore[id]?'Бис ✓':'Бис за 90%'):'';
          const art=playable?'<span class="rehearsal-card-art"><img src="'+track.art+'" alt=""></span>':
            '<span class="garden-mystery" aria-hidden="true">?</span>';
          const detail=playable?(best?best+'%'+(stars?' · '+'★'.repeat(stars):''):'Ярлыки +'+item.tags):'Закрыта';
          const label=title+' · '+(playable?(best?'Рекорд '+best+'%'+(stars?' · '+stars+' из 3 звёзд':''):detail):
            'Откроется после предыдущей партитуры')+(encore?' · '+encore:'');
          return button(art+'<span class="rehearsal-card-caption"><strong>'+item.name+'</strong><small>'+detail+
            '</small>'+(encore?'<small>'+encore+'</small>':'')+'</span>',
            'choose',id,' class="seed-card rehearsal-card'+(playable?'':' seed-locked')+'" aria-pressed="'+(id===selected)+
            '" aria-label="'+label+'"',!playable||Boolean(run));
        }).join('');
        return '<section class="rehearsal-track rehearsal-track-'+track.theme+'"><h3>'+track.name+'</h3>'+
          '<div class="seed-grid rehearsal-score-grid">'+cards+'</div></section>';
      }).join('')+'</div>';
    }
    function rules(){
      return '<ol class="paper-rules">'+[
        ['<span class="rehearsal-rule-beat"><img src="art/minigames/moon-ribbons/gift.webp" alt="" width="26" height="26"></span>','Попади в такт',
          'Ставь печать, когда середина подарка проходит золотую черту.'],
        ['<kbd>D</kbd><kbd>F</kbd><kbd>J</kbd>','Выбери дорожку','Для одной дорожки нажимай пробел. Для трёх дорожек используй D, F и J. Можно нажимать кнопки под полем.'],
        ['<kbd>D</kbd><b>+</b><kbd>J</kbd>','Нажми вместе','Если два подарка дошли до черты одновременно, нажми обе клавиши.'],
        ['<span class="paper-rule-stars">★★★</span>','Открой следующую партитуру','Набери 60% точности. Звёзды дают за 60%, 80% и 95%.']
      ].map(([art,heading,description])=>'<li><div class="paper-rule-picture" aria-hidden="true">'+art+
        '</div><div><strong>'+heading+'</strong><p>'+description+'</p></div></li>').join('')+
        '</ol><p class="paper-rule-note">Первое прохождение даёт ярлыки и бонус к клику для мастерской.</p>';
    }
    function field(){
      const {notes}=chart();
      return '<div class="rehearsal-board">'+keys().map((lane,index)=>{
        const markers=run?notes.map((note,id)=>note.lane===index?
          '<span data-note="'+id+'" class="rehearsal-parcel" aria-hidden="true" hidden></span>':'').join(''):'';
        return '<div class="rehearsal-lane '+lane.tone+'"><span class="rehearsal-target" aria-hidden="true">'+lane.mark+'</span>'+
          markers+'<span class="rehearsal-lane-key" aria-hidden="true">'+lane.letter+'</span></div>';
      }).join('')+'</div>';
    }
    function summary(){
      if(!result)return '';
      const stars=rating(result.accuracy);
      return '<div class="rehearsal-result" role="status"><strong>'+(stars?'★'.repeat(stars)+' Партитура сыграна':'Попробуй ещё раз')+
        '</strong><p>Точность '+result.accuracy+'% · лучшая серия '+result.streak+' · пропущено '+result.misses+'</p>'+
        (result.first?'<p>'+(result.reward?'На склад добавлено ярлыков: '+result.reward+'. ':'')+
        'Бонус к клику ждёт в мастерской.</p>':result.encore?
        '<p>Бис сыгран · '+(result.reward?'ярлыков на складе: '+result.reward:'награда ждёт свободного места')+'.</p>':'')+'</div>';
    }
    function transportTools(calibrationView){
      const soundLabel=state.muted?'Включить звук':'Выключить звук';
      const soundIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>'+
        (state.muted?'<path d="m17 9 5 6m0-6-5 6"/>':'<path d="M17 8q4 4 0 8m2-11q6 7 0 14"/>')+'</svg>';
      return '<div class="rehearsal-transport">'+button(soundIcon,'sound',0,' class="rehearsal-icon" title="'+soundLabel+'" aria-label="'+
        soundLabel+'" aria-pressed="'+!state.muted+'"')+
        '<input type="range" min="0" max="100" step="1" value="'+Math.round(volume()*100)+'" id="rehearsal-volume" aria-label="Громкость">'+
        button('<span aria-hidden="true">⟳</span>','replay',0,' class="rehearsal-icon" title="Сыграть снова" aria-label="Сыграть снова"',
          calibrationView||!run&&!result)+'</div>';
    }
    function markup(now){
      if(!unlocked())return '<section class="rehearsal-game">'+decorate()+'<div class="rehearsal-locked"><h3>Конвейер ждёт запуска</h3><p>'+
        (api.lineName()?'Купи первую линию «'+api.lineName()+'», чтобы репетировать с Соён.':'Открой конвейер Соён в производстве.')+
        '</p>'+button('К производству','lines',0,' class="rehearsal-main"')+'</div></section>';
      const current=chart(), active=Boolean(run), paused=run?.paused, loading=run?.loading;
      const best=state.best[selected], calibrationView=side===2;
      const bonusActive=state.bonusUntil>now;
      return '<section class="rehearsal-game arcade-game">'+decorate()+'<div class="garden-bonuses arcade-bonuses'+
        (bonusActive?' has-rhythm-bonus':'')+'">'+
        '<span>Партитуры <b>'+state.best.filter(score=>score>=60).length+' / '+charts.length+'</b></span>'+
        '<span>Рекорд партитуры <b>'+(best?best+'%':'нет')+'</b></span>'+
        (bonusActive?'<span>Базовый клик +50% <b id="rehearsal-bonus-clock"></b></span>':'')+'</div>'+
        '<div class="arcade-layout rehearsal-layout'+(calibrationView?' is-calibration-view':'')+'"><section class="rehearsal-play">'+
        '<div class="rehearsal-title"><div><h3 id="rehearsal-title" tabindex="-1">'+(calibrationView?'Калибровка':(current.source?group().name+' · ':'')+current.name)+'</h3>'+
        (!calibrationView?'<p>'+(current.source?'i-dle · ':'')+songLength(current.duration)+' · '+current.bpm+' BPM · '+
          (current.lanes===1?'1 дорожка':'3 дорожки')+'</p>':'')+
        (calibrationView||best>=60?'':'<p class="rehearsal-reward">Первое прохождение · '+current.tags+' ярлыков и бонус к клику</p>')+'</div>'+
        transportTools(calibrationView)+'</div>'+
        (calibrationView?'<div class="rehearsal-calibration-stage">'+settings()+'</div>':'<div class="rehearsal-stats"><span>Серия <b id="rehearsal-streak">0</b></span><span id="rehearsal-timing">'+
        (paused?'Пауза':loading?'Загружаем запись…':active?'Приготовься':'Жми на золотой черте')+
        '</span><span>Точность <b id="rehearsal-accuracy">нет</b></span></div>'+
        '<div class="rehearsal-stage">'+(result?summary():field())+'</div><div class="rehearsal-footer"><div class="rehearsal-pads">'+keys().map((lane,id)=>button('<span aria-hidden="true">'+lane.mark+'</span> <b>'+
        lane.letter+'</b>','hit',id,' class="rehearsal-pad '+lane.tone+'" aria-label="'+lane.label+' · '+lane.letter+'"',!active||paused||loading)).join('')+'</div>'+
        '<div class="rehearsal-actions">'+(active?
          button(paused?'Продолжить':'Пауза',paused?'resume':'pause',0,' class="rehearsal-main"',loading)+
          button('Завершить','stop',0,' class="rehearsal-quiet"'):
          (result?'':button(current.source?'Играть '+group().name:'Начать репетицию','start',0,' class="rehearsal-main"',Boolean(calibration))))+
        '</div></div>')+'</section><aside class="arcade-sidebar" aria-label="Меню репетиции">'+
        '<nav class="puzzle-tabs" aria-label="Раздел репетиции">'+tabs.map((label,id)=>
          button(label,'tab',id,' aria-pressed="'+(id===side)+'"',id===2&&active)).join('')+'</nav>'+
        (calibrationView?'':'<div class="arcade-side-panel"'+(side===0?' data-workshop-scroll="rehearsal-scores"':'')+'>'+
          (side===0?choices():rules())+'</div>')+
        (state.pending?'<div class="rehearsal-pending"><p>Ярлыков к получению: '+state.pending+'</p>'+
          button('Забрать ярлыки','claim',0,' class="rehearsal-quiet"')+'</div>':'')+'</aside></div></section>';
    }

    function live(wallNow,root){
      const bonus=root.querySelector('#rehearsal-bonus-clock');
      if(bonus){
        if(state.bonusUntil<=wallNow){api.refresh();return;}
        bonus.textContent=clock(state.bonusUntil-wallNow);
      }
      if(calibration){
        const now=performance.now(), since=now-calibration.start;
        const beat=Math.floor(since/600);
        if(beat>=8){
          const taps=[...calibration.taps.values()].sort((a,b)=>a-b);
          calibration=null;
          if(taps.length>=4){
            state.inputOffset=setOffset(taps[Math.floor(taps.length/2)]);
            api.changed('Калибровка сохранена · '+offsetLabel(state.inputOffset));
          }else{api.tell('Поймай не меньше четырёх вспышек и попробуй ещё раз.');api.refresh();}
          return;
        }
        if(beat>=0&&beat!==calibration.beat){
          calibration.beat=beat;
          tone(beat===0||beat===4);
        }
        const lamp=root.querySelector('#calibration-lamp'), label=root.querySelector('#calibration-status');
        lamp?.classList.toggle('is-bright',beat>=0&&since%600<115);
        const text=beat<0?'Приготовься…':'Щелчок '+(beat+1)+' / 8 · попаданий '+calibration.taps.size;
        if(label&&label.textContent!==text)label.textContent=text;
      }
      if(!run||run.loading)return;
      const now=performance.now(), duration=elapsed(now), current=chart();
      if(!run.paused){
        if(duration>=0)expire(duration-state.inputOffset);
        if(duration>(run.songDuration??current.duration)){finish();return;}
        if(!current.source){
          const beat=Math.floor(duration/current.beat);
          if(beat>run.beat){run.beat=beat;tone(beat%4===0);}
        }
      }
      const judged=current.notes.filter((_,id)=>run.checked[id]).length;
      const streak=root.querySelector('#rehearsal-streak'), accuracy=root.querySelector('#rehearsal-accuracy');
      const timing=root.querySelector('#rehearsal-timing');
      if(streak)streak.textContent=run.streak;
      if(accuracy)accuracy.textContent=judged?Math.floor(100*run.points/(2*judged))+'%':'нет';
      if(timing)timing.textContent=run.paused?'Пауза':duration<0?Math.ceil(-duration/1000):
        duration-state.inputOffset<run.feedbackUntil?run.feedback:'Ставь печати';
      root.querySelectorAll('[data-note]').forEach(marker=>{
        const id=Number(marker.dataset.note), note=current.notes[id], remaining=note.time-duration;
        marker.hidden=run.checked[id]||remaining>travel||remaining< -current.good;
        if(!marker.hidden)marker.style.setProperty('--rehearsal-x',stampPosition+remaining/travel*(95-stampPosition)+'cqw');
      });
    }

    function act(action,id){
      if(action==='lines'){api.openLine();return;}
      if(!unlocked())return;
      if(action==='tab'&&tabs[id]&&(id!==2||!run)){if(id!==2)calibration=null;side=id;api.refresh();}
      else if(action==='calibrate'&&!run&&!calibration){
        ensureAudio();
        calibration={start:performance.now()+1100,beat:-1,taps:new Map()};
        result=null;
        api.refresh();
      }else if(action==='calibration-tap')recordCalibration();
      else if(action==='offset'&&!calibration&&[0,1,2].includes(id)){
        state.inputOffset=id===1?0:setOffset(state.inputOffset+(id===0?-10:10));
        api.changed();
      }else if(action==='practice'&&!run){
        state.group=0;
        selected=0;
        side=0;
        result=null;
        api.changed();
      }
      else if(action==='choose'&&Number.isInteger(id)&&!run){
        const track=groupFor(id);
        if(track<0||!open(id,groups[track]))return;
        const changed=state.group!==track;
        state.group=track;
        selected=id;
        result=null;
        api.tell('');
        if(changed)api.changed();
        else api.refresh();
      }
      else if((action==='start'&&!run||action==='replay'&&(run||result)&&side!==2)&&!calibration){
        if(run)stopSong(run);
        run={started:performance.now()+3000,offset:-3000,paused:false,checked:chart().notes.map(()=>false),
          points:0,hits:0,streak:0,bestStreak:0,beat:-Infinity,feedback:'',feedbackUntil:0};
        result=null;
        api.tell('');
        if(chart().source)playSong(run,chart().source);
        else ensureAudio();
        api.refresh();
      }else if(action==='hit'&&id>=0&&id<chart().lanes)hit(id);
      else if(action==='pause'&&pause())api.refresh();
      else if(action==='resume'&&run?.paused&&!run.loading){
        run.paused=false;
        if(chart().source)playSong(run,chart().source);
        else{
          run.started=performance.now()-run.offset;
          ensureAudio();
        }
        api.refresh();
      }else if(action==='stop'&&run){
        stopSong(run);
        run=null;
        api.refresh();
      }else if(action==='sound'){
        state.muted=!state.muted;
        if(!state.muted&&!state.volume)state.volume=100;
        if(run?.gain)run.gain.gain.value=volume();
        if(!chart().source)ensureAudio();
        api.changed();
      }else if(action==='claim'){
        const received=deliver();
        api.changed(received?'На склад добавлено ярлыков: '+received:'Склад ярлыков заполнен');
      }
    }
    return {markup,live,act,key,pause,setVolume};
  }
  return {line,restore,attach,clickBoost,activateBonus};
})();
