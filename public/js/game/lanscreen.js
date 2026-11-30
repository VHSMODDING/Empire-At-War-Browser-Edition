// The LAN screen of the desktop app, the same on macOS and Windows: the games open on the local network,
// who is on it, a chat, and what the network looks like from here. The app's own server (src-tauri/src/lan.rs)
// finds the other apps by broadcast and hosts the games, so no internet is needed.
import { lanInfo, Hall } from '../net.js';

const CSS = `
.lan-screen{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;gap:18px;padding:28px 34px;box-sizing:border-box;
  color:#d7e6f5;font:14px/1.45 'Eurostile','Bank Gothic','Segoe UI',Arial,sans-serif;
  background:radial-gradient(ellipse at 20% 0%,rgba(40,90,150,.35),transparent 55%),radial-gradient(ellipse at 90% 100%,rgba(255,200,90,.10),transparent 50%),rgba(2,6,12,.94);
  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:lan-in .25s ease-out}
.lan-screen[hidden]{display:none}
@keyframes lan-in{from{opacity:0;transform:scale(.99)}to{opacity:1;transform:none}}
.lan-screen *{box-sizing:border-box}
.lan-head{display:flex;align-items:center;gap:18px}
.lan-head h1{margin:0;font-size:26px;letter-spacing:.18em;text-transform:uppercase;color:#ffd76a;font-weight:600;text-shadow:0 0 18px rgba(255,215,106,.25)}
.lan-head .sub{color:#7f95ab;letter-spacing:.06em}
.lan-head .grow{flex:1}
.lan-status{display:flex;align-items:center;gap:8px;padding:6px 14px;border:1px solid #2b4a66;border-radius:999px;background:rgba(6,14,24,.7);font-size:13px}
.lan-dot{width:9px;height:9px;border-radius:50%;background:#7f95ab;box-shadow:0 0 0 0 currentColor}
.lan-dot.ok{background:#6be675;color:rgba(107,230,117,.6);animation:lan-pulse 2s infinite}
.lan-dot.bad{background:#ff6b5e}
.lan-dot.wait{background:#ffd76a}
@keyframes lan-pulse{0%{box-shadow:0 0 0 0 currentColor}70%{box-shadow:0 0 0 8px transparent}100%{box-shadow:0 0 0 0 transparent}}
.lan-body{flex:1;min-height:0;display:grid;grid-template-columns:280px 1fr 300px;gap:18px}
.lan-panel{display:flex;flex-direction:column;min-height:0;border:1px solid #2b4a66;border-radius:10px;background:linear-gradient(180deg,rgba(10,22,38,.85),rgba(6,14,24,.85));
  box-shadow:inset 0 1px 0 rgba(120,180,255,.08),0 10px 30px rgba(0,0,0,.35);overflow:hidden}
.lan-panel h2{margin:0;padding:12px 16px;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#4fb3ff;border-bottom:1px solid #1b3249;display:flex;align-items:center;gap:8px}
.lan-panel h2 .n{margin-left:auto;color:#7f95ab;letter-spacing:.05em}
.lan-pad{padding:14px 16px;display:flex;flex-direction:column;gap:12px;overflow:auto}
.lan-label{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#7f95ab}
.lan-input{width:100%;padding:9px 11px;border-radius:6px;border:1px solid #2b4a66;background:rgba(0,0,0,.45);color:#d7e6f5;font:inherit;outline:none}
.lan-input:focus{border-color:#4fb3ff;box-shadow:0 0 0 3px rgba(79,179,255,.18)}
.lan-row{display:flex;gap:8px;align-items:center}
.lan-btn{appearance:none;border:1px solid #2b4a66;border-radius:6px;padding:10px 16px;background:rgba(20,40,64,.85);color:#d7e6f5;font:inherit;
  letter-spacing:.1em;text-transform:uppercase;font-size:12px;cursor:pointer;transition:background .15s,border-color .15s,transform .05s;white-space:nowrap}
.lan-btn:hover{border-color:#4fb3ff;background:rgba(30,64,100,.9)}
.lan-btn:active{transform:translateY(1px)}
.lan-btn:disabled{opacity:.4;cursor:default;border-color:#2b4a66;background:rgba(20,40,64,.6)}
.lan-btn.primary{background:linear-gradient(180deg,#e9bf4f,#b8891f);border-color:#ffd76a;color:#1a1204;font-weight:700}
.lan-btn.primary:hover{background:linear-gradient(180deg,#ffd76a,#cf9d2c)}
.lan-btn.big{padding:14px 22px;font-size:14px}
.lan-chip{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border-radius:999px;border:1px solid #2b4a66;font-size:11px;color:#9fb6cc;background:rgba(0,0,0,.3)}
.lan-chip.gold{border-color:rgba(255,215,106,.5);color:#ffd76a}
.lan-chip.bad{border-color:rgba(255,107,94,.5);color:#ff8b80}
.lan-chip.good{border-color:rgba(107,230,117,.45);color:#8af093}
.lan-addr{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;color:#d7e6f5}
.lan-kv{display:flex;justify-content:space-between;gap:8px;font-size:13px}
.lan-kv span:first-child{color:#7f95ab}
.lan-games{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
.lan-game{display:grid;grid-template-columns:44px 1fr auto;gap:14px;align-items:center;padding:12px 14px;border:1px solid #1f3a55;border-radius:8px;
  background:linear-gradient(90deg,rgba(20,44,72,.55),rgba(8,18,30,.55));transition:border-color .15s,transform .15s}
.lan-game:hover{border-color:#4fb3ff;transform:translateX(2px)}
.lan-game.mine{border-color:rgba(255,215,106,.35)}
.lan-game .ico{width:44px;height:44px;border-radius:8px;display:grid;place-items:center;background:rgba(79,179,255,.12);color:#4fb3ff;font-size:20px}
.lan-game .t{font-size:16px;color:#fff;letter-spacing:.03em}
.lan-game .m{color:#9fb6cc;font-size:12px;display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.lan-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#7f95ab;text-align:center;padding:30px}
.lan-radar{width:120px;height:120px;border-radius:50%;border:1px solid #2b4a66;position:relative;overflow:hidden;
  background:repeating-radial-gradient(circle,transparent 0 18px,rgba(79,179,255,.12) 19px 20px)}
.lan-radar::after{content:'';position:absolute;inset:0;background:conic-gradient(from 0deg,rgba(79,179,255,.45),transparent 25%);animation:lan-spin 2.4s linear infinite}
@keyframes lan-spin{to{transform:rotate(360deg)}}
.lan-actions{display:flex;gap:10px;align-items:center;padding:14px;border-top:1px solid #1b3249;flex-wrap:wrap}
.lan-actions .grow{flex:1}
.lan-people{list-style:none;margin:0;padding:8px 10px;display:flex;flex-direction:column;gap:4px;max-height:40%;overflow:auto;border-bottom:1px solid #1b3249}
.lan-people li{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.03)}
.lan-people li .os{margin-left:auto}
.lan-chat{flex:1;overflow:auto;padding:10px 14px;display:flex;flex-direction:column;gap:4px;font-size:13px}
.lan-chat .w{color:#ffd76a}
.lan-chat .sys{color:#7f95ab;font-style:italic}
.lan-chat-in{padding:10px;border-top:1px solid #1b3249}
.lan-msg{padding:10px 14px;border-radius:8px;font-size:13px;border:1px solid}
.lan-msg.err{border-color:rgba(255,107,94,.5);background:rgba(255,107,94,.08);color:#ffb3ab}
.lan-msg.info{border-color:rgba(79,179,255,.4);background:rgba(79,179,255,.08);color:#bfe0ff}
.lan-msg[hidden]{display:none}
.lan-tips{font-size:12px;color:#7f95ab;display:flex;flex-direction:column;gap:6px}
.lan-tips b{color:#d7e6f5;font-weight:600}
.lan-foot{display:flex;align-items:center;gap:12px;color:#7f95ab;font-size:12px}
.lan-foot .grow{flex:1}
@media (max-width:1100px){.lan-body{grid-template-columns:240px 1fr}.lan-body>.lan-side{display:none}}
`;

