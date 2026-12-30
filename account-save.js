'use strict';

const GiftSave = (() => {
  const waitBetweenSaves = 5000;

  function stored(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
  function parse(value) {
    try { return JSON.parse(value); } catch { return null; }
  }

  function lockGuestSave(key) {
    if (!navigator.locks) return Promise.resolve(true);
    return new Promise(resolve => {
      navigator.locks.request(key + '-guest-writer', {ifAvailable:true}, lock => {
        resolve(Boolean(lock));
        if (!lock) return;
        window.addEventListener('pageshow', event => {
          if (event.persisted) location.reload();
        });
        return new Promise(release => window.addEventListener('pagehide', () => release(), {once:true}));
      }).catch(() => resolve(true));
    });
  }

  async function connect(key, notify) {
    const resetKey = key + '-reset';
    const guestRaw = stored(key);
    const guestGeneration = stored(resetKey) || '';
    const guest = parse(guestRaw);
    const legacy = (guest?.generation || '') === guestGeneration ? guest : null;
    const lastAccountKey = key + '-last-account';
    let viewer, guestSession = false;
    try {
      const response = await WorkshopHost.request('save', {cache: 'no-store', signal: AbortSignal.timeout(5000)});
      if (response.ok) viewer = await response.json();
      guestSession = response.status === 401;
    } catch {}
    if (!viewer?.account || !Number.isSafeInteger(viewer.revision)) {
      if (!guestSession) {
        const lastAccount = stored(lastAccountKey);
        const recoveryKey = key + '-account-' + lastAccount;
        const cached = lastAccount ? parse(stored(recoveryKey)) : null;
        return {
          online: false, unavailable: true,
          backup: () => lastAccount ? parse(stored(recoveryKey + '-backup')) || cached?.save : legacy
        };
      }
      if (!(await lockGuestSave(key))) {
        return {online:false, unavailable:true, reason:'guest-tab', backup:()=>parse(stored(key))};
      }
      let raw = stored(key);
      const generation = stored(resetKey) || '';
      const snapshot = parse(raw);
      function saveGuest(state) {
        if ((stored(resetKey) || '') !== generation || stored(key) !== raw) return false;
        const next = JSON.stringify(state);
        if (!write(key, next)) return false;
        raw = next;
        return true;
      }
      return {
        online: false, snapshot:(snapshot?.generation || '') === generation ? snapshot : null, generation,
        backup: () => parse(stored(key)),
        save: saveGuest,
        reset: async state => {
          const previous = raw;
          if (!saveGuest(state)) return false;
          if (write(resetKey, state.generation)) return true;
          if (write(key, previous)) raw = previous;
          return false;
        },
        flush: async () => true,
        wasReset: event => event.key === resetKey && (event.newValue || '') !== generation
      };
    }

    const {account, save: remote} = viewer;
    const accountKey = key + '-account-' + account;
    const backupKey = accountKey + '-backup';
    write(lastAccountKey, account);
    let revision = viewer.revision;
    const cached = parse(stored(accountKey));
    const recovered = cached?.revision === revision && cached.pending &&
      (!remote || cached.save?.generation === (remote.generation || '')) ? cached.save : null;
    const importGuest = !remote && !recovered && legacy && Array.isArray(legacy.owned);
    const snapshot = recovered || remote || (importGuest ? legacy : null);
    const previousBackup = parse(stored(backupKey));
    if (cached?.pending && cached.save && !recovered && (!previousBackup || cached.save.savedAt > previousBackup.savedAt)) {
      write(backupKey, JSON.stringify(cached.save));
    }
    if (snapshot) write(accountKey, JSON.stringify({revision, save: snapshot, pending: Boolean(recovered || importGuest), importing: Boolean(importGuest || recovered && cached.importing)}));
    let importing = Boolean(importGuest || (recovered && cached.importing && legacy));
    let dirty = null, inFlight = null, timer = null, conflict = false, resetting = false;

    let cacheAvailable = true;
    function cache(save, pending) {
      cacheAvailable = write(accountKey, JSON.stringify({revision, save, pending, importing}));
    }
    function schedule() {
      if (timer || inFlight || conflict || resetting || !dirty) return;
      timer = setTimeout(() => {
        timer = null;
        void flush();
      }, waitBetweenSaves);
    }
    async function push(save, resetRanking = false) {
      try {
        const body = JSON.stringify({account, revision, save, ...(resetRanking ? {resetRanking} : {})});
        const response = await WorkshopHost.request('save', {
          method: 'PUT', headers: {'Content-Type': 'application/json'}, body,
          keepalive: new TextEncoder().encode(body).length < 60 * 1024,
          signal: AbortSignal.timeout(8000)
        });
        if (response.status === 409 || response.status === 401) {
          conflict = true;
          write(backupKey, JSON.stringify(dirty || save));
          notify(response.status === 401 ? 'sign-in' : 'conflict');
          return false;
        }
        if (!response.ok) throw new Error('Save failed');
        const result = await response.json();
        if (result.revision !== revision + 1) throw new Error('Unexpected save revision');
        revision = result.revision;
        if (importing && stored(key) === guestRaw) write(key, null);
        importing = false;
        notify(dirty && dirty !== save ? 'syncing' : 'saved');
        return true;
      } catch {
        notify(cacheAvailable?'retrying':'unsaved');
        return false;
      }
    }
    async function flush() {
      clearTimeout(timer);
      timer = null;
      while (inFlight) {
        if (!(await inFlight)) return false;
      }
      if (conflict || resetting) return false;
      if (!dirty) return true;

      const pending = dirty;
      inFlight = (async () => {
        const saved = await push(pending);
        if (saved && dirty === pending) dirty = null;
        if (!conflict) cache(dirty || pending, Boolean(dirty));
        return saved;
      })();
      try {
        return await inFlight;
      } finally {
        inFlight = null;
        schedule();
      }
    }
    function save(state) {
      if (resetting) return;
      if (conflict) {
        write(backupKey, JSON.stringify(state));
        return;
      }
      const firstDirty=!dirty;
      dirty = state;
      cache(state, true);
      if(!cacheAvailable)notify('unsaved');
      else if(firstDirty)notify('syncing');
      schedule();
    }
    async function reset(state, {resetRanking = false} = {}) {
      if (conflict) return false;
      resetting = true;
      clearTimeout(timer);
      timer = null;
      try {
        if (inFlight) await inFlight;
        if (conflict || !(await push(state, resetRanking))) return false;
        dirty = null;
        cache(state, false);
        write(backupKey, null);
        return true;
      } finally {
        resetting = false;
        schedule();
      }
    }
    async function donate(input, state) {
      save(state);
      if(!(await flush()))return {error:conflict?'newer_save':'unsynced'};
      clearTimeout(timer);
      timer=null;
      const body=JSON.stringify({...input,account,revision});
      for(let attempt=0;attempt<2;attempt++){
        try{
          const response=await WorkshopHost.request('tree',{
            method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(6500)
          });
          const result=await response.json();
          if(response.status>=500)continue;
          const accountChanged=result.error==='account_changed'||response.status===401;
          if(!response.ok&&!accountChanged&&result.error!=='newer_save')return result;
          if(accountChanged||result.error==='newer_save'){
            conflict=true;
            notify(accountChanged?'sign-in':'conflict');
            return {error:accountChanged?'sign_in_required':'newer_save'};
          }
          if(result.revision!==revision+1||result.amount!==Number(input.amount)||
            (input.source==='kit'?(!Number.isSafeInteger(result.kits)||result.kits<0):result.kits!==null))break;
          if(input.source==='kit')state.winter.crates[3]=result.kits;
          revision=result.revision;
          cache(state,false);
          notify('saved');
          return result;
        }catch{}
      }
      // A lost response can still mean the debit committed. Read the server save before writing again.
      conflict=true;
      notify('conflict');
      return {error:'receipt_unknown'};
    }
    return {
      online: true, profile:viewer.profile, snapshot, generation: snapshot?.generation || '',
      backup: () => parse(stored(backupKey)), save, reset, flush, donate,
      pending: Boolean(recovered || importGuest),
      wasReset: event => {
        if (event.key !== accountKey) return false;
        const generation = parse(event.newValue)?.save?.generation;
        return Boolean(generation && generation !== (snapshot?.generation || ''));
      }
    };
  }
  return {connect};
})();
