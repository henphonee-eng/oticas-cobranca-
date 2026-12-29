/* Demonstração de lentes para o cliente: campo de visão, flutuação, espessura, olhar, medida da DNP, receita x lentes e tratamentos.
   Tudo roda no aparelho (fotos e câmera não saem do celular). Abre em tela cheia por cima do sistema. */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,d)=>(Math.round(v*Math.pow(10,d||0))/Math.pow(10,d||0)).toFixed(d||0).replace('.',',');
const grauTxt=v=>(v>0?'+':v<0?'−':'')+num(Math.abs(v),2);
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let CTX={lentes:[],tratamentos:[],abrirTratamento:null};

/* ---------- estilo ---------- */
const CSS=`
.dx{position:fixed;inset:0;z-index:79;display:flex;flex-direction:column;background:#070C18;color:#EAF1FF;font-family:var(--f-body,system-ui);-webkit-tap-highlight-color:transparent}
.dx *{box-sizing:border-box}
.dx-top{display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 6px}
.dx-x{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:25px;line-height:1;cursor:pointer}
.dx-ti{flex:1;min-width:0;font-family:var(--f-display,system-ui);font-size:19px;font-weight:700;line-height:1.15}
.dx-ti small{display:block;font-family:var(--f-body,system-ui);font-size:13px;font-weight:400;color:#9DB0D3;margin-top:2px}
.dx-nav{display:flex;gap:6px;overflow-x:auto;padding:2px 12px 8px;scrollbar-width:none;flex:none}
.dx-nav::-webkit-scrollbar{display:none}
.dx-nav button,.dx-ch{flex:none;min-height:38px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#DCE6F8;font:inherit;font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap}
.dx-nav button.on,.dx-ch.on{background:#4AB0F5;border-color:#4AB0F5;color:#03173A}
.dx-body{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.dx-stage{flex:1;min-height:0;position:relative;overflow:hidden;background:#0B1222}
.dx-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.dx-ctl{grid-auto-rows:max-content;flex:none;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));display:grid;gap:8px;background:#0A1121;border-top:1px solid rgba(255,255,255,.08);max-height:46vh;overflow-y:auto}
.dx-row{display:flex;gap:6px;align-items:center;overflow-x:auto;scrollbar-width:none}
.dx-row::-webkit-scrollbar{display:none}
.dx-lb{flex:none;font-size:12px;color:#9DB0D3;min-width:58px}
.dx-sel{flex:1;min-width:0;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#111B31;color:#fff;font:inherit;font-size:15px;padding:0 10px}
.dx-tag{position:absolute;padding:4px 10px;border-radius:999px;background:rgba(7,12,24,.72);color:#fff;font-size:13px;font-weight:700;pointer-events:none;white-space:nowrap;max-width:calc(100% - 16px);overflow:hidden;text-overflow:ellipsis}
.dx-tag.z{background:rgba(255,255,255,.16);font-weight:600;font-size:11px;padding:2px 8px}
.dx-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#C7D4EE}
.dx-note{font-size:13px;color:#9DB0D3;margin:0;line-height:1.4}
.dx-svg{position:absolute;inset:0;width:100%;height:100%}
.dx-met{display:flex;gap:8px;align-items:stretch}
.dx-met>div{flex:1;min-width:0;border-radius:12px;background:#111B31;padding:8px 10px}
.dx-met b{display:block;font-family:var(--f-display,system-ui);font-size:22px;line-height:1.1}
.dx-met span{font-size:12px;color:#9DB0D3}
.dx-met .mid{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;text-align:center;background:#163259}
.dx-met .mid b{font-size:19px;color:#7CC8FF}
.dx-step{display:flex;align-items:center;gap:6px}
.dx-step button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#111B31;color:#fff;font-size:22px;line-height:1;cursor:pointer;flex:none}
.dx-step output{min-width:74px;text-align:center;font-family:var(--f-display,system-ui);font-size:20px;font-weight:700}
.dx-rng{flex:1;min-width:120px;accent-color:#4AB0F5}
.dx-scroll{flex:1;min-height:0;overflow-y:auto;padding:4px 12px calc(16px + env(safe-area-inset-bottom,0px))}
.dx-card{border-radius:14px;background:#0F1A2F;border:1px solid rgba(255,255,255,.08);padding:12px;margin-bottom:10px}
.dx-card h3{margin:0 0 8px;font-size:15px;font-family:var(--f-display,system-ui)}
.dx-rx{display:grid;grid-template-columns:auto 1fr 1fr;gap:8px 10px;align-items:center}
.dx-rx>.h{font-size:12px;color:#9DB0D3}
.dx-rx .dx-step output{min-width:62px;font-size:17px}
.dx-rx .dx-step button{width:34px;height:36px;font-size:19px}
.dx-l{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;border-radius:14px;background:#0F1A2F;border:1px solid rgba(255,255,255,.08);padding:12px;margin-bottom:8px;color:inherit;font:inherit;cursor:pointer}
.dx-l .n{flex:1;min-width:0}
.dx-l>img{flex:none;width:68px;height:52px;border-radius:10px;object-fit:cover;background:#fff}
.dx-sheet>img{display:block;width:100%;max-height:220px;object-fit:cover;border-radius:14px;margin-bottom:12px;background:#fff}
.dx-l .n b{display:block;font-size:15px;overflow-wrap:anywhere}
.dx-l .p{font-family:var(--f-display,system-ui);font-weight:700;font-size:17px;white-space:nowrap}
.dx-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}
.dx-chips i{font-style:normal;font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(74,176,245,.16);color:#9FD4FF}
.dx-chips i.ok{background:rgba(95,203,144,.18);color:#8FE0B3}
.dx-chips i.w{background:rgba(232,176,74,.18);color:#F1C877}
.dx-btn{min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#4AB0F5;color:#03173A;font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.dx-btn.g{background:rgba(255,255,255,.12);color:#fff}
.dx-sec{font-size:13px;color:#9DB0D3;margin:14px 2px 8px}
.dx-sheet{position:absolute;left:0;right:0;bottom:0;max-height:80%;overflow-y:auto;background:#0E1830;border-radius:18px 18px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 30px rgba(0,0,0,.5);z-index:3}
.dx-sheet h3{margin:0 0 6px;font-family:var(--f-display,system-ui);font-size:19px}
.dx-tr{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.dx-tr button{display:flex;flex-direction:column;padding:0;border-radius:14px;overflow:hidden;border:1px solid rgba(255,255,255,.1);background:#0F1A2F;color:#fff;font:inherit;text-align:left;cursor:pointer}
.dx-tr img{width:100%;aspect-ratio:16/11;object-fit:cover;display:block}
.dx-tr span{padding:10px 12px;font-weight:700}
.dx-res{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.dx-res div{border-radius:10px;background:#111B31;padding:6px 8px;text-align:center}
.dx-res b{display:block;font-family:var(--f-display,system-ui);font-size:20px}
.dx-res span{font-size:11px;color:#9DB0D3}
.dx-inp{width:76px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:#111B31;color:#fff;font:inherit;font-size:16px;text-align:center}
.dx :focus-visible{outline:2px solid #4AB0F5;outline-offset:2px}
@media (min-width:900px){.dx-ctl{max-height:none}}
@media (max-width:899px){.dx-m3 .dx-ctl{max-height:30vh}}
.dx-ctl.dx-dnp{height:min(42vh,320px);max-height:none;overflow-y:auto}
`;

