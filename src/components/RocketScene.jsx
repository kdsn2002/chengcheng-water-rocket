import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { getRocketFlightConfig } from "../physics/waterRocket.js";

const BASE_HEIGHT = 1.02;
const SMALL_BOTTLE = "bottleSmall";
const isBottle = type => type === "bottleSmall" || type === "bottleLarge";
const isMarking = type => type.startsWith("flag") || type.startsWith("agency") || type.startsWith("livery") || type === "chinaAerospace";
const smoothStep = (edge0, edge1, value) => {
  const x = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return x * x * (3 - 2 * x);
};

function starPath(ctx, cx, cy, outer, inner, points = 5, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 ? inner : outer;
    const angle = rotation + i * Math.PI / points;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawUnionJack(ctx, x, y, w, h) {
  ctx.fillStyle = "#17336d"; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = h * 0.24;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.strokeStyle = "#c8102e"; ctx.lineWidth = h * 0.09;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.fillRect(x + w * .39, y, w * .22, h); ctx.fillRect(x, y + h * .36, w, h * .28);
  ctx.fillStyle = "#c8102e"; ctx.fillRect(x + w * .45, y, w * .1, h); ctx.fillRect(x, y + h * .43, w, h * .14);
}

function drawFlag(ctx, type, w, h) {
  const stripe = (colors, horizontal = true) => colors.forEach((color, i) => {
    ctx.fillStyle = color;
    if (horizontal) ctx.fillRect(0, i * h / colors.length, w, h / colors.length + 1);
    else ctx.fillRect(i * w / colors.length, 0, w / colors.length + 1, h);
  });

  switch (type) {
    case "flagCN":
      ctx.fillStyle = "#de2910"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffde00";
      starPath(ctx, w * .23, h * .32, h * .17, h * .07); ctx.fill();
      [[.43,.16,-.25],[.51,.29,-.1],[.51,.47,.05],[.43,.61,.2]].forEach(([x,y,r]) => {
        starPath(ctx, w*x, h*y, h*.065, h*.027, 5, -Math.PI/2+r); ctx.fill();
      });
      break;
    case "flagUS":
      for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? "#fff" : "#b22234"; ctx.fillRect(0, i*h/13, w, h/13+1); }
      ctx.fillStyle = "#3c3b6e"; ctx.fillRect(0,0,w*.48,h*.54);
      ctx.fillStyle = "#fff";
      for (let row=0;row<5;row++) for(let col=0;col<6;col++){ starPath(ctx,w*(.045+col*.075+(row%2)*.035),h*(.06+row*.105),h*.018,h*.007);ctx.fill(); }
      break;
    case "flagRU": stripe(["#fff","#0039a6","#d52b1e"]); break;
    case "flagFR": stripe(["#0055a4","#fff","#ef4135"], false); break;
    case "flagUK": drawUnionJack(ctx,0,0,w,h); break;
    case "flagJP":
      ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.fillStyle="#bc002d";
      ctx.beginPath();ctx.arc(w/2,h/2,h*.29,0,Math.PI*2);ctx.fill();break;
    case "flagDE": stripe(["#111","#d00","#ffce00"]); break;
    case "flagIN":
      stripe(["#ff9933","#fff","#138808"]);
      ctx.strokeStyle="#000080";ctx.lineWidth=h*.035;ctx.beginPath();ctx.arc(w/2,h/2,h*.16,0,Math.PI*2);ctx.stroke();
      for(let i=0;i<24;i++){const a=i*Math.PI/12;ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(w/2+Math.cos(a)*h*.15,h/2+Math.sin(a)*h*.15);ctx.stroke();}
      break;
    case "flagBR":
      ctx.fillStyle="#009b3a";ctx.fillRect(0,0,w,h);ctx.fillStyle="#ffdf00";
      ctx.beginPath();ctx.moveTo(w/2,h*.12);ctx.lineTo(w*.9,h/2);ctx.lineTo(w/2,h*.88);ctx.lineTo(w*.1,h/2);ctx.closePath();ctx.fill();
      ctx.fillStyle="#002776";ctx.beginPath();ctx.arc(w/2,h/2,h*.25,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(w/2,h/2,h*.2,.2,Math.PI-.2);ctx.stroke();break;
    case "flagKR":
      ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);
      ctx.fillStyle="#cd2e3a";ctx.beginPath();ctx.arc(w/2,h/2,h*.19,Math.PI,0);ctx.fill();
      ctx.fillStyle="#0047a0";ctx.beginPath();ctx.arc(w/2,h/2,h*.19,0,Math.PI);ctx.fill();
      ctx.fillStyle="#cd2e3a";ctx.beginPath();ctx.arc(w/2,h*.405,h*.095,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#0047a0";ctx.beginPath();ctx.arc(w/2,h*.595,h*.095,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#111";[[.18,.22],[.18,.78],[.82,.22],[.82,.78]].forEach(([x,y])=>{ctx.fillRect(w*x,h*y,w*.1,h*.035);ctx.fillRect(w*x,h*(y+.055),w*.1,h*.035);});break;
    case "flagCA":
      ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.fillStyle="#d80621";
      ctx.fillRect(0,0,w*.25,h);ctx.fillRect(w*.75,0,w*.25,h);
      ctx.beginPath();ctx.moveTo(w*.5,h*.19);ctx.lineTo(w*.55,h*.38);ctx.lineTo(w*.65,h*.34);ctx.lineTo(w*.6,h*.48);ctx.lineTo(w*.67,h*.55);ctx.lineTo(w*.56,h*.59);ctx.lineTo(w*.58,h*.79);ctx.lineTo(w*.5,h*.72);ctx.lineTo(w*.42,h*.79);ctx.lineTo(w*.44,h*.59);ctx.lineTo(w*.33,h*.55);ctx.lineTo(w*.4,h*.48);ctx.lineTo(w*.35,h*.34);ctx.lineTo(w*.45,h*.38);ctx.closePath();ctx.fill();break;
    case "flagAU":
      ctx.fillStyle="#012169";ctx.fillRect(0,0,w,h);drawUnionJack(ctx,0,0,w*.48,h*.53);
      ctx.fillStyle="#fff";[[.72,.25],[.84,.48],[.65,.68],[.88,.82],[.52,.83]].forEach(([x,y])=>{starPath(ctx,w*x,h*y,h*.06,h*.025);ctx.fill();});break;
    case "flagEU":
      ctx.fillStyle="#003399";ctx.fillRect(0,0,w,h);ctx.fillStyle="#ffcc00";
      for(let i=0;i<12;i++){const a=-Math.PI/2+i*Math.PI/6;starPath(ctx,w/2+Math.cos(a)*h*.27,h/2+Math.sin(a)*h*.27,h*.055,h*.023);ctx.fill();}break;
    case "flagIT": stripe(["#009246","#fff","#ce2b37"], false); break;
    case "flagES":
      stripe(["#aa151b","#f1bf00","#aa151b"]);
      ctx.fillStyle="#aa151b";ctx.fillRect(w*.22,h*.36,w*.1,h*.28);ctx.fillStyle="#f1bf00";ctx.fillRect(w*.24,h*.39,w*.06,h*.22);break;
    case "flagMX":
      stripe(["#006847","#fff","#ce1126"],false);
      ctx.fillStyle="#8b6b36";ctx.beginPath();ctx.arc(w/2,h/2,h*.07,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#286b42";ctx.lineWidth=5;ctx.beginPath();ctx.arc(w/2,h/2,h*.12,.2,Math.PI*1.8);ctx.stroke();break;
    case "flagTR":
      ctx.fillStyle="#e30a17";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";
      ctx.beginPath();ctx.arc(w*.42,h*.5,h*.27,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#e30a17";ctx.beginPath();ctx.arc(w*.49,h*.44,h*.21,0,Math.PI*2);ctx.fill();
      starPath(ctx,w*.68,h*.5,h*.11,h*.045);ctx.fillStyle="#fff";ctx.fill();break;
    case "flagCH":
      ctx.fillStyle="#d52b1e";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";
      ctx.fillRect(w*.42,h*.22,w*.16,h*.56);ctx.fillRect(w*.25,h*.4,w*.5,h*.2);break;
    case "flagUA": stripe(["#0057b7","#ffd700"]); break;
    case "flagZA":
      ctx.fillStyle="#de3831";ctx.fillRect(0,0,w,h/2);ctx.fillStyle="#002395";ctx.fillRect(0,h/2,w,h/2);
      ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(0,h*.12);ctx.lineTo(w*.58,h*.5);ctx.lineTo(0,h*.88);ctx.lineTo(0,h*.68);ctx.lineTo(w*.34,h*.5);ctx.lineTo(0,h*.32);ctx.closePath();ctx.fill();
      ctx.fillStyle="#007a4d";ctx.beginPath();ctx.moveTo(0,h*.24);ctx.lineTo(w*.48,h*.5);ctx.lineTo(0,h*.76);ctx.lineTo(0,h*.59);ctx.lineTo(w*.2,h*.5);ctx.lineTo(0,h*.41);ctx.closePath();ctx.fill();
      ctx.fillStyle="#ffb81c";ctx.beginPath();ctx.moveTo(0,h*.32);ctx.lineTo(w*.34,h*.5);ctx.lineTo(0,h*.68);ctx.lineTo(0,h*.58);ctx.lineTo(w*.16,h*.5);ctx.lineTo(0,h*.42);ctx.closePath();ctx.fill();
      ctx.fillStyle="#000";ctx.beginPath();ctx.moveTo(0,h*.4);ctx.lineTo(w*.19,h*.5);ctx.lineTo(0,h*.6);ctx.closePath();ctx.fill();break;
    case "flagNZ":
      ctx.fillStyle="#00247d";ctx.fillRect(0,0,w,h);drawUnionJack(ctx,0,0,w*.48,h*.53);
      ctx.fillStyle="#cc142b";ctx.strokeStyle="#fff";[[.72,.27],[.86,.47],[.67,.72],[.88,.82]].forEach(([x,y])=>{starPath(ctx,w*x,h*y,h*.06,h*.025);ctx.fill();ctx.lineWidth=3;ctx.stroke();});break;
    case "flagSE":
      ctx.fillStyle="#006aa7";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fecc00";ctx.fillRect(w*.31,0,w*.12,h);ctx.fillRect(0,h*.42,w,h*.16);break;
    case "flagNO":
      ctx.fillStyle="#ba0c2f";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.fillRect(w*.28,0,w*.2,h);ctx.fillRect(0,h*.38,w,h*.24);ctx.fillStyle="#00205b";ctx.fillRect(w*.33,0,w*.1,h);ctx.fillRect(0,h*.43,w,h*.14);break;
    case "flagNL": stripe(["#ae1c28","#fff","#21468b"]); break;
    case "flagSG":
      ctx.fillStyle="#ef3340";ctx.fillRect(0,0,w,h/2);ctx.fillStyle="#fff";ctx.fillRect(0,h/2,w,h/2);
      ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(w*.25,h*.25,h*.15,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#ef3340";ctx.beginPath();ctx.arc(w*.29,h*.22,h*.13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#fff";for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;starPath(ctx,w*.43+Math.cos(a)*h*.12,h*.25+Math.sin(a)*h*.12,h*.035,h*.014);ctx.fill();}break;
    default:
      ctx.fillStyle="#d8e4ee";ctx.fillRect(0,0,w,h);
  }
}

function createMarkingTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 320; canvas.height = 200;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0,0,320,200);

  if (type.startsWith("flag")) {
    drawFlag(ctx, type, 320, 200);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 5; ctx.strokeRect(2.5,2.5,315,195);
  } else {
    const legacy = type === "chinaAerospace" ? "agencyCNSA" : type;
    const palette = {
      agencyCNSA: ["#073c78","#f4f8ff","CNSA"],
      agencyCASC: ["#f5f8fc","#173d78","CASC"],
      agencyNASA: ["#0b3d91","#fff","NASA"],
      agencyESA: ["#063a78","#fff","ESA"],
      agencyJAXA: ["#f6f8fb","#173c76","JAXA"],
      agencyROSCOSMOS: ["#15539a","#fff","РОСКОСМОС"],
      agencyISRO: ["#f4f7fb","#174b82","ISRO"],
      agencyCSA: ["#fff","#d52b1e","CSA"]
    }[legacy] || ["#173d68","#fff","SPACE"];
    const [bg, fg, label] = palette;
    ctx.fillStyle = bg; ctx.fillRect(0,0,320,200);
    ctx.strokeStyle = fg; ctx.lineWidth = 7; ctx.strokeRect(5,5,310,190);
    ctx.beginPath(); ctx.arc(160,83,59,0,Math.PI*2); ctx.strokeStyle = fg; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = legacy === "agencyNASA" ? "#e43d36" : fg; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(160,83,76,23,-.42,Math.PI*1.05,Math.PI*2.05); ctx.stroke();
    if (legacy === "agencyNASA") {
      ctx.fillStyle = "#e43d36"; ctx.beginPath(); ctx.moveTo(72,142); ctx.lineTo(237,30); ctx.lineTo(203,91); ctx.lineTo(105,159); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "bold 35px Arial"; ctx.textAlign = "center"; ctx.fillText("NASA",160,95);
    } else if (legacy === "agencyCNSA") {
      ctx.fillStyle = fg; ctx.font = "bold 34px Arial"; ctx.textAlign = "center"; ctx.fillText("中国航天",160,94);
    } else if (legacy === "agencyESA") {
      ctx.fillStyle = fg; ctx.font = "bold 45px Arial"; ctx.textAlign = "center"; ctx.fillText("ESA",160,98);
      for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;starPath(ctx,160+Math.cos(a)*42,83+Math.sin(a)*42,7,3);ctx.fillStyle=fg;ctx.fill();}
    } else if (legacy === "agencyJAXA") {
      ctx.strokeStyle="#d51f35";ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(160,74,90,28,-.18,Math.PI*1.1,Math.PI*1.95);ctx.stroke();
      ctx.fillStyle=fg;ctx.font="bold 48px Arial";ctx.textAlign="center";ctx.fillText("JAXA",160,112);
    } else if (legacy === "agencyROSCOSMOS") {
      ctx.fillStyle=fg;ctx.font="bold 27px Arial";ctx.textAlign="center";ctx.fillText("РОСКОСМОС",160,105);
      ctx.beginPath();ctx.arc(160,65,24,0,Math.PI*2);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.stroke();
    } else if (legacy === "agencyISRO") {
      ctx.fillStyle="#ef8b24";ctx.beginPath();ctx.moveTo(92,104);ctx.quadraticCurveTo(170,12,235,55);ctx.quadraticCurveTo(177,42,126,127);ctx.closePath();ctx.fill();
      ctx.fillStyle=fg;ctx.font="bold 47px Arial";ctx.textAlign="center";ctx.fillText("ISRO",160,143);
    } else if (legacy === "agencyCSA") {
      ctx.fillStyle="#d52b1e";ctx.beginPath();ctx.moveTo(160,28);ctx.lineTo(176,70);ctx.lineTo(205,59);ctx.lineTo(188,91);ctx.lineTo(202,119);ctx.lineTo(170,110);ctx.lineTo(160,153);ctx.lineTo(150,110);ctx.lineTo(118,119);ctx.lineTo(132,91);ctx.lineTo(115,59);ctx.lineTo(144,70);ctx.closePath();ctx.fill();
      ctx.fillStyle=fg;ctx.font="bold 28px Arial";ctx.textAlign="center";ctx.fillText("CSA",160,177);
    }
    ctx.fillStyle = fg; ctx.font = "bold 17px Arial"; ctx.textAlign = "center"; ctx.fillText(label,160,184);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRocketLiveryTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  const modelNames = {
    liveryLongMarchWhite: "中国航天",
    liveryCZ4C: "CZ-4C",
    liveryCZ5B: "CZ-5B",
    liveryCZ6: "CZ-6",
    liveryCZ6A: "CZ-6A",
    liveryCZ7: "CZ-7",
    liveryCZ7A: "CZ-7A"
  };
  const blue = type === "liveryCZ4C" ? "#343b82" : "#183d83";
  ctx.fillStyle = "#f7f8fa";
  ctx.fillRect(0, 0, 512, 1024);
  ctx.fillStyle = "#e8edf2";
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 1006, 512, 18);
  [112, 148, 840, 872].forEach((y, index) => {
    ctx.fillStyle = index % 2 ? "#f4f6f8" : blue;
    ctx.fillRect(0, y, 512, index % 2 ? 10 : 24);
  });
  if (type === "liveryCZ5B" || type === "liveryCZ6A" || type === "liveryCZ7" || type === "liveryCZ7A") {
    ctx.fillStyle = "#d9e0e8";
    ctx.fillRect(22, 180, 12, 650);
    ctx.fillRect(478, 180, 12, 650);
    ctx.fillStyle = "#c82d3b";
    for (let y = 250; y < 780; y += 72) {
      ctx.fillRect(42, y, 14, 34);
      ctx.fillRect(456, y, 14, 34);
    }
  } else {
    ctx.fillStyle = "#c82d3b";
    for (let y = 250; y < 780; y += 104) ctx.fillRect(38, y, 18, 38);
  }
  ctx.save();
  ctx.translate(200, 35);
  ctx.scale(.35, .35);
  drawFlag(ctx, "flagCN", 320, 200);
  ctx.restore();
  ctx.strokeStyle = "#d3d9df";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 1020);
  ctx.fillStyle = "#183d83";
  ctx.beginPath();
  ctx.arc(256, 280, 48, 0, Math.PI * 2);
  ctx.strokeStyle = "#183d83";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(256, 238); ctx.lineTo(273, 280); ctx.lineTo(256, 322); ctx.lineTo(239, 280); ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(256, 545);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.fillStyle = "#18356d";
  ctx.font = "bold 42px 'Microsoft YaHei',Arial,sans-serif";
  ctx.fillText("中国航天", 0, 0);
  ctx.restore();
  ctx.fillStyle = "#18356d";
  ctx.textAlign = "center";
  ctx.font = "bold 30px Arial";
  ctx.fillText(modelNames[type] || "中国航天", 256, 930);
  ctx.font = "bold 20px 'Microsoft YaHei',Arial,sans-serif";
  ctx.fillText("中国航天科技集团", 256, 970);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeSatellite(type) {
  const group = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xc5a45b, metalness: 0.72, roughness: 0.32 });
  const white = new THREE.MeshStandardMaterial({ color: 0xe8edf1, metalness: 0.28, roughness: 0.42 });
  const solar = new THREE.MeshStandardMaterial({ color: 0x174b8b, metalness: 0.48, roughness: 0.3, side: THREE.DoubleSide });
  const frame = new THREE.MeshStandardMaterial({ color: 0xc3cbd3, metalness: 0.72, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.12, .15, .12), gold);
  body.castShadow = true;
  group.add(body);
  const antenna = new THREE.Mesh(new THREE.ConeGeometry(.045, .09, 24, 1, true), white);
  antenna.rotation.x = Math.PI / 2;
  antenna.position.set(0, .015, .105);
  group.add(antenna);
  const panels = [];
  for (const side of [-1, 1]) {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(side * .065, 0, 0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.15, .12, .009), solar);
    panel.position.x = side * .075;
    panelGroup.add(panel);
    for (let i = 0; i < 4; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(.002, .12, .012), frame);
      line.position.x = side * (.02 + i * .035);
      panelGroup.add(line);
    }
    panelGroup.scale.x = .22;
    group.add(panelGroup);
    panels.push({ group: panelGroup, side });
  }
  if (type === "satelliteWeather") {
    const dish = new THREE.Mesh(new THREE.SphereGeometry(.065, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), white);
    dish.position.y = .105;
    dish.rotation.x = Math.PI;
    group.add(dish);
  } else if (type === "satelliteScience") {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .22, 8), frame);
    mast.position.y = .16;
    group.add(mast);
    const sensor = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshStandardMaterial({ color: 0x70c7df, metalness: .35, roughness: .22 }));
    sensor.position.y = .27;
    group.add(sensor);
  } else {
    const camera = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .07, 16), white);
    camera.rotation.x = Math.PI / 2;
    camera.position.set(0, -.09, .02);
    group.add(camera);
  }
  group.userData.panels = panels;
  group.userData.type = type;
  return group;
}

