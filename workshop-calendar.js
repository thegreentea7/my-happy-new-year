'use strict';

const WorkshopCalendar = (() => {
  const dayLength = 86400000;
  const offset = 3 * 3600000;
  const date = new Intl.DateTimeFormat('ru-RU', {
    timeZone:'Europe/Moscow', day:'numeric', month:'long'
  });
  return {
    day: (now=Date.now()) => Math.floor((now+offset)/dayLength),
    dateLabel: day => date.format(day*dayLength-offset),
    resetLabel: 'Обновляется в 00:00:00 МСК'
  };
})();