/* ---------- cenas desenhadas (sem baixar nada) ---------- */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function seed(n){let s=n;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
const TXT=['A lente certa muda a forma como você enxerga o dia a dia.','Leia com calma: cada linha fica nítida quando o foco está no lugar.','O cliente percebe a diferença logo na primeira vez que experimenta.','Visão de longe, de meia distância e de perto na mesma lente.','Bordas mais finas deixam os óculos mais leves e bonitos no rosto.','O antirreflexo tira o brilho das luzes e melhora a visão à noite.','Reunião às 15h: trazer as fichas dos clientes do mês passado.','Pedido 2.384 entregue. Próxima revisão marcada para março.'];
function linhas(g,x,y,w,lh,n,font,cor,s0){g.font=font;g.fillStyle=cor;const r=seed(s0||7);let k=Math.floor(r()*TXT.length);for(let i=0;i<n;i++){let t=TXT[(k+i)%TXT.length];while(g.measureText(t).width>w&&t.length>8)t=t.slice(0,-2);g.fillText(t,x,y+i*lh)}}
function cenaEscritorio(){const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');const r=seed(3);
  let gr=g.createLinearGradient(0,0,0,800);gr.addColorStop(0,'#E4DED3');gr.addColorStop(1,'#CFC6B7');g.fillStyle=gr;g.fillRect(0,0,1600,800);
  // janela com a cidade
  g.fillStyle='#F6F5F1';g.fillRect(70,50,580,430);gr=g.createLinearGradient(0,70,0,460);gr.addColorStop(0,'#7FB5EA');gr.addColorStop(1,'#D8ECFB');g.fillStyle=gr;g.fillRect(88,68,544,394);
  for(let i=0;i<14;i++){const bw=30+r()*60,bh=90+r()*240,bx=88+i*42-10,by=462-bh;g.fillStyle=['#6C7D96','#8293AC','#5B6A82','#9AA8BC'][i%4];g.fillRect(bx,by,bw,bh);g.fillStyle='rgba(255,247,214,.85)';for(let yy=by+10;yy<456;yy+=16)for(let xx=bx+6;xx<bx+bw-8;xx+=12)if(r()>.35)g.fillRect(xx,yy,6,8)}
  g.fillStyle='#F6F5F1';g.fillRect(352,68,16,394);g.fillRect(88,258,544,14);
  // quadro de avisos
  g.fillStyle='#FFFFFF';g.fillRect(740,60,420,280);g.strokeStyle='#B9AE9B';g.lineWidth=8;g.strokeRect(740,60,420,280);
  g.fillStyle='#1F3B73';g.font='800 50px sans-serif';g.fillText('AVISOS',770,122);g.fillStyle='#C9302C';g.fillRect(770,138,120,6);
  ['Reunião às 15h na sala 2','Entregar relatórios até sexta','Aniversariantes: Ana e João','Wi-Fi visitantes: senha 2027'].forEach((t,i)=>{g.fillStyle='#253048';g.font='26px sans-serif';g.fillText('• '+t,772,190+i*38)});
  // relógio
  g.fillStyle='#fff';g.beginPath();g.arc(1360,180,104,0,7);g.fill();g.lineWidth=10;g.strokeStyle='#2A2F3A';g.stroke();g.fillStyle='#2A2F3A';g.font='700 26px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(let h=1;h<=12;h++){const a=h/12*Math.PI*2-Math.PI/2;g.fillText(h,1360+Math.cos(a)*78,180+Math.sin(a)*78)}
  g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(1360,180);g.lineTo(1360+Math.cos(-1.1)*48,180+Math.sin(-1.1)*48);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(1360,180);g.lineTo(1360+Math.cos(1.9)*70,180+Math.sin(1.9)*70);g.stroke();g.textAlign='left';g.textBaseline='alphabetic';
  // estante com livros
  g.fillStyle='#8C6A4A';g.fillRect(1230,360,330,16);g.fillRect(1230,560,330,16);
  for(let s=0;s<2;s++){let x=1240;while(x<1540){const w=20+r()*24,h=120+r()*60;g.fillStyle=['#2E5C8A','#B23A48','#E2A93B','#3C8D5E','#6B4C9A','#D9663A'][Math.floor(r()*6)];g.fillRect(x,(s?560:360)-h,w,h);g.save();g.translate(x+w/2+5,(s?560:360)-12);g.rotate(-Math.PI/2);g.fillStyle='rgba(255,255,255,.85)';g.font='14px sans-serif';g.fillText(['Óptica','Visão','Saúde','Lentes','Clínica','Agenda'][Math.floor(r()*6)],0,0);g.restore();x+=w+3}}
  // mesa
  gr=g.createLinearGradient(0,760,0,1200);gr.addColorStop(0,'#9A6B43');gr.addColorStop(1,'#6A4226');g.fillStyle=gr;g.fillRect(0,760,1600,440);
  g.strokeStyle='rgba(60,35,18,.35)';g.lineWidth=2;for(let i=0;i<26;i++){g.beginPath();const y=780+i*16+r()*6;g.moveTo(0,y);g.bezierCurveTo(400,y+r()*14-7,1000,y+r()*14-7,1600,y+r()*10-5);g.stroke()}
  // monitor (meia distância)
  g.fillStyle='#3A3D44';g.fillRect(770,800,60,60);g.fillRect(690,850,220,18);
  rr(g,430,400,740,420,18);g.fillStyle='#17191E';g.fill();g.fillStyle='#FFFFFF';g.fillRect(452,420,696,376);
  g.fillStyle='#2C6BD8';g.fillRect(452,420,696,48);g.fillStyle='#fff';g.font='700 24px sans-serif';g.fillText('Vendas do mês',472,452);
  g.font='600 19px sans-serif';g.fillStyle='#1E2A44';['Cliente','Lente','Valor'].forEach((h,i)=>g.fillText(h,472+i*230,500));
  const cl=['Maria Souza','José Lima','Ana Paula','Carlos Melo','Joana Dias','Pedro Alves','Lúcia Rocha'],le=['Multifocal 1.67','Visão simples AR','Multifocal digital','Filtro azul 1.56','Fotossensível','Visão simples 1.74','Multifocal AR'];
  for(let i=0;i<7;i++){g.fillStyle=i%2?'#F2F5FA':'#fff';g.fillRect(452,512+i*38,696,38);g.fillStyle='#2A344A';g.font='18px sans-serif';g.fillText(cl[i],472,537+i*38);g.fillText(le[i],702,537+i*38);g.fillText('R$ '+(380+i*137)+',00',932,537+i*38)}
  // teclado
  rr(g,480,900,640,120,12);g.fillStyle='#D7DADF';g.fill();g.fillStyle='#F4F5F7';for(let y=0;y<4;y++)for(let x=0;x<16;x++)g.fillRect(494+x*39,912+y*26,33,20);
  // livro aberto (perto)
  g.save();g.translate(90,960);g.rotate(-.05);g.fillStyle='#F7F1E3';g.fillRect(0,0,230,250);g.fillRect(236,0,230,250);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(228,0,10,250);
  g.fillStyle='#3B2E1E';g.font='700 17px serif';g.fillText('Capítulo 3',16,30);linhas(g,16,56,200,19,10,'14px serif','#3B2E1E',11);linhas(g,252,30,200,19,11,'14px serif','#3B2E1E',19);g.restore();
  // celular (perto)
  g.save();g.translate(1210,930);g.rotate(.06);rr(g,0,0,230,300,26);g.fillStyle='#111';g.fill();g.fillStyle='#F1F4F8';g.fillRect(12,30,206,250);
  [['Oi! Os óculos ficaram prontos?',0],['Ficaram sim, pode buscar hoje',1],['Que ótimo, passo às 17h',0],['Te espero! Traga a receita',1]].forEach((m,i)=>{const y=46+i*56;g.fillStyle=m[1]?'#D6F5D6':'#fff';rr(g,m[1]?50:20,y,160,44,10);g.fill();g.fillStyle='#222';g.font='13px sans-serif';const t=m[0];g.fillText(t.slice(0,22),(m[1]?58:28),y+19);g.fillText(t.slice(22),(m[1]?58:28),y+36)});g.restore();
  // caneca
  g.fillStyle='#E7F0FA';g.fillRect(1010,930,110,130);g.lineWidth=14;g.strokeStyle='#E7F0FA';g.beginPath();g.arc(1124,990,30,-1.4,1.4);g.stroke();g.fillStyle='#2C6BD8';g.font='800 22px sans-serif';g.fillText('BOM',1036,990);g.fillText('DIA',1040,1018);
  return c}
function cenaRua(){const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');const r=seed(9);
  let gr=g.createLinearGradient(0,0,0,560);gr.addColorStop(0,'#5FA2E0');gr.addColorStop(1,'#CFE6FA');g.fillStyle=gr;g.fillRect(0,0,1600,600);
  // prédios ao fundo
  for(let i=0;i<20;i++){const w=60+r()*90,h=120+r()*260,x=i*84-20;g.fillStyle=['#8FA0B8','#A3B2C6','#7E8FA8'][i%3];g.fillRect(x,560-h,w,h);g.fillStyle='rgba(240,246,255,.7)';for(let y=560-h+12;y<550;y+=20)for(let xx=x+8;xx<x+w-10;xx+=16)g.fillRect(xx,y,8,10)}
  // fachadas das lojas
  const lojas=[['PADARIA','#C8553D','Pão quente toda hora'],['FARMÁCIA','#2E8B57','Aberta 24 horas'],['ÓTICA','#1F4E9A','Exame de vista grátis'],['MERCADINHO','#D9A21B','Frutas e verduras']];
  lojas.forEach((l,i)=>{const x=40+i*390,w=360;g.fillStyle='#EFE8DC';g.fillRect(x,420,w,260);g.fillStyle=l[1];g.fillRect(x,420,w,70);g.fillStyle='#fff';g.font='800 40px sans-serif';g.textAlign='center';g.fillText(l[0],x+w/2,468);g.font='18px sans-serif';g.fillStyle='#3A3A3A';g.fillText(l[2],x+w/2,518);g.textAlign='left';
    g.fillStyle='#9CC4E8';g.fillRect(x+24,540,140,130);g.fillStyle='#5A4636';g.fillRect(x+200,540,120,140);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+30,546,40,118)});
  // calçada e rua
  g.fillStyle='#BDB7AE';g.fillRect(0,680,1600,70);g.fillStyle='#4A4D55';g.beginPath();g.moveTo(0,750);g.lineTo(1600,750);g.lineTo(1600,1200);g.lineTo(0,1200);g.fill();
  g.fillStyle='#F2F2F2';for(let i=0;i<9;i++){g.fillRect(150+i*150,1010,90,170)}
  g.fillStyle='#F4D03F';for(let i=0;i<6;i++)g.fillRect(40+i*280,880,150,12);
  // semáforo e placa
  g.fillStyle='#2B2B2B';g.fillRect(70,300,18,420);rr(g,40,220,78,190,14);g.fill();[['#E74C3C',255],['#5D4A1A',315],['#3D4F3A',375]].forEach(a=>{g.fillStyle=a[0];g.beginPath();g.arc(79,a[1],22,0,7);g.fill()});
  g.fillStyle='#2B2B2B';g.fillRect(1500,330,14,360);g.fillStyle='#1E6B3A';g.fillRect(1330,300,250,80);g.fillStyle='#fff';g.font='700 26px sans-serif';g.fillText('Rua da Aurora',1346,336);g.font='18px sans-serif';g.fillText('Boa Vista',1346,364);
  // carros
  [[300,820,'#C0392B'],[930,840,'#2471A3']].forEach(a=>{const[x,y,co]=a;g.fillStyle=co;rr(g,x,y,300,90,22);g.fill();rr(g,x+50,y-50,190,70,18);g.fill();g.fillStyle='#BFE0F5';g.fillRect(x+66,y-38,70,44);g.fillRect(x+150,y-38,74,44);g.fillStyle='#1B1B1B';g.beginPath();g.arc(x+70,y+92,32,0,7);g.arc(x+230,y+92,32,0,7);g.fill();g.fillStyle='#F7DC6F';g.fillRect(x+280,y+24,16,16)});
  return c}
function cenaEscada(){const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');
  g.fillStyle='#7C8796';g.fillRect(0,0,1600,1200);
  let y=60,h=40;const vx=800;
  for(let k=0;k<16;k++){const s=0.35+k*0.075,w=1500*s,x=vx-w/2;const th=h*1.4,rh=h;
    g.fillStyle='#D8D3CA';g.fillRect(x,y,w,th);g.strokeStyle='rgba(80,70,60,.45)';g.lineWidth=2;for(let i=1;i<10;i++){g.beginPath();g.moveTo(x+w*i/10,y);g.lineTo(x+w*i/10,y+th);g.stroke()}
    g.fillStyle='#E7B416';g.fillRect(x,y+th-8*s,w,8*s);g.fillStyle='#9C948A';g.fillRect(x,y+th,w,rh);
    y+=th+rh;h*=1.13;if(y>1200)break}
  // corrimão
  g.strokeStyle='#C9CED6';g.lineWidth=14;g.beginPath();g.moveTo(560,0);g.lineTo(40,1200);g.moveTo(1040,0);g.lineTo(1560,1200);g.stroke();
  g.strokeStyle='#5B6370';g.lineWidth=4;for(let i=0;i<9;i++){const t=i/8;g.beginPath();g.moveTo(560-520*t,1200*t);g.lineTo(560-520*t,1200*t+120);g.moveTo(1040+520*t,1200*t);g.lineTo(1040+520*t,1200*t+120);g.stroke()}
  return c}
const CENAS={},FOTOS={};
// foto real da cena (em /lentes/cenas); enquanto carrega, usa o desenho
function cena(k,cb){const f=FOTOS[k];if(f&&f.ok)return f.img;
  if(!f){const im=new Image();const o=FOTOS[k]={img:im,ok:false,cbs:[]};im.onload=()=>{o.ok=true;o.cbs.splice(0).forEach(fn=>{try{fn()}catch(e){}})};im.src='/lentes/cenas/'+k+'.jpg'}
  if(cb)FOTOS[k].cbs.push(cb);
  if(!CENAS[k])CENAS[k]=k==='rua'?cenaRua():k==='escada'?cenaEscada():cenaEscritorio();return CENAS[k]}

