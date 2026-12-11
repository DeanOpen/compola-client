(() => {
  if (window.__compolaConsole) return; window.__compolaConsole = true;
  const post = (lvl, a) => { try { window.__compolaMH.zlog.postMessage(lvl + ' ' + a.map(x => { try { return typeof x === 'string' ? x : (x instanceof Error ? x.message + ' | ' + (x.stack || '').split('\n').slice(0, 3).join(' < ') : JSON.stringify(x)); } catch { return String(x); } }).join(' ').slice(0, 1200)); } catch {} };
  for (const lvl of ['log','warn','error','info']) { const o = console[lvl]; console[lvl] = (...a) => { post('[' + lvl + ']', a); return o.apply(console, a); }; }
  addEventListener('error', e => post('[uncaught]', [e.message + ' @ ' + e.filename + ':' + e.lineno + ':' + e.colno]));
  addEventListener('unhandledrejection', e => post('[unhandled]', [e.reason instanceof Error ? e.reason : (() => { try { const j = JSON.stringify(e.reason, (k, v) => typeof v === 'string' && v.length > 60 ? v.slice(0, 60) + '…' : v); return j && j !== '{}' ? j.slice(0, 400) : String(e.reason); } catch { return String(e.reason); } })()]));

  // Zalo's own logger (`zsymb(level, line, [message, id], …extra)`, patched in by host/patches.rs) normally writes
  // to Zalo's log files only. Its sign-in and session lines (renewal, refresh token, kick-out, sign-out…) are
  // forwarded here, with anything token-like masked, at most 120 a minute.
  const SESSION = /session|renew|refresh|token|log ?out|sign ?out|kick|relaunch|authen|login|zpw|cookie|expire|secure ?local|imei|trust|102/i;
  const mask = s => String(s).replace(/[A-Za-z0-9+\/=_\-.]{24,}/g, '<…>');
  const brief = x => { try { if (x instanceof Error) return (x.name || 'Error') + ': ' + x.message; if (x && typeof x === 'object') return JSON.stringify(x).slice(0, 160); return String(x).slice(0, 160); } catch { return '?'; } };
  let budget = 120, since = Date.now();
  window.__compolaZsymb = (lv, ln, args) => {
    try {
      const head = args && args[0];
      const msg = Array.isArray(head) ? String(head[0]) : typeof head === 'string' ? head : '';
      if (!msg || !SESSION.test(msg)) return;
      const now = Date.now();
      if (now - since > 60000) { since = now; budget = 120; }
      if (budget-- <= 0) return;
      const extra = Array.prototype.slice.call(args, 1).map(brief).join(' ');
      post('[zlog]', [mask(lv + ' ' + ln + ' ' + msg + (extra ? ' | ' + extra : ''))]);
    } catch {}
  };
})();