const OS = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };
const osName = p => OS[p] || p || '?';
const osIcon = p => (p === 'macos' ? '' : p === 'windows' ? '⊞' : '◆');

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

// ctx: version, data, name, storeName, describe(g), typeLabel(mode), mapName(g), hostOptions(name),
// askPassword(), newGameId(), enter({ server, gameId, host, options, password, name }), exit()
export function openLanScreen(ctx) {
  if (!document.getElementById('lan-screen-css')) {
    const st = el('style');
    st.id = 'lan-screen-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const root = el('div', 'lan-screen');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'LAN games');

  // header
  const head = el('div', 'lan-head');
  const titles = el('div');
  titles.append(
    el('h1', null, 'LAN Battle'),
    el('div', 'sub', 'Play with everyone on your local network: Mac and Windows, no internet needed')
  );
  const status = el('div', 'lan-status');
  const dot = el('span', 'lan-dot wait');
  const statusText = el('span', null, 'Starting the LAN service…');
  status.append(dot, statusText);
  head.append(titles, el('div', 'grow'), status);

  // left: this machine
  const left = el('section', 'lan-panel');
  left.append(el('h2', null, 'Your machine'));
  const lp = el('div', 'lan-pad');
  const nameBox = el('input', 'lan-input');
  nameBox.maxLength = 24;
  nameBox.value = ctx.name;
  nameBox.spellcheck = false;
  const nameWrap = el('div');
  nameWrap.append(el('div', 'lan-label', 'Player name'), nameBox);
  const machine = el('div');
  machine.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  const addrBox = el('div');
  addrBox.style.cssText = 'display:flex;flex-direction:column;gap:4px';
  const addrWrap = el('div');
  addrWrap.append(el('div', 'lan-label', 'Your address on the network'), addrBox);
  const joinWrap = el('div');
  const ipBox = el('input', 'lan-input');
  ipBox.placeholder = '192.168.1.20';
  ipBox.spellcheck = false;
  const ipBtn = el('button', 'lan-btn', 'Connect');
  const ipRow = el('div', 'lan-row');
  ipRow.append(ipBox, ipBtn);
  joinWrap.append(el('div', 'lan-label', 'Join by address'), ipRow);
  const tips = el('div', 'lan-tips');
  const tip = (b, t) => {
    const d = el('div');
    d.append(el('b', null, b), document.createTextNode(' ' + t));
    tips.appendChild(d);
  };
  tip('Same network.', 'Every player must be on the same Wi-Fi or wired network.');
  tip(
    'Firewall.',
    'When the system asks, allow the app to accept incoming connections (macOS) or to communicate on private networks (Windows).'
  );
  tip('Not listed?', "Some Wi-Fi networks block discovery: type the host's address above.");
  lp.append(nameWrap, machine, addrWrap, joinWrap, tips);
  left.append(lp);

  // centre: games
  const mid = el('section', 'lan-panel');
  const gamesTitle = el('h2', null, 'Games on the network');
  const gamesCount = el('span', 'n', '');
  gamesTitle.appendChild(gamesCount);
  const msg = el('div', 'lan-msg err');
  msg.hidden = true;
  msg.style.margin = '14px 14px 0';
  const list = el('div', 'lan-games');
  const actions = el('div', 'lan-actions');
  const hostBtn = el('button', 'lan-btn primary big', 'Host a game');
  const backBtn = el('button', 'lan-btn', 'Back');
  actions.append(backBtn, el('div', 'grow'), hostBtn);
  mid.append(gamesTitle, msg, list, actions);

  // right: players and chat
  const right = el('section', 'lan-panel lan-side');
  const peopleTitle = el('h2', null, 'On the network');
  const peopleCount = el('span', 'n', '');
  peopleTitle.appendChild(peopleCount);
  const people = el('ul', 'lan-people');
  const chat = el('div', 'lan-chat');
  const chatIn = el('div', 'lan-chat-in');
  const chatBox = el('input', 'lan-input');
  chatBox.placeholder = 'Say something to the network…';
  chatBox.maxLength = 200;
  chatIn.appendChild(chatBox);
  right.append(peopleTitle, people, el('h2', null, 'Chat'), chat, chatIn);

  const body = el('div', 'lan-body');
  body.append(left, mid, right);
  const foot = el('div', 'lan-foot');
  const footText = el('span', null, '');
  foot.append(footText, el('div', 'grow'), el('span', null, 'Esc: back'));
  root.append(head, body, foot);
  document.body.appendChild(root);

  let closed = false,
    busy = false,
    info = null,
    manual = [],
    shownSig = '';
  const myName = () => (nameBox.value.trim() || 'Player').slice(0, 24);
  const say = (text, cls = 'sys', who = null) => {
    const line = el('div', cls);
    if (who) {
      line.append(el('span', 'w', who + ': '), document.createTextNode(text));
    } else line.textContent = text;
    chat.appendChild(line);
    while (chat.children.length > 150) chat.firstChild.remove();
    chat.scrollTop = chat.scrollHeight;
  };
  const show = (text, kind = 'err') => {
    msg.className = 'lan-msg ' + kind;
    msg.textContent = text;
    msg.hidden = !text;
  };

  const hall = new Hall(myName(), { lan: true });
  hall.on('chat', (who, text) => say(text, '', who));
  hall.on('players', () => {});
  say('Welcome to the LAN lobby. Games hosted on this network show up here by themselves.');

  nameBox.addEventListener('change', () => {
    ctx.storeName(myName());
    hall.rename(myName());
  });
  chatBox.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key !== 'Enter') return;
    const t = chatBox.value.trim();
    chatBox.value = '';
    if (t) hall.say(t);
  });

  const compatible = g => g.version === ctx.version && g.mod === ctx.data;
  const card = g => {
    const c = el('div', 'lan-game' + (g.mine ? ' mine' : ''));
    const ico = el('div', 'ico', g.mode === 'land' ? '⛰' : g.mode === 'galactic' ? '✦' : '✧');
    const info = el('div');
    const t = el('div', 't', (g.locked ? '🔒 ' : '') + (g.name || 'Game'));
    const m = el('div', 'm');
    m.append(
      el('span', 'lan-chip gold', `${g.players ?? '?'}/${g.slots ?? '?'} players`),
      el('span', 'lan-chip', ctx.typeLabel(g.mode)),
      el('span', 'lan-chip', ctx.mapName(g)),
      el('span', 'lan-chip', `${osIcon(g.platform)} ${g.host || '?'} · ${osName(g.platform)}`),
      el('span', 'lan-chip lan-addr', g.mine ? 'this machine' : `${g.addr}`)
    );
    if (!compatible(g)) m.append(el('span', 'lan-chip bad', 'other version or game data'));
    else m.append(el('span', 'lan-chip good', 'compatible'));
    info.append(t, m);
    c.title = ctx.describe(g).join('\n');
    const b = el('button', 'lan-btn' + (g.mine ? '' : ' primary'), g.mine ? 'Yours' : 'Join');
    b.disabled = !!g.mine || !compatible(g) || (g.players >= g.slots && g.slots > 0);
    if (!b.disabled) {
      b.onclick = () => join(g);
      c.ondblclick = () => join(g);
    }
    c.append(ico, info, b);
    return c;
  };

  const render = () => {
    if (!info) return;
    const games = [...info.games];
    for (const extra of manual) for (const g of extra.games) if (!games.some(x => x.id === g.id)) games.push(g);
    const sig = JSON.stringify([games.map(g => [g.id, g.name, g.players, g.slots, g.map, g.mode, g.locked, g.addr]), info.peers.length]);
    if (sig === shownSig) return;
    shownSig = sig;
    gamesCount.textContent = games.length ? String(games.length) : '';
    list.replaceChildren();
    if (!games.length) {
      const e = el('div', 'lan-empty');
      e.append(
        el('div', 'lan-radar'),
        el(
          'div',
          null,
          info.peers.length
            ? `${info.peers.length} other app${info.peers.length > 1 ? 's' : ''} on the network, no game open yet.`
            : 'Searching the network…'
        ),
        el('div', null, 'Host a game, or wait for one to appear.')
      );
      list.appendChild(e);
    } else
      for (const g of games.sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || String(a.name).localeCompare(b.name)))
        list.appendChild(card(g));
    people.replaceChildren();
    const me = el('li');
    me.append(el('span', null, '★ ' + myName()), el('span', 'lan-chip os', `${osIcon(info.platform)} ${osName(info.platform)}`));
    people.appendChild(me);
    for (const p of info.peers) {
      const li = el('li');
      li.append(el('span', null, p.name || 'Player'), el('span', 'lan-chip os', `${osIcon(p.platform)} ${osName(p.platform)}`));
      li.title = `${p.addr}:${p.port}  ·  version ${p.version}`;
      people.appendChild(li);
    }
    peopleCount.textContent = String(info.peers.length + 1);
  };

  const renderMachine = () => {
    machine.replaceChildren();
    const kv = (k, v) => {
      const d = el('div', 'lan-kv');
      d.append(el('span', null, k), el('span', null, v));
      machine.appendChild(d);
    };
    kv('System', `${osIcon(info.platform)} ${osName(info.platform)}`);
    kv('App version', info.version || '?');
    kv('LAN port', info.port ? String(info.port) : 'closed');
    addrBox.replaceChildren();
    if (!info.addrs.length) addrBox.appendChild(el('div', 'lan-chip bad', 'Not connected to a network'));
    for (const a of info.addrs) {
      const r = el('div', 'lan-row');
      r.append(el('span', 'lan-addr', a.ip), el('span', 'lan-chip', a.name));
      r.title = 'Click to copy';
      r.style.cursor = 'pointer';
      r.onclick = () => navigator.clipboard?.writeText(a.ip).catch(() => {});
      addrBox.appendChild(r);
    }
  };

  let lastAddrs = '';
  const poll = async () => {
    if (closed) return;
    try {
      info = await lanInfo();
      if (!info.ok) {
        dot.className = 'lan-dot bad';
        statusText.textContent = 'LAN service not running: another program may use ports 47810-47819';
      } else if (!info.addrs.length) {
        dot.className = 'lan-dot bad';
        statusText.textContent = 'No network connection';
      } else {
        dot.className = 'lan-dot ok';
        statusText.textContent = `Online on the LAN · ${info.peers.length} other app${info.peers.length === 1 ? '' : 's'} found`;
      }
      const sig = JSON.stringify([info.addrs, info.port, info.version]);
      if (sig !== lastAddrs) {
        lastAddrs = sig;
        renderMachine();
      }
      footText.textContent = info.addrs.length ? `Others can join you at ${info.addrs.map(a => a.ip).join(' or ')}` : '';
      render();
    } catch (e) {
      dot.className = 'lan-dot bad';
      statusText.textContent = 'LAN service unavailable';
    }
    // games found by address are asked again too
    for (const m of manual) {
      fetch(`http://${m.addr}:${m.port}/info`, { cache: 'no-store' })
        .then(r => r.json())
        .then(
          j => (m.games = (j.games || []).map(g => ({ ...g, addr: m.addr, port: m.port, platform: j.platform, hostVersion: j.version })))
        )
        .catch(() => {});
    }
  };
  poll();
  const timer = setInterval(poll, 1000);

  const hidden = async fn => {
    root.hidden = true;
    try {
      return await fn();
    } finally {
      if (!closed) root.hidden = false;
    }
  };

  const enter = async (server, gameId, host, options = null, password = '') => {
    if (busy) return;
    busy = true;
    show('');
    ctx.storeName(myName());
    say(host ? 'Opening your game…' : 'Connecting to ' + server.replace(/^http:\/\//, '') + '…');
    try {
      await ctx.enter({ server, gameId, host, options, password, name: myName() });
    } catch (e) {
      show(
        (host ? 'Could not open the game: ' : 'Could not join: ') +
          (e?.message || e) +
          (host ? '' : '. Check that both machines are on the same network and that the firewall lets the app in.')
      );
    }
    busy = false;
  };

  const join = async g => {
    if (busy) return;
    let pw = '';
    if (g.locked) {
      pw = await hidden(() => ctx.askPassword());
      if (pw === null) return;
    }
    enter(`http://${g.addr}:${g.port}`, g.id, false, null, pw);
  };

  hostBtn.onclick = async () => {
    if (busy) return;
    if (!info?.port) return show('The LAN service is not running, so a game cannot be hosted here.');
    const o = await hidden(() => ctx.hostOptions(myName()));
    if (o) enter(`http://127.0.0.1:${info.port}`, ctx.newGameId(), true, o);
  };

  const byAddress = async () => {
    const raw = ipBox.value
      .trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    if (!raw) return;
    const [addr, p] = raw.split(':');
    const port = Number(p) || 47810;
    if (!/^[A-Za-z0-9.-]+$/.test(addr)) return show('That is not a network address.');
    show('Looking for the app at ' + addr + ':' + port + '…', 'info');
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 4000);
      const j = await fetch(`http://${addr}:${port}/info`, { cache: 'no-store', signal: ctl.signal }).then(r => r.json());
      clearTimeout(t);
      if (j.app !== 'swr-lan') throw new Error('not the app');
      const games = (j.games || []).map(g => ({ ...g, addr, port, platform: j.platform, hostVersion: j.version }));
      manual = manual.filter(m => m.addr !== addr).concat([{ addr, port, games }]);
      shownSig = '';
      render();
      if (!games.length)
        show(
          `${j.name || 'That player'} (${osName(j.platform)}) answered, but hosts no game yet. It will show up here once they host one.`,
          'info'
        );
      else if (games.length === 1 && compatible(games[0])) {
        show('');
        join(games[0]);
      } else show('');
    } catch {
      show(`No app answered at ${addr}:${port}. Check the address, that the app is open there, and that its firewall lets it in.`);
    }
  };
  ipBtn.onclick = byAddress;
  ipBox.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') byAddress();
  });
  nameBox.addEventListener('keydown', e => e.stopPropagation());

  const onKey = e => {
    if (e.key === 'Escape' && !root.hidden && !busy) {
      e.preventDefault();
      e.stopPropagation();
      api.close();
      ctx.exit();
    }
  };
  addEventListener('keydown', onKey, true);
  backBtn.onclick = () => {
    api.close();
    ctx.exit();
  };

  const api = {
    close() {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      removeEventListener('keydown', onKey, true);
      hall.close();
      root.remove();
    }
  };
  return api;
}
