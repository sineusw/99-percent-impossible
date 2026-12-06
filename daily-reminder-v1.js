// 99% IMPOSSIBLE — daily challenge reminder (iPhone only).
// Asks for notification permission once, right after the player clears their first daily goal,
// then keeps exactly one local reminder scheduled: tonight if today's goals are unfinished,
// otherwise tomorrow evening when the new challenges go live. No network, no tracking.
(function () {
  'use strict';
  const ID = 9901, KEY = 'n99-daily-progress-v1', ASKED = 'n99-reminder-asked-v1';
  const cap = window.Capacitor;
  const LN = cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins && cap.Plugins.LocalNotifications;
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const TONIGHT = ['Your daily challenges die at midnight. Petty is betting you quit.', 'Three tests left today. Prove Petty wrong. Or don\'t. He expects that.'];
  const TOMORROW = ['New daily challenges are live. Petty already thinks you\'ll fail.', 'Fresh shot today. Same Petty. Lower expectations.'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function doneToday(now) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      return s && s.day === dayKey(now) && Array.isArray(s.done) ? s.done.length : 0;
    } catch { return 0; }
  }

  // Exposed for tests: decides when the next reminder fires and what it says.
  function plan(now, done) {
    const tonight = new Date(now); tonight.setHours(19, 0, 0, 0);
    if (done < 3 && now < tonight) return { at: tonight, body: pick(TONIGHT) };
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(18, 0, 0, 0);
    return { at: tomorrow, body: pick(TOMORROW) };
  }
  window.n99ReminderPlan = plan;
  if (!LN) return;

  async function permitted() {
    try { const p = await LN.checkPermissions(); return p && p.display === 'granted'; } catch { return false; }
  }

  async function reschedule() {
    if (!(await permitted())) return;
    const now = new Date(), next = plan(now, doneToday(now));
    try {
      await LN.cancel({ notifications: [{ id: ID }] });
      await LN.schedule({ notifications: [{ id: ID, title: '99% IMPOSSIBLE', body: next.body, schedule: { at: next.at, allowWhileIdle: true } }] });
    } catch { /* never block gameplay */ }
  }

  async function askOnce() {
    let asked = false;
    try { asked = localStorage.getItem(ASKED) === '1'; localStorage.setItem(ASKED, '1'); } catch {}
    if (asked) return;
    try { await LN.requestPermissions(); } catch {}
    reschedule();
  }

  window.addEventListener('n99:daily-goal', () => { askOnce(); reschedule(); });
  window.addEventListener('n99:result', () => setTimeout(reschedule, 50));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reschedule(); });
  reschedule();
})();
