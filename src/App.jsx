import React, { useEffect, useMemo, useRef, useState } from "react";
import RocketScene from "./components/RocketScene.jsx";
import { INITIAL_FLIGHT, stepWaterRocket } from "./physics/waterRocket.js";
import { startAmbientMusic } from "./audio/ambient.js";

const KEY = "chengcheng-water-rocket-saves-v1";
const PARTS = [
  { type: "bottleSmall", name: "小可乐瓶", group: "瓶体", icon: "🥤", note: "轻型瓶体" },
  { type: "bottleLarge", name: "大可乐瓶", group: "瓶体", icon: "🧴", note: "大容量瓶体" },
  { type: "connector", name: "连接器", group: "连接", icon: "🔗", note: "连接两段瓶体" },
  { type: "separator", name: "分离器", group: "连接", icon: "✂️", note: "分段释放结构" },
  { type: "nozzleSmall", name: "小号喷嘴", group: "喷嘴", icon: "◉", note: "细喷口" },
  { type: "nozzleMedium", name: "中号喷嘴", group: "喷嘴", icon: "◉", note: "标准喷口" },
  { type: "nozzleLarge", name: "大号喷嘴", group: "喷嘴", icon: "◉", note: "宽喷口" },
  { type: "stand", name: "火箭支架", group: "支架", icon: "⌁", note: "发射支撑架" },
  { type: "flagCN", name: "中国国旗", group: "涂装", icon: "🇨🇳", note: "主题装饰" },
  { type: "chinaAerospace", name: "中国航天标识", group: "涂装", icon: "🚀", note: "航天主题徽标" }
];
const makeId = () => {
  const secureId = globalThis.crypto?.randomUUID?.();
  return secureId || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};
const makePart = type => ({ id: makeId(), type });
const freshRocket = () => ({
  name: "我的第一枚水火箭",
  parts: ["nozzleMedium", "bottleLarge", "connector", "bottleSmall", "stand", "flagCN", "chinaAerospace"].map(makePart)
});
const readSaves = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
};

function Home({ saves, onNew, onContinue, onOpenSaves, musicOn, onMusic }) {
  return <main className="home">
    <div className="home-scene"><RocketScene mode="home" rocket={freshRocket()} /></div>
    <div className="home-shade" />
    <header className="home-top"><div className="brand"><span>🚀</span> 成成水火箭实验室</div>
      <button className={musicOn ? "music on" : "music"} onClick={onMusic}>{musicOn ? "♫ 音乐已开启" : "♫ 开启航天音乐"}</button>
    </header>
    <section className="home-copy">
      <div className="eyebrow">WATER ROCKET SIMULATOR · 0.1</div>
      <h1>设计、创造，<br /><em>然后发射。</em></h1>
      <p>从一只可乐瓶开始，亲手搭建属于自己的水火箭。<br />每一次设计，都值得被保存。</p>
      <div className="home-actions">
        <button className="primary large" onClick={onNew}>开启新游戏 <span>→</span></button>
        <button className="secondary large" disabled={!saves.length} onClick={onContinue}>继续游戏 <small>{saves.length ? saves.length + " 个存档" : "暂无存档"}</small></button>
        <button className="link-button" onClick={onOpenSaves}>火箭档案库　↗</button>
      </div>
    </section>
    <footer className="home-footer"><span>DESIGN · BUILD · LAUNCH</span><span>一座发射场 · 无限种可能</span></footer>
  </main>;
}