/* ---------- WebGL: lente com zonas nítidas e borradas ---------- */
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D T;uniform vec2 R;uniform vec4 C;uniform float W,V,A,t;uniform vec2 L,LC;
vec3 tx(vec2 u){return texture2D(T,clamp(C.zw+u*C.xy,0.001,.999)).rgb;}
void main(){vec2 px=v*R;vec2 q=(px-LC)/L;float s=pow(abs(q.x),3.)+pow(abs(q.y),3.);vec2 uv=v;uv.x+=A*.018*sin(t*.8);
 float fw=10./L.y;vec3 col;
 if(s>1.){col=tx(uv)*.42;}else{
  float lx=q.x,ly=(q.y+1.)*.5,b;
  if(V>.5){b=(1.-W)*smoothstep(.62,.98,abs(lx))*.9;}
  else{float far=.5+.44*W,mid=.09+.24*W,nea=.22+.4*W;float m1=smoothstep(.30,.48,ly),m2=smoothstep(.58,.76,ly);float cw=mix(mix(far,mid,m1),nea,m2);
   b=smoothstep(cw,cw+.24,abs(lx));b*=mix(.5,1.,smoothstep(.15,.5,ly));}
  vec2 d=vec2(0.);
  if(V<.5){d.x+=sign(lx)*b*.016*(.4+ly)*(1.3-W);d.y+=b*.011*abs(lx);d+=b*(1.25-W)*vec2(.007*sin(ly*11.+lx*5.),.006*cos(lx*9.+ly*3.));}
  d+=A*b*vec2(sin(ly*16.+t*2.3+lx*6.),cos(lx*12.+ly*5.+t*1.8))*.018;
  float r=b*(.009+.021*(1.-W*.6));vec3 a=tx(uv+d);
  for(int i=0;i<20;i++){float fi=float(i);float an=fi*2.39996;float rr=sqrt((fi+.5)/20.)*r;a+=tx(uv+d+vec2(cos(an),sin(an)*R.x/R.y)*rr);}
  col=a/21.;vec2 ca=vec2(sign(lx)*b*.006*(1.25-W),0.);col.r=mix(col.r,tx(uv+d+ca).r,.55*b);col.b=mix(col.b,tx(uv+d-ca).b,.55*b);
  col=mix(col,col*vec3(1.,.97,.94),.25*b);col*=1.-.07*smoothstep(.75,1.,s);}
 float e=smoothstep(1.,1.+fw*.25,s)*(1.-smoothstep(1.+fw*.75,1.+fw,s));
 col=mix(col,vec3(.11,.13,.18)+.12*smoothstep(.0,1.,-q.y),e);
 gl_FragColor=vec4(col,1.);}`;
function glCriar(cv){const gl=cv.getContext('webgl',{antialias:false,preserveDrawingBuffer:false})||cv.getContext('experimental-webgl');if(!gl)return null;
  const sh=(tp,src)=>{const s=gl.createShader(tp);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  const U={};['T','R','C','W','V','A','t','L','LC'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  let tw=1,th=1;
  return {fonte(src){const w=src.videoWidth||src.naturalWidth||src.width,h=src.videoHeight||src.naturalHeight||src.height;if(!w||!h)return false;tw=w;th=h;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);return true},
    desenhar(vs,tm){const H=cv.height;gl.clearColor(.03,.05,.09,1);gl.clear(gl.COLOR_BUFFER_BIT);
      vs.forEach(o=>{gl.viewport(o.x,H-o.y-o.h,o.w,o.h);const va=o.w/o.h,ta=tw/th;let sx=1,sy=1;if(va>ta)sy=ta/va;else sx=va/ta;
        gl.uniform2f(U.R,o.w,o.h);gl.uniform4f(U.C,sx,sy,(1-sx)/2,(1-sy)/2);gl.uniform1f(U.W,o.W);gl.uniform1f(U.V,o.V);gl.uniform1f(U.A,o.A||0);gl.uniform1f(U.t,tm||0);gl.uniform2f(U.L,o.lw/2,o.lh/2);gl.uniform2f(U.LC,o.cx,o.cy);gl.uniform1i(U.T,0);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})}}}

/* perfis de campo: W = largura das zonas nítidas (0 estreita, 1 larga) */
const PERFIS=[
  {id:'vs-c',n:'Visão simples comum',V:1,W:.35,d:'Nítida no centro, perde um pouco de foco nas bordas.'},
  {id:'vs-d',n:'Visão simples digital',V:1,W:1,d:'Nítida de ponta a ponta.'},
  {id:'mf-c',n:'Popular (convencional)',V:0,W:.12,d:'Corredor estreito e muita distorção nas laterais: para ver dos lados, precisa virar a cabeça.'},
  {id:'mf-s',n:'Semi digital (Haytek, Perego)',V:0,W:.42,d:'Corredor mais largo e menos distorção lateral, com adaptação mais fácil.'},
  {id:'mf-d',n:'Digital StarVison',V:0,W:.68,d:'Feita no grau de cada olho: campos amplos para longe, meia distância e perto, e quase sem distorção nas laterais.'},
  {id:'mf-p',n:'Multifocal digital premium',V:0,W:.9,d:'Os campos mais amplos e a adaptação mais rápida.'}];
function perfilDaLente(l){const n=(l.nome+' '+(l.tipo||'')).toUpperCase();const multi=/MULT|PROGRESS|BIFOC|OCUPAC/.test(n);
  const prem=/PREMIUM|XR|PHYSIO|SMART|INFINIT|UNIQUE|X SERIES|ELITE|TOP/.test(n),dig=/DIGITAL|FREE ?FORM|STARVIS|STARVIS|STAR VIS/.test(n),semi=/SEMI|E?SPACE|KODAK|PRECISE|NETWORK|HAYTE[KC]|PEREGO|RAYTE[KC]/.test(n),pop=/POL[UI]LAR|POPULAR|CONVENC/.test(n);
  if(!multi)return dig||prem?'vs-d':'vs-c';return prem?'mf-p':semi&&!dig?'mf-s':dig?'mf-d':pop?'mf-c':'mf-c'}
function opcoesLentes(){const base=PERFIS.map(p=>({v:p.id,n:p.n,p:p.id}));const minhas=(CTX.lentes||[]).map((l,i)=>({v:'l'+i,n:l.nome,p:perfilDaLente(l)}));return {base,minhas}}
const perfil=id=>PERFIS.find(p=>p.id===id)||PERFIS[2];

/* ---------- ferramenta: campo de visão (e flutuação) ---------- */
function montarCampo(box,modo){
  const flut=modo==='flut';
  const st={pos:[[.5,.5],[.5,.5],[.5,.5]],mvq:false,cena:flut?'escada':'escritorio',a:'mf-c',b:flut?'mf-d':'mf-s',c:'mf-d',m:3,video:null,stream:null,img:null,raf:0,t0:performance.now(),sem:true};
  const op=opcoesLentes();const nomeOp=v=>{const o=op.base.concat(op.minhas).find(x=>x.v===v);return o?o.n:''};const perfOp=v=>{const o=op.base.concat(op.minhas).find(x=>x.v===v);return perfil(o?o.p:v)};
  const sel=(k)=>'<select class="dx-sel" data-k="'+k+'" aria-label="Lente '+k.toUpperCase()+'">'+'<optgroup label="Tipos de lente">'+op.base.map(o=>'<option value="'+o.v+'"'+(st[k]===o.v?' selected':'')+'>'+esc(o.n)+'</option>').join('')+'</optgroup>'+(op.minhas.length?'<optgroup label="Lentes da ótica">'+op.minhas.map(o=>'<option value="'+o.v+'">'+esc(o.n)+'</option>').join('')+'</optgroup>':'')+'</select>';
  box.innerHTML='<div class="dx-stage"><canvas></canvas><div class="dx-tags"></div></div><div class="dx-ctl">'+
    (flut?'<p class="dx-note">Mostre ao cliente a sensação de “chão andando” nas laterais da lente. A imagem balança como quando a pessoa caminha.</p><div class="dx-row"><button class="dx-ch" data-f="sem">Sem estabilidade</button><button class="dx-ch" data-f="com">Com estabilidade</button><button class="dx-ch" data-f="cmp">Comparar as duas</button></div>'+
      '<div class="dx-row"><span class="dx-lb">Cenário</span><button class="dx-ch" data-c="escada">Escada</button><button class="dx-ch" data-c="rua">Rua</button><button class="dx-ch" data-c="camera">Câmera</button></div>'
    :'<div class="dx-row"><span class="dx-lb">Cenário</span><button class="dx-ch" data-c="escritorio">Escritório</button><button class="dx-ch" data-c="rua">Rua</button><button class="dx-ch" data-c="camera">Câmera ao vivo</button><button class="dx-ch" data-c="foto">Foto</button><input type="file" accept="image/*" hidden></div>'+
      '<div class="dx-row"><span class="dx-lb">Lente A</span>'+sel('a')+'</div><div class="dx-row dx-rb"><span class="dx-lb">Lente B</span>'+sel('b')+'</div><div class="dx-row dx-rc"><span class="dx-lb">Lente C</span>'+sel('c')+'</div>'+
      '<p class="dx-note">Passe o dedo ou o mouse na imagem para mover a lente e ver onde fica nítido.</p><div class="dx-row"><button class="dx-ch" data-m="1">Só a lente A</button><button class="dx-ch" data-m="2">Comparar A e B</button><button class="dx-ch" data-m="3">Comparar as 3</button></div><p class="dx-note dx-desc"></p>')+'</div>';
  const cv=$('canvas',box),stage=$('.dx-stage',box),tags=$('.dx-tags',box);let G=null;
  try{G=glCriar(cv)}catch(e){G=null}
  if(!G){stage.insertAdjacentHTML('beforeend','<div class="dx-msg">Este aparelho não consegue mostrar a simulação (WebGL desligado). Tente no Chrome ou Safari atualizado.</div>');return ()=>{}}
  let vivo=true;const fonte=()=>st.cena==='camera'?st.video:st.cena==='foto'?st.img:cena(st.cena,()=>{if(vivo)redesenhar(true)});
  function vistas(){const dpr=Math.min(1.5,window.devicePixelRatio||1);const W=Math.round(stage.clientWidth*dpr),H=Math.round(stage.clientHeight*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const n=flut?(st.sem==='cmp'?2:1):st.m;const vert=H>W*0.9;const vs=[];const gap=Math.round(6*dpr);
    for(let i=0;i<n;i++){const w=vert||n===1?W:Math.floor((W-gap*(n-1))/n),h=vert&&n>1?Math.floor((H-gap*(n-1))/n):H;const x=vert||n===1?0:i*(w+gap),y=vert&&n>1?i*(h+gap):0;
      let p,nome;if(flut){const com=n===2?i===1:st.sem==='com';p=com?{V:0,W:.78,A:.12}:{V:0,W:.2,A:1};nome=com?'Com estabilidade':'Sem estabilidade'}else{const k='abc'[i];p=perfOp(st[k]);nome=(n>1?k.toUpperCase()+' · ':'')+nomeOp(st[k])}
      const lw=Math.min(w*.8,h*.78*1.45),lh=lw/1.45;const ps=st.pos[i]||st.pos[0];const cx=Math.max(lw*.42,Math.min(w-lw*.42,ps[0]*w)),cy=Math.max(lh*.4,Math.min(h-lh*.4,ps[1]*h));
      vs.push({x,y,w,h,lw,lh,cx,cy,V:p.V,W:p.W,A:p.A||0,nome,multi:!p.V,dpr})}
    return vs}
  function rotulos(vs){tags.innerHTML=vs.map(o=>{const d=o.dpr,X=o.x/d,Y=o.y/d,w=o.w/d,h=o.h/d,lw=o.lw/d,lh=o.lh/d,cx=o.cx/d,cy=o.cy/d;const lx=X+cx-lw/2+lw*.06;
    return '<span class="dx-tag" style="left:'+(X+8)+'px;top:'+(Y+8)+'px">'+esc(o.nome)+'</span>'+(o.multi&&!flut?[['Longe',.2],['Meia distância',.52],['Perto',.84]].map(z=>'<span class="dx-tag z" style="left:'+lx+'px;top:'+(Y+cy-lh/2+lh*z[1]-9)+'px">'+z[0]+'</span>').join(''):'')}).join('')}
  let pronto=false;
  function quadro(){st.raf=0;const f=fonte();if(!f)return;if(st.cena==='camera'){if(!st.video||st.video.readyState<2){st.raf=requestAnimationFrame(quadro);return}G.fonte(st.video)}else if(!pronto){pronto=G.fonte(f)}
    const vs=vistas();G.desenhar(vs,(performance.now()-st.t0)/1000);
    if(st.cena==='camera'||flut)st.raf=requestAnimationFrame(quadro)}
  function redesenhar(nova){if(nova)pronto=false;rotulos(vistas());cancelAnimationFrame(st.raf);st.raf=requestAnimationFrame(quadro)}
  function pararCam(){if(st.stream){st.stream.getTracks().forEach(t=>t.stop());st.stream=null}st.video=null}
  async function abrirCam(){pararCam();try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});st.stream=s;const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.srcObject=s;await v.play();st.video=v;redesenhar(true)}
    catch(e){st.cena=flut?'escada':'escritorio';marcar();redesenhar(true);aviso('Não consegui abrir a câmera. Libere o acesso à câmera para este site.')}}
  function aviso(t){const m=document.createElement('div');m.className='dx-tag';m.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%);white-space:normal;text-align:center;max-width:80%;padding:10px 14px';m.textContent=t;stage.appendChild(m);setTimeout(()=>m.remove(),3500)}
  function marcar(){$$('[data-c]',box).forEach(b=>b.classList.toggle('on',b.dataset.c===st.cena));$$('[data-m]',box).forEach(b=>b.classList.toggle('on',+b.dataset.m===st.m));$$('[data-f]',box).forEach(b=>b.classList.toggle('on',b.dataset.f===st.sem));
    box.classList.toggle('dx-m3',!flut&&st.m===3);
    const rb=$('.dx-rb',box);if(rb)rb.style.display=st.m>=2?'':'none';const rc=$('.dx-rc',box);if(rc)rc.style.display=st.m===3?'':'none';
    const d=$('.dx-desc',box);if(d){d.innerHTML=['a','b','c'].slice(0,st.m).map(k=>(st.m>1?'<b>'+k.toUpperCase()+':</b> ':'')+esc(perfOp(st[k]).d)).join('<br>')}}
  if(flut)st.sem='cmp';
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.c){const c=b.dataset.c;if(c==='foto'){$('input[type=file]',box).click();return}pararCam();st.cena=c;marcar();if(c==='camera')abrirCam();else redesenhar(true)}
    else if(b.dataset.m){st.m=+b.dataset.m;vsAtual=[];marcar();redesenhar()}
    else if(b.dataset.f){st.sem=b.dataset.f;marcar();redesenhar()}});
  box.addEventListener('change',e=>{const t=e.target;if(t.dataset.k){st[t.dataset.k]=t.value;marcar();redesenhar()}
    else if(t.type==='file'&&t.files[0]){const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);st.img=c;pararCam();st.cena='foto';marcar();redesenhar(true)};im.src=URL.createObjectURL(t.files[0]);t.value=''}});
  // a lente acompanha o mouse ou o dedo (como olhar por ela movendo a cabeça); desenha no máximo 1 vez por quadro
  let vsAtual=[];
  function mover(e){const r=cv.getBoundingClientRect();const d=cv.width/(r.width||1);const x=(e.clientX-r.left)*d,y=(e.clientY-r.top)*d;
    const L=vsAtual.length?vsAtual:vistas();const iv=L.findIndex(o=>x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h);if(iv<0)return;const v=L[iv];
    st.pos[iv]=[(x-v.x)/v.w,(y-v.y)/v.h];if(st.mvq)return;st.mvq=true;
    requestAnimationFrame(()=>{st.mvq=false;const vs=vistas();vsAtual=vs;rotulos(vs);if(st.cena!=='camera'&&!flut&&pronto)G.desenhar(vs,(performance.now()-st.t0)/1000);else if(!st.raf)st.raf=requestAnimationFrame(quadro)})}
  cv.addEventListener('pointermove',mover);cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}mover(e)});
  const ro=new ResizeObserver(()=>{vsAtual=[];redesenhar()});ro.observe(stage);
  marcar();redesenhar(true);
  return ()=>{vivo=false;cancelAnimationFrame(st.raf);ro.disconnect();pararCam()}}

/* ---------- ferramenta: espessura e olhar ---------- */
const INDICES=[['1.50','1.50'],['1.53','1.53 Trivex'],['1.56','1.56'],['1.59','1.59 Policarb.'],['1.61','1.61'],['1.67','1.67'],['1.74','1.74']];
const TC={'1.50':2.0,'1.53':1.5,'1.56':1.8,'1.59':1.2,'1.61':1.5,'1.67':1.3,'1.74':1.2};
const DENS={'1.50':1.32,'1.53':1.11,'1.56':1.23,'1.59':1.20,'1.61':1.30,'1.67':1.35,'1.74':1.47};
const FORMATOS=[['ret','Retangular'],['qua','Quadrado'],['red','Redondo'],['gat','Gatinho'],['avi','Aviador']];
function contorno(f,A){const pts=[];const N=96;const B=f==='ret'?A*.62:f==='qua'?A*.86:f==='red'?A*.92:f==='gat'?A*.7:A*.86;const pw=f==='red'?2:f==='qua'?4.2:f==='ret'?3.6:f==='gat'?3:2.6;const a=A/2,b=B/2;
  for(let i=0;i<N;i++){const th=i/N*Math.PI*2,c=Math.cos(th),s=Math.sin(th);let x=a*Math.sign(c)*Math.pow(Math.abs(c),2/pw),y=b*Math.sign(s)*Math.pow(Math.abs(s),2/pw);
    if(f==='gat'){const tp=Math.max(0,-x/a);if(y<0)y-=b*.42*tp*tp;else y*=1-.18*tp;if(x>0&&y>0)y*=.92}
    if(f==='avi'){if(y>0){y*=1.12;x*=1-.22*Math.max(0,x/a)*(y/b)}else{y*=.86}}
    pts.push([x,y])}
  return pts}
function espLente(o){// o: {F,n,pts,dec}: pts em coordenadas da lente (x>0 = lado do nariz)
  const nn=parseFloat(o.n)-1,k=o.F/(2000*nn);const oc=[o.dec,0];const r2=p=>(p[0]-oc[0])**2+(p[1]-oc[1])**2;const rmax2=Math.max.apply(null,o.pts.map(r2));
  const tc=o.F<0?TC[o.n]:1.0+rmax2*k;const t=(x,y)=>Math.max(.6,tc-((x-oc[0])**2+(y-oc[1])**2)*k);
  return {t,tc,oc,bordas:o.pts.map(p=>t(p[0],p[1])),max:Math.max.apply(null,o.pts.map(p=>t(p[0],p[1]))),min:Math.min.apply(null,o.pts.map(p=>t(p[0],p[1])))}}
function dentro(pts,x,y){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function volume(pts,E){let v=0;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=1)for(let y=Math.min(...ys);y<Math.max(...ys);y+=1)if(dentro(pts,x+.5,y+.5))v+=E.t(x+.5,y+.5);return v}
function montarEspessura(box,pre){
  const st=Object.assign({F:-4,a:'1.50',b:'1.67',fmt:'ret',aro:52,vis:'frente',arm:true,ar:true,borda:'polida'},pre||{});
  const chipsIdx=k=>INDICES.map(i=>'<button class="dx-ch'+(st[k]===i[0]?' on':'')+'" data-i="'+k+'|'+i[0]+'">'+i[1]+'</button>').join('');
  box.innerHTML='<div class="dx-stage" style="background:radial-gradient(120% 90% at 50% 30%,#1A2B4D,#070C18)"><div class="dx-svg"></div></div><div class="dx-ctl">'+
    '<div class="dx-row">'+[['frente','Frente'],['perfil','Perfil'],['topo','Vista de cima'],['corte','Corte'],['olhar','Olhar']].map(v=>'<button class="dx-ch" data-v="'+v[0]+'">'+v[1]+'</button>').join('')+'</div>'+
    '<div class="dx-met"></div>'+
    '<div class="dx-row"><span class="dx-lb">Grau</span><div class="dx-step"><button data-g="-1" aria-label="Diminuir grau">−</button><output></output><button data-g="1" aria-label="Aumentar grau">+</button></div><input class="dx-rng" type="range" min="-14" max="8" step="0.25" aria-label="Grau"></div>'+
    '<div class="dx-row"><span class="dx-lb">Lente A</span><span class="dx-ia" style="display:contents">'+chipsIdx('a')+'</span></div>'+
    '<div class="dx-row"><span class="dx-lb">Lente B</span><span class="dx-ib" style="display:contents">'+chipsIdx('b')+'</span></div>'+
    '<div class="dx-row"><span class="dx-lb">Armação</span>'+FORMATOS.map(f=>'<button class="dx-ch" data-f="'+f[0]+'">'+f[1]+'</button>').join('')+'</div>'+
    '<div class="dx-row"><button class="dx-ch" data-t="arm">Mostrar armação</button><button class="dx-ch" data-t="ar">Antirreflexo</button><button class="dx-ch" data-b="polida">Borda polida</button><button class="dx-ch" data-b="fosca">Borda fosca</button></div>'+
    '<p class="dx-note">Use o grau mais forte da receita (esférico somado ao cilíndrico). A espessura é uma estimativa para a armação de '+st.aro+' mm e serve para comparar as lentes.</p></div>';
  const view=$('.dx-svg',box),met=$('.dx-met',box),out=$('output',box),rng=$('.dx-rng',box);
  function calc(){const pts=contorno(st.fmt,st.aro);const dec=Math.max(0,(st.aro+18)/2-31);const A=espLente({F:st.F,n:st.a,pts,dec}),B=espLente({F:st.F,n:st.b,pts,dec});
    const vA=volume(pts,A),vB=volume(pts,B);return {pts,A,B,gA:vA*DENS[st.a]/1000,gB:vB*DENS[st.b]/1000}}
  const P=(pts,ox,flip)=>pts.map(p=>[(flip?-p[0]:p[0])+ox,p[1]]);
  const path=pts=>'M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z';
  function anel(pts,E,ox,flip,cor){// faixa da borda (quanto mais grossa, mais larga) + anéis
    const cx=(flip?-E.oc[0]:E.oc[0])+ox;const pp=P(pts,ox,flip);const inn=pp.map((p,i)=>{const dx=p[0]-cx,dy=p[1],d=Math.hypot(dx,dy)||1;const w=Math.min(d*.6,E.bordas[i]*.62);return [p[0]-dx/d*w,p[1]-dy/d*w]});
    let s='<path d="'+path(pp)+' '+path(inn.slice().reverse())+'" fill-rule="evenodd" fill="'+(st.borda==='fosca'?'url(#dxbf)':'url(#dxbp)')+'" fill-opacity="'+(st.borda==='fosca'?.88:1)+'"/>';
    const n=st.F<0?Math.min(6,Math.floor(E.max/1.6)):0;for(let r=1;r<=n;r++){const f=r/(n+1);s+='<path d="'+path(pp.map((p,i)=>[p[0]+(inn[i][0]-p[0])*f,p[1]+(inn[i][1]-p[1])*f]))+'" fill="none" stroke="rgba(255,255,255,'+(st.ar?.10:.22)+')" stroke-width=".35"/>'}
    return s}
  const defs='<defs>'+
    '<linearGradient id="dxbp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F7FB" stop-opacity=".95"/><stop offset=".3" stop-color="#8FA9C0" stop-opacity=".9"/><stop offset=".5" stop-color="#4E6A82" stop-opacity=".92"/><stop offset=".72" stop-color="#9BB4CA" stop-opacity=".9"/><stop offset="1" stop-color="#F4F8FC" stop-opacity=".95"/></linearGradient>'+
    '<linearGradient id="dxbf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF2F6"/><stop offset=".5" stop-color="#C9D2DC"/><stop offset="1" stop-color="#E6EBF0"/></linearGradient>'+
    '<radialGradient id="dxln" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".16"/><stop offset=".55" stop-color="#B8D2EE" stop-opacity=".06"/><stop offset="1" stop-color="#7FA2C8" stop-opacity=".16"/></radialGradient>'+
    '<linearGradient id="dxfr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A5366"/><stop offset=".45" stop-color="#151A24"/><stop offset="1" stop-color="#303848"/></linearGradient>'+
    '<linearGradient id="dxcsA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3F7FB" stop-opacity=".95"/><stop offset=".35" stop-color="#9DB3C8" stop-opacity=".85"/><stop offset=".6" stop-color="#5C7790" stop-opacity=".85"/><stop offset="1" stop-color="#E9F0F7" stop-opacity=".95"/></linearGradient>'+
    '<linearGradient id="dxcsB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF6FF" stop-opacity=".95"/><stop offset=".35" stop-color="#7FC2F2" stop-opacity=".85"/><stop offset=".6" stop-color="#3D7FB5" stop-opacity=".85"/><stop offset="1" stop-color="#DDF0FF" stop-opacity=".95"/></linearGradient>'+
    '<filter id="dxsh" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>'+
    '<linearGradient id="dxsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B999"/><stop offset="1" stop-color="#D49C7B"/></linearGradient></defs>';
  // reflexos: um brilho suave sempre (vidro de verdade) e reflexos fortes quando não tem antirreflexo; com antirreflexo, leve tom verde
  const brilho=(pts,ox,flip)=>{const a=st.aro,cx=ox-(flip?-1:1)*a*.12,cy=-a*.14;
    let s='<path d="M'+(cx-a*.22)+' '+(cy+a*.06)+' Q'+(cx-a*.12)+' '+(cy-a*.12)+' '+(cx+a*.14)+' '+(cy-a*.1)+'" fill="none" stroke="#fff" stroke-opacity="'+(st.ar?.22:.55)+'" stroke-width="'+(a*.035)+'" stroke-linecap="round"/>';
    if(st.ar)s+='<path d="M'+(ox-a*.3)+' '+(a*.2)+' Q'+ox+' '+(a*.3)+' '+(ox+a*.3)+' '+(a*.16)+'" fill="none" stroke="#7DFFB0" stroke-opacity=".13" stroke-width="'+(a*.05)+'" stroke-linecap="round"/>';
    else s+='<ellipse cx="'+(ox+a*.16)+'" cy="'+(a*.12)+'" rx="'+a*.12+'" ry="'+a*.04+'" fill="#fff" fill-opacity=".42" transform="rotate(-24 '+(ox+a*.16)+' '+(a*.12)+')"/><ellipse cx="'+(ox-a*.05)+'" cy="'+(-a*.02)+'" rx="'+a*.3+'" ry="'+a*.2+'" fill="#fff" fill-opacity=".10"/>';
    return '<g clip-path="url(#dxcl'+(flip?'b':'a')+')">'+s+'</g>'};
  const arm=(pts,ox,flip)=>st.arm?'<path d="'+path(P(pts,ox,flip))+'" fill="none" stroke="url(#dxfr)" stroke-width="2.8" stroke-linejoin="round"/><path d="'+path(P(pts,ox,flip))+'" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".45" transform="translate(0 -.9)"/>':'<path d="'+path(P(pts,ox,flip))+'" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".35"/>';
  const rot=(x,y,t,sz,c)=>'<text x="'+x+'" y="'+y+'" fill="'+(c||'#DCE6F8')+'" font-size="'+(sz||4.2)+'" font-family="sans-serif" font-weight="700" text-anchor="middle">'+esc(t)+'</text>';
  function frente(R,olhar){const ox=st.aro/2+9;const ys=R.pts.map(p=>p[1]),top=Math.min(...ys),bot=Math.max(...ys);const W=2*ox+st.aro+16;let s='';
    if(olhar){const M=1/(1-.012*st.F);s+='<clipPath id="dxca"><path d="'+path(P(R.pts,-ox,false))+'"/></clipPath><clipPath id="dxcb"><path d="'+path(P(R.pts,ox,true))+'"/></clipPath>';
      const rosto=rostoSvg();s+=rosto;[['dxca',-ox,false,R.A],['dxcb',ox,true,R.B]].forEach(z=>{const cx=(z[2]?-z[3].oc[0]:z[3].oc[0])+z[1];s+='<g clip-path="url(#'+z[0]+')"><g transform="translate('+cx+' 0) scale('+M.toFixed(4)+') translate('+(-cx)+' 0)">'+rosto+'</g></g>'})}
    s+='<clipPath id="dxcla"><path d="'+path(P(R.pts,-ox,false))+'"/></clipPath><clipPath id="dxclb"><path d="'+path(P(R.pts,ox,true))+'"/></clipPath>';if(!olhar)s+='<ellipse cx="0" cy="'+(bot+4)+'" rx="'+(ox+st.aro*.45)+'" ry="3.2" fill="#000" opacity=".45" filter="url(#dxsh)"/>';s+='<path d="'+path(P(R.pts,-ox,false))+'" fill="url(#dxln)"/><path d="'+path(P(R.pts,ox,true))+'" fill="url(#dxln)"/>';
    s+=anel(R.pts,R.A,-ox,false)+anel(R.pts,R.B,ox,true)+brilho(R.pts,-ox,false)+brilho(R.pts,ox,true)+arm(R.pts,-ox,false)+arm(R.pts,ox,true);
    if(st.arm)s+='<path d="M'+(-ox+st.aro/2-1)+' '+(top*.55)+' Q0 '+(top*.9)+' '+(ox-st.aro/2+1)+' '+(top*.55)+'" fill="none" stroke="url(#dxfr)" stroke-width="2.4"/>'+[-1,1].map(k=>'<path d="M'+(k*7.5)+' '+(top*.15)+' q'+(k*1.6)+' 4 '+(k*.4)+' 8" fill="none" stroke="#C9D3DF" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>').join('');
    s+=olhar?'':rot(-ox,bot+9,'A · '+st.a)+rot(ox,bot+9,'B · '+st.b,4.2,'#7CC8FF');
    return '<svg viewBox="'+(-W/2)+' '+(top-8)+' '+W+' '+(bot-top+22)+'" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%">'+defs+s+'</svg>'}
  function rostoSvg(){return '<g><rect x="-130" y="-90" width="260" height="190" fill="#CFD2D6"/><image href="/lentes/cenas/rosto.jpg" x="-118.5" y="-58.4" width="237.4" height="158.3" preserveAspectRatio="none"/></g>'}
  function silhueta(R,eixo){// espessura máxima ao longo de x (vista de cima) ou y (perfil)
    const E=[R.A,R.B],out=[];E.forEach((Ee,j)=>{const xs=R.pts.map(p=>p[eixo]);const lo=Math.min(...xs),hi=Math.max(...xs);const arr=[];for(let u=lo;u<=hi+1e-6;u+=(hi-lo)/60){let m=0;for(let w=-40;w<=40;w+=.8){const x=eixo?w:u,y=eixo?u:w;if(dentro(R.pts,x,y))m=Math.max(m,Ee.t(x,y))}arr.push([u,m||Ee.min])}out.push(arr)});return out}
  function curva(arr,ox,flip,Rb,yb,ex){ex=ex||1;// frente curva com base e trás = frente + espessura (vista em corte/silhueta)
    const f=arr.map(p=>{const u=flip?-p[0]:p[0];const z=Rb-Math.sqrt(Math.max(0,Rb*Rb-u*u));return [u+ox,yb+z,yb+z+p[1]*ex]});
    return 'M'+f.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'L'+f.slice().reverse().map(p=>p[0].toFixed(2)+' '+p[2].toFixed(2)).join('L')+'Z'}
  const cor=(k)=>k?'url(#dxcsB)':'url(#dxcsA)';
  function topo(R){const S=silhueta(R,0);const ox=st.aro/2+9;const Rb=st.F<0?130:90;const mx=Math.max(R.A.max,R.B.max,R.A.tc,R.B.tc);let s='';
    [[S[0],-ox,false,0,R.A,st.a],[S[1],ox,true,1,R.B,st.b]].forEach(z=>{s+='<path d="'+curva(z[0],z[1],z[2],Rb,0,2)+'" fill="'+cor(z[3])+'" stroke="'+(z[3]?'#7CC8FF':'#E6EEF9')+'" stroke-width=".4"/>'+rot(z[1],2*mx+16,(z[3]?'B · ':'A · ')+z[5],4.2,z[3]?'#7CC8FF':0)+rot(z[1],2*mx+22,'borda até '+num(z[4].max,1)+' mm',3.4,'#9DB0D3')});
    if(st.arm)s+='<path d="M'+(-ox-st.aro/2-2)+' -1.5 L'+(ox+st.aro/2+2)+' -1.5" stroke="#2A3142" stroke-width="2.2"/>';
    const W=2*ox+st.aro+14;return '<svg viewBox="'+(-W/2)+' -10 '+W+' '+(2*mx+46)+'" style="width:100%;height:100%">'+defs+s+rot(0,2*mx+32,'espessura desenhada 2 vezes maior para ver melhor',3,'#7F93B8')+'</svg>'}
  function perfil(R){const S=silhueta(R,1);const Rb=st.F<0?130:90;const ys=R.pts.map(p=>p[1]);const top=Math.min(...ys),bot=Math.max(...ys);const mx=Math.max(R.A.max,R.B.max,R.A.tc,R.B.tc);let s='';
    [[S[0],-28,0,R.A,st.a],[S[1],28,1,R.B,st.b]].forEach(z=>{const f=z[0].map(p=>{const u=p[0];const zz=Rb-Math.sqrt(Rb*Rb-u*u);return [z[1]+zz,u,z[1]+zz+p[1]*2]});
      s+='<path d="M'+f.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'L'+f.slice().reverse().map(p=>p[2].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z" fill="'+cor(z[2])+'" stroke="'+(z[2]?'#7CC8FF':'#E6EEF9')+'" stroke-width=".4"/>'+rot(z[1]+mx,bot+9,(z[2]?'B · ':'A · ')+z[4],4.2,z[2]?'#7CC8FF':0)+rot(z[1]+mx,bot+15,'até '+num(z[3].max,1)+' mm',3.4,'#9DB0D3')});
    return '<svg viewBox="-60 '+(top-8)+' 120 '+(bot-top+30)+'" style="width:100%;height:100%">'+defs+s+rot(0,bot+21,'espessura desenhada 2 vezes maior para ver melhor',3,'#7F93B8')+'</svg>'}
  function corte(R){const lo=Math.min(...R.pts.map(p=>p[0])),hi=Math.max(...R.pts.map(p=>p[0]));const Rb=st.F<0?130:90;let s='';const mx=Math.max(R.A.max,R.B.max,R.A.tc,R.B.tc);
    [[R.A,st.a,0,0],[R.B,st.b,1,mx+22]].forEach(z=>{const E=z[0],arr=[];for(let x=lo;x<=hi+1e-6;x+=(hi-lo)/80)arr.push([x,E.t(x,0)]);
      s+='<path d="'+curva(arr,0,false,Rb,z[3])+'" fill="'+cor(z[2])+'" stroke="'+(z[2]?'#7CC8FF':'#E6EEF9')+'" stroke-width=".35"/>';
      const tn=E.t(hi,0),tt=E.t(lo,0),y0=z[3];const zf=u=>Rb-Math.sqrt(Rb*Rb-u*u);
      s+=rot(0,y0-4,(z[2]?'B · ':'A · ')+z[1],4,z[2]?'#7CC8FF':0)+rot(lo+5,y0+zf(lo)+tt+6,num(tt,1)+' mm',3.3,'#C7D4EE')+rot(hi-5,y0+zf(hi)+tn+6,num(tn,1)+' mm',3.3,'#C7D4EE')+rot(E.oc[0],y0+zf(E.oc[0])+E.tc+6,'centro '+num(E.tc,1),3.3,'#C7D4EE')});
    return '<svg viewBox="'+(lo-6)+' -12 '+(hi-lo+12)+' '+(2*mx+56)+'" style="width:100%;height:100%">'+defs+s+rot(lo+6,2*mx+34,'← lado de fora',2.8,'#9DB0D3')+rot(hi-7,2*mx+34,'lado do nariz →',2.8,'#9DB0D3')+rot((lo+hi)/2,2*mx+40,'corte na altura da pupila',2.8,'#7F93B8')+'</svg>'}
  function pinta(){const R=calc();out.textContent=grauTxt(st.F);rng.value=st.F;
    const fA=R.A.max,fB=R.B.max,c=st.F>0;const ref=c?[R.A.tc,R.B.tc]:[fA,fB];const pct=Math.round((1-ref[1]/ref[0])*100),pg=Math.round((1-R.gB/R.gA)*100);
    const M=1/(1-.012*st.F),pm=Math.round((M-1)*100);
    met.innerHTML='<div><span>A · '+st.a+'</span><b>'+num(ref[0],1)+' mm</b><span>'+(c?'centro':'borda')+' · '+num(R.gA,1)+' g</span></div><div class="mid"><b>'+(st.vis==='olhar'?(pm?Math.abs(pm)+'%':'0%'):(pct>0?pct+'%':pct<0?'+'+(-pct)+'%':'igual'))+'</b><span>'+(st.vis==='olhar'?(pm<0?'olho menor':pm>0?'olho maior':'sem mudança'):pct>0?'mais fina':pct<0?'mais grossa':'')+'</span></div><div><span style="color:#7CC8FF">B · '+st.b+'</span><b style="color:#7CC8FF">'+num(ref[1],1)+' mm</b><span>'+(c?'centro':'borda')+' · '+num(R.gB,1)+' g'+(pg>0?' · '+pg+'% mais leve':'')+'</span></div>';
    view.innerHTML=st.vis==='topo'?topo(R):st.vis==='perfil'?perfil(R):st.vis==='corte'?corte(R):frente(R,st.vis==='olhar');
    $$('[data-v]',box).forEach(b=>b.classList.toggle('on',b.dataset.v===st.vis));$$('[data-f]',box).forEach(b=>b.classList.toggle('on',b.dataset.f===st.fmt));
    $$('[data-i]',box).forEach(b=>{const[k,v]=b.dataset.i.split('|');b.classList.toggle('on',st[k]===v)});$('[data-t=arm]',box).classList.toggle('on',st.arm);$('[data-t=ar]',box).classList.toggle('on',st.ar);$$('[data-b]',box).forEach(b=>b.classList.toggle('on',b.dataset.b===st.borda))}
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.v)st.vis=d.v;else if(d.f)st.fmt=d.f;else if(d.i){const[k,v]=d.i.split('|');st[k]=v}else if(d.t)st[d.t]=!st[d.t];else if(d.b)st.borda=d.b;else if(d.g)st.F=Math.max(-14,Math.min(8,st.F+(+d.g)*.25));else return;pinta()});
  rng.addEventListener('input',()=>{st.F=parseFloat(rng.value);pinta()});
  pinta();return ()=>{}}

/* ---------- ferramenta: medir DNP (pupilômetro pela foto) ---------- */
function montarDNP(box){
  // passo a passo: foto -> referência -> um ponto por vez -> resultado
  const st={img:null,ref:'arm',aro:52,dist:40,alt:true,i:0,pts:{},z:1,base:1,ox:0,oy:0,ptr:new Map(),pinch:null,drag:null,lupa:null};
  const P={pd:['Pupila do olho direito','#4AB0F5','Toque bem no centro da pupila do olho direito do cliente. Na foto, é o olho que fica do lado esquerdo.'],
    pe:['Pupila do olho esquerdo','#4AB0F5','Agora toque no centro da pupila do olho esquerdo do cliente (lado direito da foto).'],
    nz:['Centro do nariz','#FFD166','Confira o ponto amarelo: ele deve ficar no meio do nariz, entre os olhos. Arraste se precisar.'],
    r1:['','#FF7AA2',''],r2:['','#FF7AA2',''],c1:['Ponta esquerda do cartão','#C792EA','Toque na ponta esquerda do cartão que está na testa.'],c2:['Ponta direita do cartão','#C792EA','Toque na ponta direita do cartão.'],
    en:['Lado do nariz da lente esquerda','#FF7AA2','Toque na borda da lente esquerda do lado do nariz. A distância entre as duas lentes é a ponte.'],
    rt:['Borda de cima da lente direita','#7EE081','Toque no ponto mais alto da borda da lente direita.'],
    bd:['Borda de baixo da lente direita','#7EE081','Toque no ponto mais baixo da borda da lente direita.'],
    be:['Borda de baixo da lente esquerda','#7EE081','Toque no ponto mais baixo da borda da lente esquerda.'],
    rd:['Ponto mais longe do centro (lente direita)','#FFA94D','Toque no ponto da borda da lente direita que fica mais longe do centro dela (normalmente um canto). Serve para a diagonal maior.']};
  const refTxt=k=>k==='r1'?['Lado de fora da lente direita','Toque na borda de fora da lente direita da armação (a ponta mais à esquerda dela, na foto).']:['Lado do nariz da lente direita','Toque na borda da mesma lente do lado do nariz (a ponta mais à direita dela).'];
  const nome=k=>k==='r1'||k==='r2'?refTxt(k)[0]:P[k][0],dica=k=>k==='r1'||k==='r2'?refTxt(k)[1]:P[k][2];
  const passos=()=>['foto','ref','pd','pe','nz'].concat(st.ref==='cart'?['c1','c2']:[]).concat(st.ref==='arm'||st.alt?['r1','r2']:[]).concat(st.alt?['en','rt','bd','be','rd']:[]).concat(['fim']);
  const cur=()=>passos()[st.i];
  box.innerHTML='<div class="dx-stage"><canvas></canvas><div class="dx-zm" style="position:absolute;right:10px;top:10px;display:none;flex-direction:column;gap:6px;z-index:2"><button class="dx-x" data-z="1" aria-label="Aproximar" style="width:44px;height:44px;font-size:22px">+</button><button class="dx-x" data-z="-1" aria-label="Afastar" style="width:44px;height:44px;font-size:22px">−</button><button class="dx-x" data-z="0" aria-label="Ver a foto inteira" style="width:44px;height:44px;font-size:15px">⤢</button></div></div>'+
    '<div class="dx-ctl dx-dnp"></div><input type="file" accept="image/*" capture="environment" hidden data-in="cam"><input type="file" accept="image/*" hidden data-in="gal">';
  const cv=$('canvas',box),stage=$('.dx-stage',box),ctl=$('.dx-dnp',box),g=cv.getContext('2d');
  const sc=()=>st.base*st.z,aTela=p=>[st.ox+p[0]*sc(),st.oy+p[1]*sc()],aImg=(x,y)=>[(x-st.ox)/sc(),(y-st.oy)/sc()];
  function encaixa(){if(!st.img)return;const W=stage.clientWidth,H=stage.clientHeight;st.base=Math.min(W/st.img.width,H/st.img.height);st.z=1;st.ox=(W-st.img.width*st.base)/2;st.oy=(H-st.img.height*st.base)/2}
  function zoomEm(px,py,f){const ip=aImg(px,py);st.z=Math.max(1,Math.min(8,st.z*f));st.ox=px-ip[0]*sc();st.oy=py-ip[1]*sc();if(st.z===1)encaixa()}
  // escala no plano da armação (mm por pixel). Cartão: 85,6 mm. Armação: o aro digitado.
  function escala(){const p=st.pts;if(st.ref==='cart'){if(!p.c1||!p.c2)return 0;const d=Math.hypot(p.c2[0]-p.c1[0],p.c2[1]-p.c1[1]);return d>5?85.6/d:0}
    if(!p.r1||!p.r2)return 0;const d=Math.abs(p.r2[0]-p.r1[0]);return d>5?st.aro/d:0}
  function medidas(){const p=st.pts;const k=escala();if(!k||!p.pd||!p.pe||!p.nz)return null;
    // a pessoa olha para a câmera (perto): a medida na foto é a DNP de perto no plano da armação.
    // Para longe, corrige a convergência: centro de rotação do olho ~25 mm atrás da armação.
    const D=Math.max(200,st.dist*10),fl=(D+25)/D;
    const r={pod:Math.abs(p.nz[0]-p.pd[0])*k,poe:Math.abs(p.pe[0]-p.nz[0])*k};r.lod=r.pod*fl;r.loe=r.poe*fl;
    if(st.alt){if(p.bd)r.ad=Math.abs(p.bd[1]-p.pd[1])*k;if(p.be)r.ae=Math.abs(p.be[1]-p.pe[1])*k;
      if(p.r1&&p.r2)r.A=st.ref==='arm'?st.aro:Math.abs(p.r2[0]-p.r1[0])*k;if(p.rt&&p.bd)r.B=Math.abs(p.bd[1]-p.rt[1])*k;if(p.r2&&p.en)r.ponte=Math.abs(p.en[0]-p.r2[0])*k;
      if(p.r1&&p.r2&&p.rt&&p.bd&&p.rd){const cx=(p.r1[0]+p.r2[0])/2,cy=(p.rt[1]+p.bd[1])/2;r.ED=2*Math.hypot(p.rd[0]-cx,p.rd[1]-cy)*k}}
    return r}
  const um=v=>Math.round(v*10)/10,mm=v=>num(um(v),1);
  function desenha(){const W=stage.clientWidth,H=stage.clientHeight,d=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);$('.dx-zm',box).style.display=st.img&&cur()!=='foto'&&cur()!=='ref'?'flex':'none';
    if(!st.img){g.fillStyle='#0B1222';g.fillRect(0,0,W,H);g.strokeStyle='rgba(157,176,211,.45)';g.lineWidth=2;g.setLineDash([6,6]);const rw=Math.min(W*.6,240),rh=rw*1.25;g.beginPath();g.ellipse(W/2,H/2,rw/2,rh/2,0,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#9DB0D3';g.font='15px sans-serif';g.textAlign='center';g.fillText('A foto do rosto aparece aqui',W/2,H/2+rh/2+26);g.textAlign='left';return}
    g.drawImage(st.img,st.ox,st.oy,st.img.width*sc(),st.img.height*sc());
    const p={};Object.keys(st.pts).forEach(k=>p[k]=aTela(st.pts[k]));
    g.lineWidth=1.5;g.setLineDash([5,4]);
    if(p.r1&&p.r2){g.strokeStyle='rgba(255,122,162,.95)';g.beginPath();g.moveTo(p.r1[0],p.r1[1]);g.lineTo(p.r2[0],p.r2[1]);g.stroke()}
    if(p.c1&&p.c2){g.strokeStyle='rgba(199,146,234,.95)';g.beginPath();g.moveTo(p.c1[0],p.c1[1]);g.lineTo(p.c2[0],p.c2[1]);g.stroke()}
    if(p.r1&&p.r2&&p.rt&&p.bd){g.strokeStyle='rgba(126,224,129,.75)';g.strokeRect(Math.min(p.r1[0],p.r2[0]),p.rt[1],Math.abs(p.r2[0]-p.r1[0]),p.bd[1]-p.rt[1]);if(p.rd){g.strokeStyle='rgba(255,169,77,.9)';g.beginPath();g.moveTo((p.r1[0]+p.r2[0])/2,(p.rt[1]+p.bd[1])/2);g.lineTo(p.rd[0],p.rd[1]);g.stroke()}}
    if(p.r2&&p.en){g.strokeStyle='rgba(255,122,162,.95)';g.beginPath();g.moveTo(p.r2[0],p.r2[1]);g.lineTo(p.en[0],p.r2[1]);g.stroke()}
    if(p.nz){g.strokeStyle='rgba(255,209,102,.9)';g.beginPath();g.moveTo(p.nz[0],p.nz[1]-70);g.lineTo(p.nz[0],p.nz[1]+70);g.stroke()}
    g.setLineDash([]);
    Object.keys(p).forEach(k=>{const[x,y]=p[k];const c=(P[k]||P.r1)[1];const at=k===cur();g.strokeStyle=c;g.lineWidth=at?3:2;g.beginPath();g.arc(x,y,k==='pd'||k==='pe'?12:9,0,7);g.stroke();g.lineWidth=1;g.beginPath();g.moveTo(x-18,y);g.lineTo(x+18,y);g.moveTo(x,y-18);g.lineTo(x,y+18);g.stroke()});
    if(st.lupa&&p[st.lupa]){const[x,y]=p[st.lupa];const R=64,Z=3,cx=x<W/2?W-R-12:R+12,cy=R+12;g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();g.fillStyle='#000';g.fillRect(cx-R,cy-R,2*R,2*R);
      const ip=st.pts[st.lupa],ss=sc()*Z;g.drawImage(st.img,cx-ip[0]*ss,cy-ip[1]*ss,st.img.width*ss,st.img.height*ss);g.strokeStyle=(P[st.lupa]||P.r1)[1];g.lineWidth=1.5;g.beginPath();g.moveTo(cx-R,cy);g.lineTo(cx+R,cy);g.moveTo(cx,cy-R);g.lineTo(cx,cy+R);g.stroke();g.restore();g.lineWidth=3;g.strokeStyle='#fff';g.beginPath();g.arc(cx,cy,R,0,7);g.stroke()}}
  function painel(){const k=cur(),ps=passos(),pontos=ps.filter(x=>x!=='foto'&&x!=='ref'&&x!=='fim'),n=pontos.indexOf(k);let h='';
    if(k==='foto')h='<b style="font-size:17px">1. Tire a foto do cliente</b><p class="dx-note">De frente, olhando para a câmera, a uns 40 cm. Se for medir com a armação, o cliente deve estar com ela no rosto. A foto fica só neste aparelho.</p><div class="dx-row"><button class="dx-btn" data-a="cam">Tirar foto</button><button class="dx-btn g" data-a="gal">Escolher da galeria</button></div>';
    else if(k==='ref')h='<b style="font-size:17px">2. Como vamos medir?</b><div class="dx-row"><button class="dx-ch'+(st.ref==='arm'?' on':'')+'" data-r="arm">Com a armação no rosto</button><button class="dx-ch'+(st.ref==='cart'?' on':'')+'" data-r="cart">Cartão na testa</button></div>'+
      (st.ref==='arm'?'<div class="dx-row"><span class="dx-lb">Aro (mm)</span><input class="dx-inp" data-v="aro" type="number" inputmode="decimal" min="35" max="70" step="0.5" value="'+st.aro+'" aria-label="Tamanho do aro em mm"><span class="dx-note">primeiro número da haste. Ex.: 52□18 = 52</span></div>':'<p class="dx-note">Use um cartão de banco (8,56 cm) encostado na testa, deitado e reto.</p>')+
      '<div class="dx-row"><span class="dx-lb">Distância</span><input class="dx-inp" data-v="dist" type="number" inputmode="decimal" min="25" max="80" step="1" value="'+st.dist+'" aria-label="Distância da câmera ao rosto em cm"><span class="dx-note">cm da câmera até o rosto (o normal é 40). Usada para calcular a DNP de longe.</span></div>'+
      '<div class="dx-row"><button class="dx-ch'+(st.alt?' on':'')+'" data-a="alt">Medir a armação e as alturas</button></div><div class="dx-row"><button class="dx-btn g" data-a="volta">Voltar</button><button class="dx-btn" data-a="ok">Começar a marcar</button></div>';
    else if(k==='fim'){const m=medidas();const c=(t,v)=>'<div><span>'+t+'</span><b>'+(v==null?'—':mm(v))+'</b></div>';
      if(m){m.dpl=um(m.lod)+um(m.loe);m.dpp=um(m.pod)+um(m.poe)}
      h='<b style="font-size:17px">Medidas do cliente (mm)</b>'+(m?'<p class="dx-sec" style="margin:8px 2px 4px">DNP para longe (óculos de uso geral e multifocal)</p><div class="dx-res">'+c('Olho direito',m.lod)+c('Olho esquerdo',m.loe)+c('DP (soma)',m.dpl)+'</div>'+
        '<p class="dx-sec" style="margin:8px 2px 4px">DNP para perto (leitura a '+st.dist+' cm)</p><div class="dx-res">'+c('Olho direito',m.pod)+c('Olho esquerdo',m.poe)+c('DP (soma)',m.dpp)+'</div>'+
        (st.alt?'<p class="dx-sec" style="margin:8px 2px 4px">Altura do centro óptico</p><div class="dx-res">'+c('Olho direito',m.ad)+c('Olho esquerdo',m.ae)+'<div><span>da pupila até</span><b style="font-size:13px">borda de baixo</b></div></div>'+
        '<p class="dx-sec" style="margin:8px 2px 4px">Armação</p><div class="dx-res" style="grid-template-columns:repeat(4,1fr)">'+c('Aro (horiz.)',m.A)+c('Vertical',m.B)+c('Ponte',m.ponte)+c('Diagonal maior',m.ED)+'</div>':'')
        :'<p class="dx-note">Não deu para calcular. Refaça os pontos da referência.</p>')+
      '<div class="dx-row" style="margin-top:8px"><button class="dx-btn" data-a="cp">Copiar medidas</button><button class="dx-btn g" data-a="ajusta">Ajustar pontos</button><button class="dx-btn g" data-a="nova">Nova foto</button></div><p class="dx-note">Confira na foto se cada cruz está no lugar; se não, arraste. Para mais precisão: câmera na altura dos olhos, cliente olhando para a lente da câmera e a cabeça reta. É uma conferência rápida e não substitui o pupilômetro.</p>'}
    else{const tem=!!st.pts[k];h='<div style="display:flex;align-items:center;gap:8px"><span style="width:12px;height:12px;border-radius:50%;background:'+(P[k]||P.r1)[1]+';flex:none"></span><b style="font-size:17px">'+esc(nome(k))+'</b><span class="dx-note" style="margin-left:auto">ponto '+(n+1)+' de '+pontos.length+'</span></div><p class="dx-note" style="font-size:15px;color:#DCE6F8">'+esc(dica(k))+'</p><p class="dx-note">Cada toque marca um ponto e já passa para o próximo. Para acertar um ponto, arraste a cruz. Use + para aproximar a foto.</p>'+
      '<div class="dx-row"><button class="dx-btn g" data-a="volta">Voltar</button>'+(k==='nz'&&tem?'<button class="dx-btn" data-a="ok">Está certo, próximo</button>':'')+'</div>'}
    ctl.innerHTML=h}
  function ir(i){st.i=Math.max(0,Math.min(passos().length-1,i));const k=cur();if(k==='nz'&&!st.pts.nz&&st.pts.pd&&st.pts.pe)st.pts.nz=[(st.pts.pd[0]+st.pts.pe[0])/2,(st.pts.pd[1]+st.pts.pe[1])/2+st.img.height*.01];painel();desenha()}
  function carregar(f){const im=new Image();im.onload=()=>{const k=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);st.img=c;st.pts={};encaixa();ir(1)};im.src=URL.createObjectURL(f)}
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};let down=null;
  const marcando=()=>st.img&&!['foto','ref','fim'].includes(cur());
  cv.addEventListener('pointerdown',e=>{if(!st.img)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const q=pos(e);st.ptr.set(e.pointerId,q);
    if(st.ptr.size===2){const a=[...st.ptr.values()];st.pinch={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]),z:st.z,m:[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],o:[st.ox,st.oy]};down=null;st.drag=null;st.lupa=null;return}
    let best=null,bd=32;Object.keys(st.pts).forEach(k=>{const t=aTela(st.pts[k]);const dd=Math.hypot(t[0]-q[0],t[1]-q[1]);if(dd<bd){bd=dd;best=k}});down={q,o:[st.ox,st.oy],mov:false,best}});
  cv.addEventListener('pointermove',e=>{if(!st.ptr.has(e.pointerId))return;const q=pos(e);st.ptr.set(e.pointerId,q);
    if(st.pinch&&st.ptr.size===2){const a=[...st.ptr.values()];const dd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);const m=st.pinch.m;const ip=[(m[0]-st.pinch.o[0])/(st.base*st.pinch.z),(m[1]-st.pinch.o[1])/(st.base*st.pinch.z)];st.z=Math.max(1,Math.min(8,st.pinch.z*dd/st.pinch.d));st.ox=m[0]-ip[0]*sc();st.oy=m[1]-ip[1]*sc();desenha();return}
    if(!down)return;if(!down.mov&&Math.hypot(q[0]-down.q[0],q[1]-down.q[1])>6){down.mov=true;if(down.best){st.drag=down.best;st.lupa=down.best}}
    if(st.drag){st.pts[st.drag]=aImg(q[0],q[1]);desenha()}else if(down.mov&&st.z>1){st.ox=down.o[0]+q[0]-down.q[0];st.oy=down.o[1]+q[1]-down.q[1];desenha()}});
  const fim=e=>{if(!st.ptr.has(e.pointerId))return;st.ptr.delete(e.pointerId);if(st.ptr.size<2)st.pinch=null;
    if(down&&!down.mov&&st.ptr.size===0&&marcando()){const q=pos(e);st.pts[cur()]=aImg(q[0],q[1]);st.lupa=null;down=null;ir(st.i+1);return}
    const mudou=st.drag;st.drag=null;st.lupa=null;down=null;desenha();if(mudou&&cur()==='fim')painel()};
  cv.addEventListener('pointerup',fim);cv.addEventListener('pointercancel',fim);
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.z!=null){const W=stage.clientWidth/2,H=stage.clientHeight/2;if(d.z==='0')encaixa();else{const k=cur(),t=st.pts[k]?aTela(st.pts[k]):[W,H];zoomEm(t[0],t[1],d.z==='1'?1.6:1/1.6)}desenha();return}
    if(d.a==='cam'||d.a==='nova')$('[data-in=cam]',box).click();else if(d.a==='gal')$('[data-in=gal]',box).click();
    else if(d.r){st.ref=d.r;delete st.pts.r1;delete st.pts.r2;painel()}else if(d.a==='alt'){st.alt=!st.alt;painel()}
    else if(d.a==='ok'){const k=cur();if(k!=='ref'&&!st.pts[k])return;if(k==='ref'){const ia=$('[data-v=aro]',box),idt=$('[data-v=dist]',box);const v=ia?parseFloat(String(ia.value).replace(',','.')):st.aro,dd=idt?parseFloat(String(idt.value).replace(',','.')):st.dist;if(st.ref==='arm'&&!(v>=30&&v<=75)){alert('Digite o tamanho do aro em mm (ex.: 52).');return}if(!(dd>=20&&dd<=100)){alert('Digite a distância da câmera em cm (ex.: 40).');return}st.aro=v;st.dist=dd}ir(st.i+1)}
    else if(d.a==='volta')ir(st.i-1);else if(d.a==='ajusta')ir(2);
    else if(d.a==='cp'){const m=medidas();if(!m)return;const L=[];L.push('DNP longe: OD '+mm(m.lod)+' / OE '+mm(m.loe)+' (DP '+mm(um(m.lod)+um(m.loe))+')');L.push('DNP perto: OD '+mm(m.pod)+' / OE '+mm(m.poe)+' (DP '+mm(um(m.pod)+um(m.poe))+')');
      if(st.alt){if(m.ad!=null)L.push('Altura: OD '+mm(m.ad)+' / OE '+(m.ae!=null?mm(m.ae):'—'));L.push('Armação: aro '+(m.A!=null?mm(m.A):'—')+' · vertical '+(m.B!=null?mm(m.B):'—')+' · ponte '+(m.ponte!=null?mm(m.ponte):'—')+' · diagonal maior '+(m.ED!=null?mm(m.ED):'—'))}
      const t=L.join('\n')+' (mm)';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Copiado';setTimeout(()=>b.textContent='Copiar medidas',1600)}).catch(()=>prompt('Copie as medidas:',t))}});
  box.addEventListener('change',e=>{const t=e.target;if(t.dataset.in&&t.files[0]){carregar(t.files[0]);t.value=''}});
  box.addEventListener('input',e=>{const t=e.target;if(t.classList.contains('dx-inp')){const v=parseFloat(String(t.value).replace(',','.'));if(t.dataset.v==='aro'&&v>=30&&v<=75)st.aro=v;if(t.dataset.v==='dist'&&v>=20&&v<=100)st.dist=v}});
  const ro=new ResizeObserver(()=>{if(st.z===1)encaixa();desenha()});ro.observe(stage);
  painel();desenha();return ()=>ro.disconnect()}

/* ---------- ferramenta: receita do cliente x lentes da ótica ---------- */
function attrs(l){const n=(l.nome+' '+(l.tipo||'')).toUpperCase();const im=n.match(/1[.,](49|5|50|53|56|59|60|61|67|74)\b/);
  let idx=im?'1.'+(im[1]==='5'?'50':im[1]):/POLI|POLY/.test(n)?'1.59':/TRIVEX/.test(n)?'1.53':/CR ?39|ORMA|RESINA COMUM/.test(n)?'1.50':'';if(idx==='1.49')idx='1.50';if(idx==='1.60')idx='1.61';
  const tipo=/BIFOC/.test(n)?'bif':/OCUPAC/.test(n)?'ocup':/MULT|PROGRESS/.test(n)?'multi':'vs';
  return {idx,tipo,ar:/ANTIRR|(^|[^A-Z])AR([^A-Z]|$)|CRIZAL|NO ?REFLEX/.test(n),azul:/BLUE|AZUL/.test(n),foto:/FOTO|TRANSIT|AC+LIMAT|SENSITY|GEN ?S|SOLAR/.test(n),dig:/DIGITAL|FREE ?FORM/.test(n)}}
const TIPON={vs:'Visão simples',multi:'Multifocal',bif:'Bifocal',ocup:'Ocupacional'};
const fotoLente=l=>'/lentes/fotos/'+(l.foto?'foto':l.azul?'azul':l.tipo!=='vs'?'multi':l.ar?'ar':'vs')+'.jpg';
function idxMin(g){return g<=2?1.5:g<=4?1.56:g<=6?1.59:g<=8?1.67:1.74}
function montarReceita(box,ir){
  const st={od:{e:0,c:0},oe:{e:0,c:0},ad:0,igual:true,tipo:'auto',f:{ar:false,azul:false,foto:false},det:-1};
  const L=(CTX.lentes||[]).map((l,i)=>Object.assign({i},l,attrs(l)));
  const stp=(k,lab,min,max)=>'<div class="dx-step" data-s="'+k+'" data-min="'+min+'" data-max="'+max+'"><button data-d="-1" aria-label="Diminuir '+lab+'">−</button><output></output><button data-d="1" aria-label="Aumentar '+lab+'">+</button></div>';
  box.innerHTML='<div class="dx-scroll"><div class="dx-card"><h3>Receita do cliente</h3><div class="dx-rx"><span></span><span class="h">Esférico</span><span class="h">Cilíndrico</span>'+
    '<b>OD</b>'+stp('od.e','esférico do olho direito',-20,12)+stp('od.c','cilíndrico do olho direito',-6,0)+
    '<b>OE</b>'+stp('oe.e','esférico do olho esquerdo',-20,12)+stp('oe.c','cilíndrico do olho esquerdo',-6,0)+
    '<b>Adição</b>'+stp('ad','adição',0,3.5)+'<span></span></div><div class="dx-row" style="margin-top:10px"><button class="dx-ch" data-a="ig">Mesmo grau nos dois olhos</button></div></div>'+
    '<div class="dx-row" style="flex-wrap:wrap"><button class="dx-ch" data-t="auto">Indicadas</button><button class="dx-ch" data-t="vs">Visão simples</button><button class="dx-ch" data-t="multi">Multifocal</button><button class="dx-ch" data-t="todas">Todas</button><button class="dx-ch" data-x="ar">Antirreflexo</button><button class="dx-ch" data-x="azul">Filtro azul</button><button class="dx-ch" data-x="foto">Fotossensível</button></div>'+
    '<div class="dx-out"></div></div>';
  const outEl=$('.dx-out',box);
  const get=k=>k==='ad'?st.ad:st[k.split('.')[0]][k.split('.')[1]];
  const set=(k,v)=>{if(k==='ad')st.ad=v;else{const[a,b]=k.split('.');st[a][b]=v;if(st.igual&&a==='od')st.oe[b]=v}};
  function grau(){return Math.max(...['od','oe'].map(o=>Math.max(Math.abs(st[o].e),Math.abs(st[o].e+st[o].c))))}
  function pinta(){$$('.dx-step',box).forEach(s=>{const v=get(s.dataset.s);s.querySelector('output').textContent=s.dataset.s==='ad'&&!v?'—':grauTxt(v)});
    $$('[data-s^="oe."] button',box).forEach(b=>b.disabled=st.igual);$$('[data-s^="oe."]',box).forEach(s=>s.style.opacity=st.igual?.5:1);$('[data-a=ig]',box).classList.toggle('on',st.igual);
    $$('[data-t]',box).forEach(b=>b.classList.toggle('on',b.dataset.t===st.tipo));$$('[data-x]',box).forEach(b=>b.classList.toggle('on',st.f[b.dataset.x]));
    if(!L.length){outEl.innerHTML='<div class="dx-card"><p class="dx-note" style="margin:0">Nenhuma lente cadastrada. Cadastre as lentes com o preço na aba Lentes do sistema e elas aparecem aqui.</p></div>';return}
    const g=grau(),min=idxMin(g),tp=st.tipo==='auto'?(st.ad>0?'multi':'vs'):st.tipo;
    const base=L.filter(l=>(tp==='todas'||(tp==='multi'?l.tipo!=='vs':l.tipo===tp))&&(!st.f.ar||l.ar)&&(!st.f.azul||l.azul)&&(!st.f.foto||l.foto)).sort((a,b)=>a.valor-b.valor);
    const ok=base.filter(l=>!l.idx||parseFloat(l.idx)>=min-1e-6),no=base.filter(l=>l.idx&&parseFloat(l.idx)<min-1e-6);
    const card=l=>'<button class="dx-l" data-l="'+l.i+'"><img src="'+fotoLente(l)+'" alt="" loading="lazy"><div class="n"><b>'+esc(l.nome)+'</b><div class="dx-chips"><i>'+TIPON[l.tipo]+'</i>'+(l.idx?'<i'+(parseFloat(l.idx)>=min-1e-6?' class="ok"':' class="w"')+'>Índice '+l.idx+'</i>':'')+(l.ar?'<i>Antirreflexo</i>':'')+(l.azul?'<i>Filtro azul</i>':'')+(l.foto?'<i>Fotossensível</i>':'')+'</div></div><span class="p">'+brl(l.valor||0)+'</span></button>';
    const forte=['od','oe'].map(o=>[st[o].e,st[o].e+st[o].c]).flat().sort((a,b)=>Math.abs(b)-Math.abs(a))[0]||0;
    outEl.innerHTML='<p class="dx-sec">Grau mais forte: '+grauTxt(forte)+(g>2?' · para ficar fina, índice '+min.toFixed(2)+' ou mais':' · qualquer índice serve')+(st.ad>0?' · com adição: multifocal':'')+'</p>'+
      (ok.length?ok.map(card).join(''):'<div class="dx-card"><p class="dx-note" style="margin:0">Nenhuma lente cadastrada com esses filtros.</p></div>')+
      (no.length?'<details style="margin-top:8px"><summary class="dx-sec" style="cursor:pointer">'+no.length+' lente'+(no.length>1?'s ficam':' fica')+' grossa'+(no.length>1?'s':'')+' para esse grau</summary>'+no.map(card).join('')+'</details>':'');
    const sh=$('.dx-sheet',box);if(sh)sh.remove();
    if(st.det>=0){const l=L[st.det];const m=document.createElement('div');m.className='dx-sheet';m.innerHTML='<img src="'+fotoLente(l)+'" alt=""><h3>'+esc(l.nome)+'</h3><div class="dx-chips" style="margin-bottom:10px"><i>'+TIPON[l.tipo]+'</i>'+(l.idx?'<i>Índice '+l.idx+'</i>':'')+(l.ar?'<i>Antirreflexo</i>':'')+(l.azul?'<i>Filtro azul</i>':'')+(l.foto?'<i>Fotossensível</i>':'')+(l.dig?'<i>Digital</i>':'')+'</div>'+
      '<p style="font-family:var(--f-display,system-ui);font-size:26px;font-weight:700;margin:0 0 6px">'+brl(l.valor||0)+'</p>'+
      '<p class="dx-note" style="margin:0 0 12px">'+(l.tipo==='vs'?'Lente para uma distância só (longe ou perto).':'Uma lente só para longe, meia distância e perto.')+(l.idx&&parseFloat(l.idx)>=1.67?' Índice alto: bem mais fina e leve.':'')+(l.ar?' Antirreflexo: menos brilho e visão noturna melhor.':'')+(l.azul?' Filtro azul: mais conforto nas telas.':'')+(l.foto?' Escurece no sol e clareia em ambientes fechados.':'')+'</p>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+(l.idx?'<button class="dx-btn" data-a="esp">Ver a espessura</button>':'')+(l.tipo!=='vs'?'<button class="dx-btn" data-a="campo">Ver o campo de visão</button>':'')+'<button class="dx-btn g" data-a="fecha">Fechar</button></div>';box.appendChild(m)}}
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.d){const s=b.closest('.dx-step');const k=s.dataset.s;const v=Math.max(+s.dataset.min,Math.min(+s.dataset.max,get(k)+(+d.d)*.25));set(k,v)}
    else if(d.a==='ig'){st.igual=!st.igual;if(st.igual){st.oe.e=st.od.e;st.oe.c=st.od.c}}
    else if(d.t)st.tipo=d.t;else if(d.x)st.f[d.x]=!st.f[d.x];else if(d.l!=null)st.det=+d.l;
    else if(d.a==='fecha')st.det=-1;
    else if(d.a==='esp'){const l=L[st.det];const g=['od','oe'].map(o=>[st[o].e,st[o].e+st[o].c]).flat().sort((a,b)=>Math.abs(b)-Math.abs(a))[0]||-4;const ix=INDICES.find(x=>x[0]===l.idx)?l.idx:'1.67';ir('esp',{F:Math.max(-14,Math.min(8,g)),a:'1.50',b:ix==='1.50'?'1.67':ix});return}
    else if(d.a==='campo'){ir('campo');return}else return;pinta()});
  pinta();return ()=>{}}

/* ---------- ferramenta: tratamentos (fotos antes e depois que já existiam) ---------- */
function montarTrat(box){const T=CTX.tratamentos||[];box.innerHTML='<div class="dx-scroll"><p class="dx-note" style="margin:4px 2px 12px">Abra e deslize para mostrar ao cliente a diferença sem e com o tratamento.</p><div class="dx-tr">'+T.map(t=>'<button data-k="'+esc(t.k)+'"><img src="/lentes/'+esc(t.k)+'-com.jpg" alt="" loading="lazy" style="object-position:'+esc(t.pos||'50% 50%')+'"><span>'+esc(t.n)+'</span></button>').join('')+'</div></div>';
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b&&CTX.abrirTratamento)CTX.abrirTratamento(b.dataset.k)});return ()=>{}}

/* ---------- janela ---------- */
const TOOLS=[['campo','Campo de visão','Compare o campo nítido de cada lente'],['flut','Flutuação','A sensação de chão andando nas laterais'],['esp','Espessura e olhar','Como a lente fica no grau do cliente'],['dnp','Medir DNP','Pupilômetro pela foto'],['rec','Receita e lentes','Lentes indicadas para a receita'],['trat','Tratamentos','Antirreflexo, filtro azul e outros']];
let EL=null,limpar=null,ov='';
function abrir(k,ctx,pre){if(ctx)CTX=ctx;
  if(!document.getElementById('dx-css')){const s=document.createElement('style');s.id='dx-css';s.textContent=CSS;document.head.appendChild(s)}
  if(!EL){ov=document.body.style.overflow;document.body.style.overflow='hidden';EL=document.createElement('div');EL.className='dx';EL.setAttribute('role','dialog');EL.setAttribute('aria-modal','true');
    EL.innerHTML='<div class="dx-top"><button class="dx-x" aria-label="Fechar">&#215;</button><div class="dx-ti"></div></div><div class="dx-nav">'+TOOLS.map(t=>'<button data-k="'+t[0]+'">'+t[1]+'</button>').join('')+'</div><div class="dx-body"></div>';
    document.body.appendChild(EL);$('.dx-x',EL).addEventListener('click',fechar);$('.dx-nav',EL).addEventListener('click',e=>{const b=e.target.closest('button');if(b)ir(b.dataset.k)});
    EL._key=e=>{if(e.key==='Escape'&&!document.querySelector('.dl'))fechar()};document.addEventListener('keydown',EL._key)}
  ir(k||'campo',pre)}
function ir(k,pre){if(!EL)return;if(limpar){try{limpar()}catch(e){}limpar=null}
  const t=TOOLS.find(x=>x[0]===k)||TOOLS[0];$('.dx-ti',EL).innerHTML=esc(t[1])+'<small>'+esc(t[2])+'</small>';$$('.dx-nav button',EL).forEach(b=>b.classList.toggle('on',b.dataset.k===t[0]));
  const old=$('.dx-body',EL);const box=old.cloneNode(false);old.replaceWith(box);
  limpar=t[0]==='campo'?montarCampo(box,'campo'):t[0]==='flut'?montarCampo(box,'flut'):t[0]==='esp'?montarEspessura(box,pre):t[0]==='dnp'?montarDNP(box):t[0]==='rec'?montarReceita(box,ir):montarTrat(box)}
function fechar(){if(!EL)return;if(limpar){try{limpar()}catch(e){}limpar=null}document.removeEventListener('keydown',EL._key);EL.remove();EL=null;document.body.style.overflow=ov||''}
window.DLX={abrir,fechar,TOOLS};
})();