function makeBooster() {
  const group = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0xf2f3f4, metalness: .16, roughness: .42 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x244b88, metalness: .18, roughness: .4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a5661, metalness: .68, roughness: .3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, .62, 20), shell);
  body.position.y = .34;
  body.castShadow = true;
  group.add(body);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(.028, .11, 20), shell);
  cap.position.y = .705;
  group.add(cap);
  const upperBand = new THREE.Mesh(new THREE.CylinderGeometry(.029, .029, .018, 20), blue);
  upperBand.position.y = .58;
  group.add(upperBand);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(.018, .026, .07, 16), dark);
  nozzle.position.y = .015;
  group.add(nozzle);
  for (let i = 0; i < 3; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(.008, .12, .075), blue);
    const angle = i * Math.PI * 2 / 3;
    fin.position.set(Math.sin(angle) * .04, .08, Math.cos(angle) * .04);
    fin.rotation.y = angle;
    group.add(fin);
  }
  return group;
}

function createBottle(spec, liveryType = null) {
  const small = spec.type === SMALL_BOTTLE;
  const radius = small ? 0.041 : 0.052;
  const bodyHeight = small ? 0.285 : 0.365;
  const bodyStart = 0.075;
  const points = [
    [0,0], [radius*.72,0], [radius*.94,.018], [radius,.045],
    [radius,bodyHeight*.76], [radius*.96,bodyHeight*.84],
    [radius*.72,bodyHeight*.91], [radius*.38,bodyHeight*.97],
    [radius*.34,bodyHeight], [0,bodyHeight]
  ].map(([r,y]) => new THREE.Vector2(r,y));
  const group = new THREE.Group();
  const liveryMap = liveryType ? createRocketLiveryTexture(liveryType) : null;
  const bottleMaterial = new THREE.MeshPhysicalMaterial({
    color: liveryType ? 0xffffff : 0x9ce5eb,
    map: liveryMap,
    transparent: !liveryType,
    opacity: liveryType ? 1 : 0.72,
    roughness: liveryType ? 0.34 : 0.18,
    metalness: 0.02, clearcoat: 0.8, clearcoatRoughness: 0.16
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(points,32),bottleMaterial);
  body.position.y = bodyStart;
  body.castShadow = true;
  group.add(body);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(radius*.34,radius*.38,.075,24),
    new THREE.MeshStandardMaterial({color:0x9ce5eb,transparent:true,opacity:.85,roughness:.2})
  );
  neck.position.y = bodyStart + bodyHeight + .035;
  group.add(neck);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius*.39,radius*.39,.025,24),
    new THREE.MeshStandardMaterial({color:0xe8edf1,metalness:.35,roughness:.3})
  );
  cap.position.y = bodyStart + bodyHeight + .085;
  group.add(cap);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius*.98,.004,8,28),
    new THREE.MeshStandardMaterial({color:0xd8e3e8,metalness:.45,roughness:.28})
  );
  ring.rotation.x = Math.PI/2;
  ring.position.y = bodyStart + bodyHeight*.15;
  group.add(ring);

  return {group, radius, bodyHeight, bodyStart, height:bodyStart+bodyHeight+.12, centerY:bodyStart+bodyHeight*.48};
}