function Workshop({ rocket, setRocket, onBack, onSave, onNew, onLaunch, saves, onOpenSaves }) {
  const groups = ["全部", ...new Set(PARTS.map(p => p.group))];
  const [group, setGroup] = useState("全部");
  const visible = group === "全部" ? PARTS : PARTS.filter(p => p.group === group);
  const add = type => setRocket(r => ({ ...r, parts: [...r.parts, makePart(type)] }));
  const remove = id => setRocket(r => ({ ...r, parts: r.parts.filter(p => p.id !== id) }));
  const partInfo = p => PARTS.find(x => x.type === p.type) || PARTS[0];
  return <main className="workshop">
    <header className="bar"><button className="back" onClick={onBack}>← 返回</button><div><small>STAGE 01</small><strong>火箭创造工厂</strong></div>
      <div className="bar-actions"><button className="ghost" onClick={onNew}>＋ 新建</button><button className="primary" onClick={onSave}>保存火箭</button></div>
    </header>
    <div className="work-grid">
      <aside className="parts-panel panel"><div className="panel-title"><div><small>PARTS LIBRARY</small><h2>零件库</h2></div><b>{PARTS.length} 件</b></div>
        <div className="tabs">{groups.map(g => <button key={g} className={g === group ? "active" : ""} onClick={() => setGroup(g)}>{g}</button>)}</div>
        <div className="part-list">{visible.map(p => <button className="part-card" key={p.type} onClick={() => add(p.type)}>
          <span className="part-icon">{p.icon}</span><span><b>{p.name}</b><small>{p.note}</small></span><i>＋</i>
        </button>)}</div>
        <div className="panel-tip">点击零件即可添加到火箭。可在右侧组装区删除零件。</div>
      </aside>
      <section className="assembly panel">
        <div className="assembly-head"><div><small>ASSEMBLY BAY</small><h2>组装台</h2></div>
          <input aria-label="火箭名称" value={rocket.name} onChange={e => setRocket(r => ({ ...r, name: e.target.value }))} />
        </div>
        <div className="rocket-preview"><RocketScene mode="workshop" rocket={rocket} /></div>
        <div className="assembly-bottom"><span>已安装 <b>{rocket.parts.length}</b> 个部件</span><span>拖动视角 · 滚轮缩放</span></div>
        <div className="installed"><div className="installed-title">当前火箭结构 <button onClick={() => setRocket(r => ({ ...r, parts: [] }))}>清空结构</button></div>
          <div className="installed-list">{rocket.parts.map((p, i) => <div className="installed-part" key={p.id}><span>{String(i + 1).padStart(2, "0")}</span><b>{partInfo(p).name}</b><button aria-label="删除零件" onClick={() => remove(p.id)}>×</button></div>)}</div>
        </div>
      </section>
      <aside className="flight-panel panel"><div><small>MISSION CONTROL</small><h2>任务控制</h2></div>
        <div className="mission-card"><span className="mission-icon">🚀</span><b>{rocket.name || "未命名水火箭"}</b><p>完成组装后进入发射场，检查水量与压力，准备起飞。</p></div>
        <div className="spec-row"><span>部件数量</span><b>{rocket.parts.length}</b></div>
        <div className="spec-row"><span>瓶体数量</span><b>{rocket.parts.filter(p => p.type.startsWith("bottle")).length}</b></div>
        <div className="spec-row"><span>喷嘴数量</span><b>{rocket.parts.filter(p => p.type.startsWith("nozzle")).length}</b></div>
        <button className="launch-entry" onClick={onLaunch}>前往发射场 <span>↗</span></button>
        <button className="ghost full" onClick={onOpenSaves}>打开火箭档案库</button>
        <p className="fine-print">提示：保存后可从首页“继续游戏”恢复最近的设计。</p>
      </aside>
    </div>
  </main>;
}

function Launch({ rocket, flight, setFlight, onBack, onStart, onRestart, night, setNight }) {
  const pressure = Math.max(0, Math.min(100, flight.pressure / 5.5 * 100));
  return <main className="launch-screen">
    <div className="launch-world"><RocketScene mode="launch" rocket={rocket} flight={flight} night={night} /></div>
    <header className="launch-top"><button className="back dark" onClick={onBack}>← 返回组装台</button><div><small>LAUNCH COMPLEX 01</small><strong>水火箭发射基地</strong></div>
      <button className="day-toggle" onClick={() => setNight(v => !v)}>{night ? "☾ 夜间" : "☀ 白天"}</button>
    </header>
    <div className="launch-hud">
      <div className="hud-title"><span>MISSION CONTROL</span><b>{rocket.name}</b></div>
      <div className="metrics"><div><small>高度</small><b>{flight.altitude.toFixed(1)} <i>m</i></b></div><div><small>速度</small><b>{flight.speed.toFixed(1)} <i>m/s</i></b></div><div><small>最高高度</small><b>{flight.maxAltitude.toFixed(1)} <i>m</i></b></div></div>
      <div className="gauge"><div><span>压力</span><b>{flight.pressure.toFixed(2)} bar</b></div><div className="track"><i style={{ width: pressure + "%" }} /></div></div>
      <div className="gauge"><div><span>剩余水量</span><b>{flight.water.toFixed(0)}%</b></div><div className="track water"><i style={{ width: flight.water + "%" }} /></div></div>
      <div className="hud-status">{flight.active ? (flight.paused ? "已暂停" : "火箭飞行中") : flight.finished ? "本次飞行结束" : "发射准备就绪"}</div>
    </div>
    <div className="launch-controls">
      <div className="direction"><small>方向控制</small><button onClick={() => setFlight(f => ({ ...f, pitch: Math.max(-30, f.pitch - 5) }))}>↶</button><b>{flight.pitch}°</b><button onClick={() => setFlight(f => ({ ...f, pitch: Math.min(30, f.pitch + 5) }))}>↷</button></div>
      {!flight.active && !flight.finished && <button className="launch-now" onClick={onStart}>立即发射　↗</button>}
      {flight.active && <button className="secondary" onClick={() => setFlight(f => ({ ...f, paused: !f.paused }))}>{flight.paused ? "继续飞行" : "暂停飞行"}</button>}
      {flight.finished && <button className="launch-now" onClick={onRestart}>再次发射　↻</button>}
    </div>
    <div className="launch-caption">水量与压力为教育性模拟参数，并非现实压力容器的设计数据。</div>
  </main>;
}

