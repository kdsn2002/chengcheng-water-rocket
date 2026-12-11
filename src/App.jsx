import React, { useEffect, useMemo, useRef, useState } from "react";
import RocketScene from "./components/RocketScene.jsx";
import {
  INITIAL_FLIGHT,
  createFlightState,
  getRocketFlightConfig,
  stepWaterRocket
} from "./physics/waterRocket.js";
import { startAmbientMusic } from "./audio/ambient.js";

const KEY = "chengcheng-water-rocket-saves-v1";
const PARTS = [
  { type: "bottleSmall", name: "小可乐瓶", group: "瓶体", icon: "🥤", note: "轻型瓶体" },
  { type: "bottleLarge", name: "大可乐瓶", group: "瓶体", icon: "🧴", note: "标准大容量瓶体" },
  { type: "connector", name: "瓶体连接器", group: "连接", icon: "🔗", note: "连接同一级的瓶体" },
  { type: "separator", name: "级间分离器", group: "连接", icon: "⏏️", note: "燃料耗尽后分离下一级" },
  { type: "nozzleSmall", name: "小号喷嘴", group: "喷嘴", icon: "◉", note: "较细水流" },
  { type: "nozzleMedium", name: "中号喷嘴", group: "喷嘴", icon: "◉", note: "标准喷口" },
  { type: "nozzleLarge", name: "大号喷嘴", group: "喷嘴", icon: "◉", note: "较宽水流" },
  { type: "stand", name: "火箭支架", group: "支架", icon: "⌁", note: "轻型地面发射架" },
  { type: "parachute", name: "回收降落伞", group: "回收系统", icon: "🪂", note: "到达最高点后自动打开" },
  { type: "fairingParachute", name: "带回收伞的整流罩", group: "回收系统", icon: "🚀", note: "包覆卫星载荷；部署时打开并释放回收伞" },
  { type: "boosterPair", name: "双侧可分离助推器", group: "助推器", icon: "🧨", note: "提供额外推力；燃料耗尽后自动抛离" },
  { type: "satelliteEarthObservation", name: "地球观测卫星", group: "卫星载荷", icon: "🛰️", note: "分离后模拟地表成像与遥感数据" },
  { type: "satelliteWeather", name: "气象卫星", group: "卫星载荷", icon: "🌦️", note: "分离后模拟云图与气象观测" },
  { type: "satelliteScience", name: "空间科学卫星", group: "卫星载荷", icon: "🔭", note: "分离后模拟空间粒子与辐射探测" },

  { type: "flagCN", name: "中国国旗", group: "国旗", icon: "🇨🇳", note: "中国" },
  { type: "flagUS", name: "美国国旗", group: "国旗", icon: "🇺🇸", note: "美国" },
  { type: "flagRU", name: "俄罗斯国旗", group: "国旗", icon: "🇷🇺", note: "俄罗斯" },
  { type: "flagFR", name: "法国国旗", group: "国旗", icon: "🇫🇷", note: "法国" },
  { type: "flagUK", name: "英国国旗", group: "国旗", icon: "🇬🇧", note: "英国" },
  { type: "flagJP", name: "日本国旗", group: "国旗", icon: "🇯🇵", note: "日本" },
  { type: "flagDE", name: "德国国旗", group: "国旗", icon: "🇩🇪", note: "德国" },
  { type: "flagIN", name: "印度国旗", group: "国旗", icon: "🇮🇳", note: "印度" },
  { type: "flagBR", name: "巴西国旗", group: "国旗", icon: "🇧🇷", note: "巴西" },
  { type: "flagKR", name: "韩国国旗", group: "国旗", icon: "🇰🇷", note: "韩国" },
  { type: "flagCA", name: "加拿大国旗", group: "国旗", icon: "🇨🇦", note: "加拿大" },
  { type: "flagAU", name: "澳大利亚国旗", group: "国旗", icon: "🇦🇺", note: "澳大利亚" },
  { type: "flagEU", name: "欧盟旗帜", group: "国旗", icon: "🇪🇺", note: "欧盟" },
  { type: "flagIT", name: "意大利国旗", group: "国旗", icon: "🇮🇹", note: "意大利" },
  { type: "flagES", name: "西班牙国旗", group: "国旗", icon: "🇪🇸", note: "西班牙" },
  { type: "flagMX", name: "墨西哥国旗", group: "国旗", icon: "🇲🇽", note: "墨西哥" },
  { type: "flagTR", name: "土耳其国旗", group: "国旗", icon: "🇹🇷", note: "土耳其" },
  { type: "flagCH", name: "瑞士国旗", group: "国旗", icon: "🇨🇭", note: "瑞士" },
  { type: "flagUA", name: "乌克兰国旗", group: "国旗", icon: "🇺🇦", note: "乌克兰" },
  { type: "flagZA", name: "南非国旗", group: "国旗", icon: "🇿🇦", note: "南非" },
  { type: "flagNZ", name: "新西兰国旗", group: "国旗", icon: "🇳🇿", note: "新西兰" },
  { type: "flagSE", name: "瑞典国旗", group: "国旗", icon: "🇸🇪", note: "瑞典" },
  { type: "flagNO", name: "挪威国旗", group: "国旗", icon: "🇳🇴", note: "挪威" },
  { type: "flagNL", name: "荷兰国旗", group: "国旗", icon: "🇳🇱", note: "荷兰" },
  { type: "flagSG", name: "新加坡国旗", group: "国旗", icon: "🇸🇬", note: "新加坡" },

  { type: "agencyCNSA", name: "中国国家航天局 CNSA", group: "航天机构", icon: "🚀", note: "中国航天主题徽章" },
  { type: "agencyCASC", name: "中国航天科技集团 CASC", group: "航天机构", icon: "🇨🇳", note: "中国航天科技集团主题标志" },
  { type: "liveryLongMarchWhite", name: "中国航天标准白色涂装", group: "涂装", icon: "🇨🇳", note: "全箭白色、蓝色环带、中国国旗与中国航天字样" },
  { type: "liveryCZ4C", name: "长征四号丙 CZ-4C", group: "涂装", icon: "🚀", note: "白色箭体、蓝紫色级间环带与红色识别标记" },
  { type: "liveryCZ5B", name: "长征五号乙 CZ-5B", group: "涂装", icon: "🚀", note: "白色芯级与双侧助推器、红色识别标记" },
  { type: "liveryCZ6", name: "长征六号 CZ-6", group: "涂装", icon: "🚀", note: "细长白色箭体与蓝色环带" },
  { type: "liveryCZ6A", name: "长征六号甲 CZ-6A", group: "涂装", icon: "🚀", note: "白色芯级与双侧助推器组合" },
  { type: "liveryCZ7", name: "长征七号 CZ-7", group: "涂装", icon: "🚀", note: "白色芯级与四周助推器风格" },
  { type: "liveryCZ7A", name: "长征七号甲 CZ-7A", group: "涂装", icon: "🚀", note: "白色三级箭体与多助推器风格" },
  { type: "agencyNASA", name: "美国 NASA", group: "航天机构", icon: "🛰️", note: "NASA 主题徽章" },
  { type: "agencyESA", name: "欧洲航天局 ESA", group: "航天机构", icon: "🌍", note: "ESA 主题徽章" },
  { type: "agencyJAXA", name: "日本宇宙航空研究开发机构", group: "航天机构", icon: "🛰️", note: "JAXA 主题徽章" },
  { type: "agencyROSCOSMOS", name: "俄罗斯国家航天集团", group: "航天机构", icon: "🌌", note: "Roscosmos 主题徽章" },
  { type: "agencyISRO", name: "印度空间研究组织 ISRO", group: "航天机构", icon: "🛰️", note: "ISRO 主题徽章" },
  { type: "agencyCSA", name: "加拿大航天局 CSA", group: "航天机构", icon: "🍁", note: "CSA 主题徽章" }
];