function addRing(parent, y, radius, color = 0xbac8d1) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius,.006,8,32),
    new THREE.MeshStandardMaterial({color,metalness:.55,roughness:.28})
  );
  ring.rotation.x = Math.PI/2;
  ring.position.y = y;
  parent.add(ring);
}

function makeBird() {
  const group = new THREE.Group();
  const feather = new THREE.MeshStandardMaterial({ color: 0x263746, roughness: .9 });
  const belly = new THREE.MeshStandardMaterial({ color: 0xdce4e8, roughness: 1 });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xd5a34a, roughness: .8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(.105, 14, 10), feather);
  body.scale.set(1.45, .58, .62);
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.065, 12, 10), feather);
  head.position.set(.13, .045, 0);
  group.add(head);
  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 8), belly);
  bellyPatch.scale.set(1.05, .25, .58);
  bellyPatch.position.set(0, -.025, .012);
  group.add(bellyPatch);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.025, .09, 8), beakMat);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(.23, .035, 0);
  group.add(beak);
  const wings = [];
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(0, .025, side * .025);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(side * .18, .11);
    shape.lineTo(side * .34, .025);
    shape.lineTo(side * .12, -.045);
    shape.closePath();
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), feather);
    mesh.material.side = THREE.DoubleSide;
    wing.add(mesh);
    group.add(wing);
    wings.push(wing);
  }
  return { group, wings };
}