function Saves({ saves, onClose, onLoad, onDelete }) {
  return <div className="modal-backdrop" onClick={onClose}><section className="save-modal" onClick={e => e.stopPropagation()}>
    <div className="modal-head"><div><small>ROCKET ARCHIVE</small><h2>火箭档案库</h2></div><button onClick={onClose}>×</button></div>
    {!saves.length ? <div className="empty">还没有保存的火箭。去创造工厂搭建第一枚吧。</div> : saves.map(s => <div className="save-row" key={s.id}>
      <div><b>🚀 {s.name}</b><small>{new Date(s.updatedAt).toLocaleString()} · {s.parts.length} 个部件</small></div>
      <button className="small-button" onClick={() => onLoad(s)}>读取</button><button className="small-button danger" onClick={() => onDelete(s.id)}>删除</button>
    </div>)}
  </section></div>;
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [rocket, setRocket] = useState(freshRocket);
  const [saves, setSaves] = useState(readSaves);
  const [flight, setFlight] = useState(INITIAL_FLIGHT);
  const [night, setNight] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const musicStop = useRef(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(saves)); }, [saves]);
  useEffect(() => () => { if (musicStop.current) musicStop.current(); }, []);
  useEffect(() => {
    if (!flight.active || flight.paused) return;
    const timer = window.setInterval(() => setFlight(f => stepWaterRocket(f, 0.05)), 50);
    return () => window.clearInterval(timer);
  }, [flight.active, flight.paused]);

  const orderedSaves = useMemo(() => [...saves].sort((a, b) => b.updatedAt - a.updatedAt), [saves]);
  const newGame = () => { setRocket(freshRocket()); setFlight(INITIAL_FLIGHT); setScreen("workshop"); };
  const continueGame = () => {
    if (orderedSaves[0]) { setRocket({ name: orderedSaves[0].name, parts: orderedSaves[0].parts }); setScreen("workshop"); }
  };
  const saveRocket = () => {
    const record = { id: Date.now().toString(), name: rocket.name.trim() || "未命名水火箭", parts: rocket.parts, updatedAt: Date.now() };
    setSaves(prev => [record, ...prev.filter(s => s.id !== record.id)]);
    window.alert("火箭设计已保存！");
  };
  const loadSave = s => { setRocket({ name: s.name, parts: s.parts }); setFlight(INITIAL_FLIGHT); setShowSaves(false); setScreen("workshop"); };
  const deleteSave = id => setSaves(prev => prev.filter(s => s.id !== id));
  const toggleMusic = () => {
    if (musicOn) { if (musicStop.current) musicStop.current(); musicStop.current = null; setMusicOn(false); }
    else { musicStop.current = startAmbientMusic(); setMusicOn(true); }
  };
  const enterLaunch = () => { setFlight(INITIAL_FLIGHT); setScreen("launch"); };
  const startFlight = () => setFlight({ ...INITIAL_FLIGHT, active: true, pressure: 5.5, water: 100 });
  const restartFlight = () => setFlight({ ...INITIAL_FLIGHT, active: true, pressure: 5.5, water: 100 });

  return <div className="app-shell">
    {screen === "home" && <Home saves={orderedSaves} onNew={newGame} onContinue={continueGame} onOpenSaves={() => setShowSaves(true)} musicOn={musicOn} onMusic={toggleMusic} />}
    {screen === "workshop" && <Workshop rocket={rocket} setRocket={setRocket} onBack={() => setScreen("home")} onSave={saveRocket} onNew={newGame} onLaunch={enterLaunch} saves={orderedSaves} onOpenSaves={() => setShowSaves(true)} />}
    {screen === "launch" && <Launch rocket={rocket} flight={flight} setFlight={setFlight} onBack={() => setScreen("workshop")} onStart={startFlight} onRestart={restartFlight} night={night} setNight={setNight} />}
    {showSaves && <Saves saves={orderedSaves} onClose={() => setShowSaves(false)} onLoad={loadSave} onDelete={deleteSave} />}
  </div>;
}