const makeId = () => {
  const secureId = globalThis.crypto?.randomUUID?.();
  return secureId || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};
const makePart = type => ({ id: makeId(), type });
const freshRocket = () => ({
  name: "我的第一枚水火箭",
  parts: ["nozzleMedium", "bottleLarge", "connector", "bottleSmall", "stand", "liveryLongMarchWhite", "flagCN", "agencyCNSA", "agencyCASC"].map(makePart)
});
const readSaves = () => {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

function Home({ saves, onNew, onContinue, onOpenSaves, musicOn, onMusic }) {
  return <main className="home">
    <div className="home-scene"><RocketScene mode="home" rocket={freshRocket()} /></div>
    <div className="home-shade" />
    <header className="home-top">
      <div className="brand"><span>🚀</span> 成成水火箭实验室</div>
      <button className={musicOn ? "music on" : "music"} onClick={onMusic}>
        {musicOn ? "♫ 航天配乐已开启" : "♫ 播放航天配乐"}
      </button>
    </header>
    <section className="home-copy">
      <div className="eyebrow">WATER ROCKET SIMULATOR · 0.1.2</div>
      <h1>设计、创造，<br /><em>然后发射。</em></h1>
      <p>从一只可乐瓶开始，亲手搭建属于自己的水火箭。<br />每一次设计，都值得被保存。</p>
      <div className="home-actions">
        <button className="primary large" onClick={onNew}>开启新游戏 <span>→</span></button>
        <button className="secondary large" disabled={!saves.length} onClick={onContinue}>
          继续游戏 <small>{saves.length ? saves.length + " 个存档" : "暂无存档"}</small>
        </button>
        <button className="link-button" onClick={onOpenSaves}>火箭档案库　↗</button>
      </div>
    </section>
    <footer className="home-footer"><span>DESIGN · BUILD · LAUNCH</span><span>一座发射场 · 无限种可能</span></footer>
  </main>;
}

function Workshop({ rocket, setRocket, onBack, onSave, onNew, onLaunch, onOpenSaves }) {
  const groups = ["全部", ...new Set(PARTS.map(part => part.group))];
  const [group, setGroup] = useState("全部");
  const visible = group === "全部" ? PARTS : PARTS.filter(part => part.group === group);
  const config = getRocketFlightConfig(rocket);
  const add = type => setRocket(current => ({ ...current, parts: [...current.parts, makePart(type)] }));
  const remove = id => setRocket(current => ({ ...current, parts: current.parts.filter(part => part.id !== id) }));
  const partInfo = part => PARTS.find(item => item.type === part.type) || PARTS[0];
  return <main className="workshop">
    <header className="bar">
      <button className="back" onClick={onBack}>← 返回</button>
      <div><small>STAGE 01</small><strong>火箭创造工厂</strong></div>
      <div className="bar-actions">
        <button className="ghost" onClick={onNew}>＋ 新建</button>
        <button className="primary" onClick={onSave}>保存火箭</button>
      </div>
    </header>
    <div className="work-grid">
      <aside className="parts-panel panel">
        <div className="panel-title"><div><small>PARTS LIBRARY</small><h2>零件库</h2></div><b>{PARTS.length} 件</b></div>
        <div className="tabs">{groups.map(item => <button key={item} className={item === group ? "active" : ""} onClick={() => setGroup(item)}>{item}</button>)}</div>
        <div className="part-list">{visible.map(part => <button className="part-card" key={part.type} onClick={() => add(part.type)}>
          <span className="part-icon">{part.icon}</span>
          <span><b>{part.name}</b><small>{part.note}</small></span>
          <i>＋</i>
        </button>)}</div>
        <div className="panel-tip">点击零件即可添加。连接器连接瓶体；分离器会在本级水量耗尽后触发级间分离。旗帜和徽章会作为火箭涂装。</div>
      </aside>
      <section className="assembly panel">
        <div className="assembly-head">
          <div><small>ASSEMBLY BAY</small><h2>组装台</h2></div>
          <input aria-label="火箭名称" value={rocket.name} onChange={event => setRocket(current => ({ ...current, name: event.target.value }))} />
        </div>
        <div className="rocket-preview"><RocketScene mode="workshop" rocket={rocket} /></div>
        <div className="assembly-bottom"><span>已安装 <b>{rocket.parts.length}</b> 个部件</span><span>瓶体按实际比例缩放 · 拖动旋转 · 滚轮缩放</span></div>
        <div className="installed">
          <div className="installed-title">当前火箭结构 <button onClick={() => setRocket(current => ({ ...current, parts: [] }))}>清空结构</button></div>
          <div className="installed-list">{rocket.parts.map((part,index) => <div className="installed-part" key={part.id}>
            <span>{String(index+1).padStart(2,"0")}</span><b>{partInfo(part).name}</b><button aria-label="删除零件" onClick={() => remove(part.id)}>×</button>
          </div>)}</div>
        </div>
      </section>
      <aside className="flight-panel panel">
        <div><small>MISSION CONTROL</small><h2>任务控制</h2></div>
        <div className="mission-card"><span className="mission-icon">🚀</span><b>{rocket.name || "未命名水火箭"}</b>
          <p>可组合多级箭体、双侧助推器和科学卫星。助推器燃料耗尽后自动分离；卫星达到游戏任务高度后可释放并采集模拟遥测。</p>
        </div>
        <div className="spec-row"><span>部件数量</span><b>{rocket.parts.length}</b></div>
        <div className="spec-row"><span>瓶体数量</span><b>{config.bottleCount}</b></div>
        <div className="spec-row"><span>有效级数</span><b>{config.stageCount} 级</b></div>
        <div className="spec-row"><span>降落伞</span><b>{config.hasParachute ? "已安装" : "未安装"}</b></div>
        <div className="spec-row"><span>双侧助推器</span><b>{config.boosterCount ? "已安装" : "未安装"}</b></div>
        <div className="spec-row"><span>卫星载荷</span><b>{config.satelliteType ? "已安装" : "未安装"}</b></div>
        {config.separatorCount > 0 && config.stageCount === 1 && <p className="warning-note">分离器需要至少两个瓶体才能形成多级火箭。</p>}
        <button className="launch-entry" onClick={onLaunch}>前往发射场 <span>↗</span></button>
        <button className="ghost full" onClick={onOpenSaves}>打开火箭档案库</button>
        <p className="fine-print">提示：保存后可从首页“继续游戏”恢复最近的设计。</p>
      </aside>
    </div>
  </main>;
}

function Launch({ rocket, flight, setFlight, onBack, onStart, onRestart, night, setNight }) {
  const pressure = Math.max(0, Math.min(100, flight.pressure / 5.5 * 100));
  const totalFuel = flight.stageCount > 0
    ? Math.max(0, ((flight.stageCount - flight.stage - 1) * 100 + flight.water) / flight.stageCount)
    : flight.water;
  const phaseText = {
    ready: "发射准备就绪",
    powered: "水压推进中",
    coasting: "动力关闭 · 惯性飞行",
    descending: "下降中",
    parachute: "降落伞减速中",
    landed: "着陆完成"
  }[flight.phase] || "飞行中";
  const status = flight.paused ? "已暂停" : flight.lastEvent || phaseText;

  return <main className="launch-screen">
    <div className="launch-world"><RocketScene mode="launch" rocket={rocket} flight={flight} night={night} /></div>
    <header className="launch-top">
      <button className="back dark" onClick={onBack}>← 返回组装台</button>
      <div><small>LAUNCH COMPLEX 01</small><strong>水火箭发射基地</strong></div>
      <button className="day-toggle" onClick={() => setNight(value => !value)}>{night ? "☾ 夜间" : "☀ 白天"}</button>
    </header>
    <div className="launch-hud">
      <div className="hud-title"><span>MISSION CONTROL</span><b>{rocket.name}</b></div>
      <div className="stage-line"><span>当前级数</span><b>第 {Math.min(flight.stage+1,flight.stageCount)} 级 / 共 {flight.stageCount} 级</b></div>
      <div className="metrics">
        <div><small>高度</small><b>{flight.altitude.toFixed(1)} <i>m</i></b></div>
        <div><small>速度</small><b>{flight.speed.toFixed(1)} <i>m/s</i></b></div>
        <div><small>最高高度</small><b>{flight.maxAltitude.toFixed(1)} <i>m</i></b></div>
      </div>
      <div className="gauge"><div><span>压力</span><b>{flight.pressure.toFixed(2)} bar</b></div><div className="track"><i style={{width:pressure+"%"}} /></div></div>
      <div className="gauge"><div><span>本级剩余水量</span><b>{flight.water.toFixed(0)}%</b></div><div className="track water"><i style={{width:flight.water+"%"}} /></div></div>
      <div className="gauge"><div><span>全箭剩余燃料</span><b>{totalFuel.toFixed(0)}%</b></div><div className="track total"><i style={{width:totalFuel+"%"}} /></div></div>
      {flight.boosterCount > 0 && <div className="gauge"><div><span>助推器剩余燃料</span><b>{(flight.boosterFuel || 0).toFixed(0)}%</b></div><div className="track total"><i style={{width:(flight.boosterFuel || 0)+"%"}} /></div></div>}
      <div className="environment-status">{flight.altitude >= 1000 ? "✦ 近地空间（游戏场景）" : "☁ 大气层飞行"}</div>
      <div className="hud-status">{status}</div>
      <div className="recovery-status">{flight.hasParachute ? (flight.parachuteDeployed ? "🪂 降落伞已打开" : "🪂 降落伞待命") : "未安装降落伞"}</div>
      {flight.satelliteDeployed && <div className="satellite-telemetry">
        <b>🛰️ {flight.satelliteMissionName || "科学卫星"} · 已分离</b>
        <span>任务：{flight.satelliteTask || "空间探测"}</span>
        <span>太阳能供电：{Math.round(flight.satelliteData?.solarPower || 0)}%</span>
        <span>探测进度：{Math.round(flight.satelliteData?.scanProgress || 0)}%</span>
        <span>环境温度：{Math.round(flight.satelliteData?.temperature || 0)} ℃</span>
        <span>空间辐射：{Math.round(flight.satelliteData?.radiation || 0)} μSv/h</span>
        <small>模拟遥测数据 · 非真实测量</small>
      </div>}
    </div>
    <div className="launch-controls">
      <div className="direction">
        <small>飞行方向</small>
        <button aria-label="向左调整" onClick={() => setFlight(current => ({...current,pitch:Math.max(-35,current.pitch-3)}))}>↶</button>
        <b>{flight.pitch}°</b>
        <button aria-label="向右调整" onClick={() => setFlight(current => ({...current,pitch:Math.min(35,current.pitch+3)}))}>↷</button>
      </div>
      {!flight.active && !flight.finished && <button className="launch-now" onClick={onStart}>立即发射　↗</button>}
      {flight.active && <button className="secondary" onClick={() => setFlight(current => ({...current,paused:!current.paused}))}>{flight.paused ? "继续飞行" : "暂停飞行"}</button>}
      {flight.finished && <button className="launch-now" onClick={onRestart}>再次发射　↻</button>}
    </div>
    <div className="launch-caption">教育性水火箭模拟模型；显示高度、速度和压力用于游戏体验，不作为现实压力容器设计数据。</div>
  </main>;
}

function Saves({ saves, onClose, onLoad, onDelete }) {
  return <div className="modal-backdrop" onClick={onClose}><section className="save-modal" onClick={event => event.stopPropagation()}>
    <div className="modal-head"><div><small>ROCKET ARCHIVE</small><h2>火箭档案库</h2></div><button onClick={onClose}>×</button></div>
    {!saves.length ? <div className="empty">还没有保存的火箭。去创造工厂搭建第一枚吧。</div> : saves.map(save => <div className="save-row" key={save.id}>
      <div><b>🚀 {save.name}</b><small>{new Date(save.updatedAt).toLocaleString()} · {save.parts.length} 个部件</small></div>
      <button className="small-button" onClick={() => onLoad(save)}>读取</button>
      <button className="small-button danger" onClick={() => onDelete(save.id)}>删除</button>
    </div>)}
  </section></div>;
}

export default function App() {
  const [screen,setScreen] = useState("home");
  const [rocket,setRocket] = useState(freshRocket);
  const [saves,setSaves] = useState(readSaves);
  const [flight,setFlight] = useState(INITIAL_FLIGHT);
  const [night,setNight] = useState(false);
  const [musicOn,setMusicOn] = useState(false);
  const [showSaves,setShowSaves] = useState(false);
  const musicStop = useRef(null);

  useEffect(() => { localStorage.setItem(KEY,JSON.stringify(saves)); },[saves]);
  useEffect(() => () => { if(musicStop.current)musicStop.current(); },[]);
  useEffect(() => {
    const scanComplete=(flight.satelliteData?.scanProgress||0)>=100;
    const missionStillScanning=flight.satelliteDeployed&&!scanComplete;
    if((!flight.active&&!missionStillScanning)||flight.paused)return;
    const timer=window.setInterval(()=>setFlight(current=>stepWaterRocket(current,.05,rocket)),50);
    return ()=>window.clearInterval(timer);
  },[flight.active,flight.paused,flight.satelliteDeployed,(flight.satelliteData?.scanProgress||0)>=100,rocket]);

  const orderedSaves = useMemo(()=>[...saves].sort((a,b)=>b.updatedAt-a.updatedAt),[saves]);
  const newGame = ()=>{setRocket(freshRocket());setFlight(INITIAL_FLIGHT);setScreen("workshop");};
  const continueGame = ()=>{
    if(orderedSaves[0]){
      setRocket({name:orderedSaves[0].name,parts:orderedSaves[0].parts});
      setFlight(INITIAL_FLIGHT);
      setScreen("workshop");
    }
  };
  const saveRocket = ()=>{
    const record={id:Date.now().toString(),name:rocket.name.trim()||"未命名水火箭",parts:rocket.parts,updatedAt:Date.now()};
    setSaves(previous=>[record,...previous.filter(item=>item.id!==record.id)]);
    window.alert("火箭设计已保存！");
  };
  const loadSave = save=>{
    setRocket({name:save.name,parts:save.parts});
    setFlight(INITIAL_FLIGHT);
    setShowSaves(false);
    setScreen("workshop");
  };
  const deleteSave = id=>setSaves(previous=>previous.filter(save=>save.id!==id));
  const toggleMusic = ()=>{
    if(musicOn){
      if(musicStop.current)musicStop.current();
      musicStop.current=null;
      setMusicOn(false);
    }else{
      musicStop.current=startAmbientMusic();
      setMusicOn(true);
    }
  };
  const enterLaunch = ()=>{setFlight(createFlightState(rocket));setScreen("launch");};
  const startFlight = ()=>setFlight({...createFlightState(rocket),active:true,phase:"powered"});
  const restartFlight = ()=>setFlight({...createFlightState(rocket),active:true,phase:"powered"});

  return <div className="app-shell">
    {screen==="home"&&<Home saves={orderedSaves} onNew={newGame} onContinue={continueGame} onOpenSaves={()=>setShowSaves(true)} musicOn={musicOn} onMusic={toggleMusic}/>}
    {screen==="workshop"&&<Workshop rocket={rocket} setRocket={setRocket} onBack={()=>setScreen("home")} onSave={saveRocket} onNew={newGame} onLaunch={enterLaunch} onOpenSaves={()=>setShowSaves(true)}/>}
    {screen==="launch"&&<Launch rocket={rocket} flight={flight} setFlight={setFlight} onBack={()=>setScreen("workshop")} onStart={startFlight} onRestart={restartFlight} night={night} setNight={setNight}/>}
    {showSaves&&<Saves saves={orderedSaves} onClose={()=>setShowSaves(false)} onLoad={loadSave} onDelete={deleteSave}/>}
  </div>;
}