export default function RocketScene({ mode = "home", rocket, flight, night = false }) {
  const host = useRef(null);
  const drag = useRef({down:false,x:0,y:0});
  const rocketRef = useRef(rocket);
  const flightRef = useRef(flight);
  rocketRef.current = rocket;
  flightRef.current = flight;
  const partSignature = (rocket?.parts || []).map(part => part.type).join("|");
  const hasStand = (rocket?.parts || []).some(part => part.type === "stand");

  useEffect(() => {
    const root = host.current;
    if (!root) return;

    // These scene inputs are scoped to this effect and rebuilt when the part signature changes.
    const parts = rocketRef.current?.parts || [];
    const nozzleType = parts.find(part => part.type.startsWith("nozzle"))?.type || "nozzleMedium";
    const nozzleRadius = nozzleType === "nozzleSmall" ? 0.014 : nozzleType === "nozzleLarge" ? 0.03 : 0.022;
    const liveryType = parts.find(part => part.type.startsWith("livery"))?.type || null;
    const hasFairing = parts.some(part => part.type === "fairingParachute");
    const satelliteType = parts.find(part => part.type.startsWith("satellite"))?.type || null;
    const boosterPairCount = parts.filter(part => part.type === "boosterPair").length;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(night ? 0x071326 : 0x8bc9ed);
    scene.fog = new THREE.Fog(scene.background,60,280);
    const camera = new THREE.PerspectiveCamera(46,1,.05,1000000);
    const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdceeff,0x526b48,night ? 0.48 : 1.3));
    const sun = new THREE.DirectionalLight(night?0x9dbbff:0xfff0d6,night ? 0.8 : 2.1);
    sun.position.set(-8,20,12); sun.castShadow=true; scene.add(sun);

    const groundMaterial = new THREE.MeshStandardMaterial({
      color: night ? 0x142b27 : 0x5b9850, roughness: 1, transparent: true, opacity: 1
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(10000,10000),groundMaterial);
    ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35,1.48,.12,48),
      new THREE.MeshStandardMaterial({color:0x6b7883,metalness:.22,roughness:.72})
    );
    pad.position.y=-.04; pad.receiveShadow=true; scene.add(pad);

    const stand = new THREE.Group();
    const standMetal = new THREE.MeshStandardMaterial({color:0x465462,metalness:.62,roughness:.32});
    for(let i=0;i<3;i++){
      const angle=i*Math.PI*2/3;
      const leg=new THREE.Mesh(new THREE.CylinderGeometry(.009,.016,.94,8),standMetal);
      leg.position.set(Math.cos(angle)*.28,.47,Math.sin(angle)*.28);
      leg.rotation.z=-Math.cos(angle)*.12;
      leg.rotation.x=Math.sin(angle)*.12;
      leg.castShadow=true; stand.add(leg);
      const foot=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,.07),standMetal);
      foot.position.set(Math.cos(angle)*.31,.025,Math.sin(angle)*.31);
      foot.rotation.y=angle; stand.add(foot);
    }
    const standTop=new THREE.Mesh(new THREE.TorusGeometry(.085,.012,8,32),standMetal);
    standTop.rotation.x=Math.PI/2; standTop.position.y=.94; stand.add(standTop);
    stand.visible=mode==="launch"||hasStand;
    scene.add(stand);

    const environmentObjects = [];
    // A much wider launch region: nearby trees, distant woodland and a low mountain horizon.
    for(let i=0;i<42;i++){
      const tree=new THREE.Group();
      const trunkHeight=2.35+(i%4)*.22;
      const trunk=new THREE.Mesh(
        new THREE.CylinderGeometry(.09,.14,trunkHeight,9),
        new THREE.MeshStandardMaterial({color:0x76513a})
      );
      trunk.position.y=trunkHeight/2; trunk.castShadow=true; tree.add(trunk);
      const crown=new THREE.Mesh(
        new THREE.IcosahedronGeometry(.92+(i%4)*.12,1),
        new THREE.MeshStandardMaterial({color:i%2?0x347d4a:0x4c9656,roughness:1})
      );
      crown.position.y=trunkHeight+1.0; crown.castShadow=true; tree.add(crown);
      const angle=i*2.399963;
      const radius=22+(i%9)*10.5;
      tree.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius);
      scene.add(tree); environmentObjects.push(tree);
    }
    for(let i=0;i<24;i++){
      const height=22+(i%5)*8;
      const mountain=new THREE.Mesh(
        new THREE.ConeGeometry(28+(i%4)*12,height,7),
        new THREE.MeshStandardMaterial({color:i%2?0x657e79:0x748d85,roughness:1})
      );
      const angle=i/24*Math.PI*2;
      const radius=230+(i%3)*55;
      mountain.position.set(Math.cos(angle)*radius,height/2-2,Math.sin(angle)*radius);
      scene.add(mountain); environmentObjects.push(mountain);
    }

    const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
    const clouds=[];
    for(let i=0;i<12;i++){
      const cloud=new THREE.Group();
      for(let j=0;j<5;j++){
        const puff=new THREE.Mesh(new THREE.SphereGeometry(.95+(j%2)*.24,14,10),cloudMat);
        puff.position.set(j*.82,(j%2)*.2,0); cloud.add(puff);
      }
      cloud.position.set(-100+i*18,18+(i%4)*4,-55-(i%3)*18);
      scene.add(cloud); clouds.push(cloud); environmentObjects.push(cloud);
    }

    const birds=[];
    for(let i=0;i<7;i++){
      const bird=makeBird();
      bird.group.position.set(-3+i*1.0,3.35+(i%3)*.28,-1.2-(i%2)*.25);
      bird.group.scale.setScalar(1.45);
      scene.add(bird.group);
      birds.push({...bird,baseX:bird.group.position.x,baseY:bird.group.position.y,phase:i*1.7});
      environmentObjects.push(bird.group);
    }

    const earth=new THREE.Group();
    const globe=new THREE.Mesh(
      new THREE.SphereGeometry(2.2,48,32),
      new THREE.MeshStandardMaterial({color:0x236caa,roughness:.82})
    );
    earth.add(globe);
    const continentMat=new THREE.MeshStandardMaterial({color:0x58a36b,roughness:1});
    const continent1=new THREE.Mesh(new THREE.SphereGeometry(2.22,24,16),continentMat);
    continent1.scale.set(.48,.22,.7); continent1.position.set(-.55,.62,.55); earth.add(continent1);
    const continent2=new THREE.Mesh(new THREE.SphereGeometry(2.22,24,16),continentMat);
    continent2.scale.set(.25,.16,.42); continent2.position.set(.75,-.55,.35); earth.add(continent2);
    const atmosphere=new THREE.Mesh(
      new THREE.SphereGeometry(2.28,40,28),
      new THREE.MeshBasicMaterial({color:0x66b9ff,transparent:true,opacity:.12,side:THREE.BackSide,depthWrite:false})
    );
    earth.add(atmosphere);
    earth.visible=false;
    scene.add(earth);

    const starPositions=new Float32Array(1600*3);
    for(let i=0;i<1600;i++){
      const theta=Math.random()*Math.PI*2;
      const phi=Math.acos(2*Math.random()-1);
      const radius=6500+Math.random()*1800;
      starPositions[i*3]=radius*Math.sin(phi)*Math.cos(theta);
      starPositions[i*3+1]=radius*Math.cos(phi);
      starPositions[i*3+2]=radius*Math.sin(phi)*Math.sin(theta);
    }
    const starGeo=new THREE.BufferGeometry();
    starGeo.setAttribute("position",new THREE.BufferAttribute(starPositions,3));
    const starMaterial=new THREE.PointsMaterial({color:0xffffff,size:18,transparent:true,opacity:0,depthWrite:false});
    const starField=new THREE.Points(starGeo,starMaterial);
    starField.visible=night;
    scene.add(starField);
    const daySky=new THREE.Color(0x8bc9ed);
    const nightSky=new THREE.Color(0x071326);
    const spaceSky=new THREE.Color(0x01040c);

    const bottleParts=parts.filter(part=>isBottle(part.type));
    const bottleSpecs=bottleParts.length?bottleParts:[{type:"bottleLarge"}];
    const flightConfig=getRocketFlightConfig(rocketRef.current);
    const stageCount=flightConfig.stageCount;
    const stageGroups=[];
    const stageOffsets=[];
    const stageHeights=[];
    const bottleMeshes=[];
    let cumulativeStageHeight=0;

    for(let stageIndex=0;stageIndex<stageCount;stageIndex++){
      const stageGroup=new THREE.Group();
      stageOffsets.push(cumulativeStageHeight);
      const stageBottleStart=Math.ceil(stageIndex*bottleSpecs.length/stageCount);
      const stageBottleEnd=Math.ceil((stageIndex+1)*bottleSpecs.length/stageCount);
      let localY=0;
      const nozzle=new THREE.Mesh(
        new THREE.CylinderGeometry(nozzleRadius,nozzleRadius*1.35,.075,20),
        new THREE.MeshStandardMaterial({color:0xc3ccd2,metalness:.72,roughness:.28})
      );
      nozzle.position.y=.035; stageGroup.add(nozzle);
      const finMaterial=new THREE.MeshStandardMaterial({color:liveryType?0xf2f4f6:0xe14b3f,metalness:.12,roughness:.45});
      const finStripeMaterial=new THREE.MeshStandardMaterial({color:0x244a88,metalness:.16,roughness:.4});
      for(let fin=0;fin<3;fin++){
        const angle=fin*Math.PI*2/3;
        const finMesh=new THREE.Mesh(new THREE.BoxGeometry(.008,.12,.075),finMaterial);
        finMesh.position.set(Math.sin(angle)*.055,.12,Math.cos(angle)*.055);
        finMesh.rotation.y=angle; finMesh.rotation.z=-.12; stageGroup.add(finMesh);
        if(liveryType){
          const stripe=new THREE.Mesh(new THREE.BoxGeometry(.01,.018,.078),finStripeMaterial);
          stripe.position.set(Math.sin(angle)*.056,.075,Math.cos(angle)*.056);
          stripe.rotation.y=angle; stageGroup.add(stripe);
        }
      }

      for(let bottleIndex=stageBottleStart;bottleIndex<stageBottleEnd;bottleIndex++){
        const bottle=createBottle(bottleSpecs[bottleIndex],liveryType);
        bottle.group.position.y=localY;
        stageGroup.add(bottle.group);
        bottleMeshes.push({
          group:bottle.group,
          radius:bottle.radius,
          centerY:localY+bottle.centerY,
          stageIndex
        });
        localY+=bottle.height;
        addRing(stageGroup,localY-.035,bottle.radius*.98,0xb6c3cb);
        if(bottleIndex<stageBottleEnd-1){
          const connector=new THREE.Mesh(
            new THREE.CylinderGeometry(.047,.047,.035,24),
            new THREE.MeshStandardMaterial({color:liveryType?0xf2f4f6:0x485968,metalness:.35,roughness:.3})
          );
          connector.position.y=localY+.005; stageGroup.add(connector);
          localY+=.035;
        }
      }
      if(stageIndex<stageCount-1){
        const separatorRing=new THREE.Mesh(
          new THREE.TorusGeometry(.058,.012,10,32),
          new THREE.MeshStandardMaterial({color:liveryType?0x244a88:0xf0b94f,metalness:.5,roughness:.28})
        );
        separatorRing.rotation.x=Math.PI/2;
        separatorRing.position.y=localY+.015;
        stageGroup.add(separatorRing);
      }
      stageHeights.push(localY+.04);
      cumulativeStageHeight+=localY+.04;
      stageGroup.position.y=stageOffsets[stageIndex];
      scene.userData.stageGroups=stageGroups;
      stageGroups.push(stageGroup);
    }

    const totalRocketHeight=cumulativeStageHeight;
    const rocketGroup=new THREE.Group();
    scene.add(rocketGroup);
    stageGroups.forEach(group=>rocketGroup.add(group));

    const noseGroup=new THREE.Group();
    if(hasFairing){
      const fairingWhite=new THREE.MeshStandardMaterial({color:0xf4f6f8,metalness:.12,roughness:.34});
      const fairingBand=new THREE.MeshStandardMaterial({color:0x1d3f83,metalness:.2,roughness:.32});
      const fairingCone=new THREE.Mesh(new THREE.ConeGeometry(.115,.46,32),fairingWhite);
      fairingCone.position.y=.23; fairingCone.castShadow=true; noseGroup.add(fairingCone);
      const fairingBase=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.13,32),fairingWhite);
      fairingBase.position.y=-.045; noseGroup.add(fairingBase);
      const fairingRing=new THREE.Mesh(new THREE.CylinderGeometry(.118,.118,.018,32),fairingBand);
      fairingRing.position.y=-.105; noseGroup.add(fairingRing);
    }else{
      const noseRadius=.058;
      const nose=new THREE.Mesh(
        new THREE.ConeGeometry(noseRadius,.27,32),
        new THREE.MeshStandardMaterial({color:0xf1f3f4,metalness:.08,roughness:.38})
      );
      nose.position.y=.125; nose.castShadow=true; noseGroup.add(nose);
      const noseCollar=new THREE.Mesh(
        new THREE.CylinderGeometry(noseRadius*.98,noseRadius*.98,.025,32),
        new THREE.MeshStandardMaterial({color:0xd4dce1,metalness:.48,roughness:.3})
      );
      noseCollar.position.y=-.008; noseGroup.add(noseCollar);
    }
    rocketGroup.add(noseGroup);
    noseGroup.position.y=totalRocketHeight-.10;

    const satelliteGroup=satelliteType ? makeSatellite(satelliteType) : null;
    if(satelliteGroup){
      rocketGroup.add(satelliteGroup);
      satelliteGroup.position.set(mode === "workshop" ? .36 : 0,mode === "workshop" ? totalRocketHeight*.48 : totalRocketHeight+.12,mode === "workshop" ? .16 : 0);
    }

    const boosterEntries=[];
    for(let pair=0;pair<boosterPairCount;pair++){
      for(const side of [-1,1]){
        const booster=makeBooster();
        booster.position.set(side*(.125+pair*.075),.015,0);
        rocketGroup.add(booster);
        boosterEntries.push({group:booster,side,index:pair*2+(side===1?1:0)});
      }
    }

    const markingParts=parts.filter(part=>isMarking(part.type) && !part.type.startsWith("livery")).slice(0,8);
    markingParts.forEach((part,index)=>{
      const target=bottleMeshes[index%bottleMeshes.length];
      if(!target)return;
      const texture=createMarkingTexture(part.type);
      const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,toneMapped:false});
      const patch=new THREE.Mesh(new THREE.PlaneGeometry(.072,.045),material);
      const angle=(Math.floor(index/bottleMeshes.length)*.85)+(index%2)*.15;
      patch.position.set(Math.sin(angle)*(target.radius+.002),target.centerY,Math.cos(angle)*(target.radius+.002));
      patch.rotation.y=angle;
      target.group.add(patch);
    });

    const detachedGroups=stageGroups.map(group=>{
      const copy=group.clone(true);
      copy.position.set(0,0,0);
      copy.visible=false;
      scene.add(copy);
      return copy;
    });
    const detachedBoosterGroups=boosterEntries.map(entry=>{
      const copy=entry.group.clone(true);
      copy.visible=false;
      scene.add(copy);
      return copy;
    });

    const plumeGroup=new THREE.Group();
    const plumeCone=new THREE.Mesh(
      new THREE.ConeGeometry(nozzleRadius*2.8,.72,18,1,true),
      new THREE.MeshBasicMaterial({color:0xb8f2ff,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide})
    );
    plumeCone.rotation.z=Math.PI;
    plumeCone.position.y=-.38;
    plumeGroup.add(plumeCone);
    const plumeGeo=new THREE.BufferGeometry();
    const plumePositions=new Float32Array(90*3);
    plumeGeo.setAttribute("position",new THREE.BufferAttribute(plumePositions,3));
    const plumeParticles=new THREE.Points(
      plumeGeo,
      new THREE.PointsMaterial({color:0xe4fbff,size:.018,transparent:true,opacity:.88,depthWrite:false})
    );
    plumeGroup.add(plumeParticles);
    rocketGroup.add(plumeGroup);

    const parachuteGroup=new THREE.Group();
    const canopy=new THREE.Mesh(
      new THREE.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2),
      new THREE.MeshStandardMaterial({color:0xe84d43,side:THREE.DoubleSide,roughness:.8})
    );
    canopy.scale.set(.62,.34,.62);
    canopy.position.y=.52;
    parachuteGroup.add(canopy);
    const cordMaterial=new THREE.LineBasicMaterial({color:0xf5f1e8,transparent:true,opacity:.9});
    for(let i=0;i<10;i++){
      const angle=i*Math.PI*2/10;
      const x=Math.cos(angle)*.62;
      const z=Math.sin(angle)*.62;
      const line=new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x,.52,z),
          new THREE.Vector3(Math.cos(angle)*.018,-.28,Math.sin(angle)*.018)
        ]),
        cordMaterial
      );
      parachuteGroup.add(line);
    }
    rocketGroup.add(parachuteGroup);
    parachuteGroup.visible=false;

    const resize=()=>{
      const width=Math.max(1,root.clientWidth);
      const height=Math.max(1,root.clientHeight);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
      renderer.setSize(width,height);
    };
    const observer=new ResizeObserver(resize);
    observer.observe(root); resize();

    const pointerDown=e=>{
      if(mode==="launch")return;
      drag.current={down:true,x:e.clientX,y:e.clientY};
    };
    const pointerMove=e=>{
      if(!drag.current.down)return;
      rocketGroup.rotation.y+=(e.clientX-drag.current.x)*.008;
      rocketGroup.rotation.x+=(e.clientY-drag.current.y)*.004;
      drag.current.x=e.clientX;drag.current.y=e.clientY;
    };
    const pointerUp=()=>{drag.current.down=false;};
    const wheel=e=>{
      if(mode==="launch")return;
      camera.position.multiplyScalar(e.deltaY>0?1.06:.94);
    };
    renderer.domElement.addEventListener("pointerdown",pointerDown);
    window.addEventListener("pointermove",pointerMove);
    window.addEventListener("pointerup",pointerUp);
    renderer.domElement.addEventListener("wheel",wheel,{passive:true});

    const clock=new THREE.Clock();
    let frame;
    const animate=()=>{
      const t=clock.getElapsedTime();
      const currentFlight=flightRef.current||{};
      const activeStage=Math.max(0,Math.min(stageCount-1,currentFlight.stage||0));
      const activeBaseOffset=stageOffsets[activeStage]||0;
      const altitude=mode==="launch"?(currentFlight.altitude||0):0;
      const rocketX=mode==="launch"?(currentFlight.distance||0):0;
      const rocketY=BASE_HEIGHT+altitude;
      const viewAltitude=mode==="launch"&&currentFlight.satelliteDeployed&&currentFlight.satelliteOrbit
        ? currentFlight.satelliteOrbit.altitude
        : altitude;
      const viewY=BASE_HEIGHT+viewAltitude;
      // The 1 km transition is a game-world visual boundary, not a real atmospheric boundary.
      const spaceFactor=mode==="launch"?smoothStep(450,1050,viewAltitude):0;
      const skyBase=night?nightSky:daySky;
      scene.background.copy(skyBase).lerp(spaceSky,spaceFactor);
      scene.fog.color.copy(scene.background);
      scene.fog.near=spaceFactor>.08?180:60;
      scene.fog.far=spaceFactor>.08?100000:280;
      groundMaterial.opacity=1-spaceFactor;
      ground.visible=spaceFactor<.995;
      environmentObjects.forEach(object=>{object.visible=spaceFactor<.98;});
      earth.visible=mode==="launch"&&spaceFactor>.12;
      if(earth.visible){
        const earthRadius=Math.max(1600,viewAltitude*2.2);
        earth.scale.setScalar(earthRadius/2.2);
        earth.position.set(rocketX-viewAltitude*1.6,viewY-viewAltitude*1.3,-viewAltitude*3.2);
        earth.rotation.y=t*.025;
      }
      starField.position.set(rocketX,viewY,0);
      starMaterial.opacity=night?Math.max(.42,spaceFactor):spaceFactor;
      starField.visible=night||spaceFactor>.04;

      stageGroups.forEach((group,index)=>{
        if(index<activeStage){
          group.visible=false;
        }else{
          group.visible=true;
          group.position.y=(stageOffsets[index]||0)-activeBaseOffset;
        }
      });
      noseGroup.position.y=totalRocketHeight-activeBaseOffset-.10;
      noseGroup.visible=!hasFairing||mode!=="launch"||(!currentFlight.satelliteDeployed&&!currentFlight.parachuteDeployed);
      parachuteGroup.position.y=totalRocketHeight-activeBaseOffset+.5;
      parachuteGroup.visible=mode==="launch"&&!!currentFlight.parachuteDeployed;

      rocketGroup.position.set(rocketX,rocketY,0);
      if(mode==="launch"){
        rocketGroup.rotation.set(0,0,-((currentFlight.pitch||0)*Math.PI/180));
        const detached=currentFlight.detachedStages||[];
        detachedGroups.forEach((group,index)=>{
          const record=detached.find(item=>item.stage===index);
          group.visible=!!record;
          if(record){
            group.position.set(record.horizontalDistance,BASE_HEIGHT+record.altitude,0);
            group.rotation.set(record.elapsed*.22,0,record.elapsed*.75);
          }
        });
        const detachedBoosters=currentFlight.detachedBoosters||[];
        detachedBoosterGroups.forEach((group,index)=>{
          const record=detachedBoosters.find(item=>item.boosterIndex===index);
          group.visible=!!record;
          if(record){
            group.position.set(record.horizontalDistance+record.side*.15,BASE_HEIGHT+record.altitude,record.side*.12);
            group.rotation.set(record.elapsed*.18,0,record.elapsed*.65*record.side);
          }
        });
        boosterEntries.forEach(entry=>{entry.group.visible=!currentFlight.boosterSeparated;});
        if(satelliteGroup){
          if(currentFlight.satelliteDeployed&&!satelliteGroup.userData.detached){
            scene.attach(satelliteGroup);
            satelliteGroup.userData.detached=true;
          }
          if(satelliteGroup.userData.detached){
            satelliteGroup.visible=true;
            const satelliteAltitude=currentFlight.satelliteOrbit?.altitude ?? altitude;
            satelliteGroup.position.set(rocketX+.9+Math.sin(t*.22)*.18,BASE_HEIGHT+satelliteAltitude+.55+Math.sin(t*.3)*.1,0);
            satelliteGroup.rotation.set(t*.04,t*.12,t*.025);
            satelliteGroup.userData.panels.forEach(panel=>{
              panel.group.scale.x=THREE.MathUtils.lerp(panel.group.scale.x,1.25,.045);
            });
          }else{
            satelliteGroup.position.y=totalRocketHeight-activeBaseOffset+.12;
          }
        }
      }else{
        rocketGroup.rotation.x=0;
        rocketGroup.rotation.z=0;
        if(mode==="home")rocketGroup.rotation.y=Math.sin(t*.22)*.12;
        if(satelliteGroup){
          satelliteGroup.visible=true;
          satelliteGroup.position.set(.36,totalRocketHeight+.12,.16);
          satelliteGroup.userData.panels.forEach(panel=>{panel.group.scale.x=.85;});
        }
        boosterEntries.forEach(entry=>{entry.group.visible=true;});
        detachedGroups.forEach(group=>{group.visible=false;});
        detachedBoosterGroups.forEach(group=>{group.visible=false;});
      }

      const waterPowered=mode==="launch"&&!!currentFlight.active&&currentFlight.water>0&&currentFlight.phase==="powered";
      plumeGroup.visible=waterPowered;
      if(waterPowered){
        const positions=plumeGeo.attributes.position.array;
        for(let i=0;i<90;i++){
          const phase=(t*2.8+i*.137)%1;
          positions[i*3]=(Math.random()-.5)*(.035+phase*.16);
          positions[i*3+1]=-.08-phase*.82;
          positions[i*3+2]=(Math.random()-.5)*(.035+phase*.16);
        }
        plumeGeo.attributes.position.needsUpdate=true;
        plumeCone.scale.set(1,0.75+Math.sin(t*18)*.13,1);
      }

      clouds.forEach((cloud,index)=>{cloud.position.x+=Math.sin(t*.08+index)*.0008;});
      birds.forEach(bird=>{
        bird.group.position.x=bird.baseX+Math.sin(t*.35+bird.phase)*1.3;
        bird.group.position.y=bird.baseY+Math.sin(t*.7+bird.phase)*.22;
        bird.wings.forEach((wing,index)=>{wing.rotation.z=(index===0?1:-1)*Math.sin(t*8+bird.phase)*.48;});
      });

      if(mode==="launch"){
        camera.position.set(rocketX+3.7,viewY+2.6,5.8);
        camera.lookAt(rocketX,viewY+.42,0);
      }else if(mode==="workshop"){
        camera.position.set(1.45,1.85,2.75);
        camera.lookAt(.08,1.35,0);
      }else{
        camera.position.set(4.7,3.2,7.8);
        camera.lookAt(0,1.35,0);
      }

      renderer.render(scene,camera);
      frame=requestAnimationFrame(animate);
    };
    animate();

    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",pointerDown);
      window.removeEventListener("pointermove",pointerMove);
      window.removeEventListener("pointerup",pointerUp);
      renderer.domElement.removeEventListener("wheel",wheel);
      scene.traverse(object=>{
        if(object.geometry)object.geometry.dispose();
        if(object.material){
          const materials=Array.isArray(object.material)?object.material:[object.material];
          materials.forEach(material=>{
            if(material.map)material.map.dispose();
            material.dispose();
          });
        }
      });
      renderer.dispose();
      if(renderer.domElement.parentNode===root)root.removeChild(renderer.domElement);
    };
  },[mode,night,partSignature]);

  return <div className="three-host" ref={host}/>;
}
