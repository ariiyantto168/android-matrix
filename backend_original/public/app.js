const $ = id => document.getElementById(id);
let candles=[], current=null, history=JSON.parse(localStorage.getItem("matrixHistory")||"[]");
let autoRefreshTimer=null, countdownTimer=null, nextRefreshAt=0;
const fmt = n => Number(n).toFixed(5);
function ema(values, period){
 const k=2/(period+1),out=[]; values.forEach((v,i)=>out.push(i===0?v:v*k+out[i-1]*(1-k))); return out;
}
// Wilder RSI, rather than a simple average of the last 14 price changes.
function rsi(values, period=14){
 if(values.length<=period)return 50;
 let gain=0,loss=0;
 for(let i=1;i<=period;i++){const d=values[i]-values[i-1]; if(d>0)gain+=d; else loss-=d;}
 let avgGain=gain/period,avgLoss=loss/period;
 for(let i=period+1;i<values.length;i++){const d=values[i]-values[i-1];avgGain=(avgGain*(period-1)+Math.max(d,0))/period;avgLoss=(avgLoss*(period-1)+Math.max(-d,0))/period;}
 if(avgLoss===0)return avgGain===0?50:100;
 return 100-100/(1+avgGain/avgLoss);
}
function analyze(data){
 // Exclude the newest candle because it may still be forming and can change direction.
 const closed=data.length>1?data.slice(0,-1):[];
 if(closed.length<35)return {direction:"WAIT",confidence:0,score:0,rv:50,ema9:0,ema21:0,macd:0,hist:0,reasons:["Menunggu minimal 35 candle tertutup"],buy:0,sell:0,candle:null};
 const closes=closed.map(x=>x.close), e9=ema(closes,9),e21=ema(closes,21),fast=ema(closes,12),slow=ema(closes,26);
 const macdLine=fast.map((v,i)=>v-slow[i]),signal=ema(macdLine,9),hist=macdLine.at(-1)-signal.at(-1),prevHist=macdLine.at(-2)-signal.at(-2),rv=rsi(closes);
 const last=closed.at(-1),prev=closed.at(-2);
 const checks={
  trendUp:e9.at(-1)>e21.at(-1), trendDown:e9.at(-1)<e21.at(-1),
  macdUp:hist>0&&hist>prevHist, macdDown:hist<0&&hist<prevHist,
  rsiUp:rv>=52&&rv<=68, rsiDown:rv<=48&&rv>=32,
  candleUp:last.close>last.open&&last.close>prev.close,
  candleDown:last.close<last.open&&last.close<prev.close
 };
 const buy=[checks.trendUp,checks.macdUp,checks.rsiUp,checks.candleUp].filter(Boolean).length;
 const sell=[checks.trendDown,checks.macdDown,checks.rsiDown,checks.candleDown].filter(Boolean).length;
 // Require all four independent conditions; otherwise explicitly wait.
 const direction=buy===4?"BUY":sell===4?"SELL":"WAIT";
 const reasons=[
  `EMA 9/21: ${checks.trendUp?"bullish":checks.trendDown?"bearish":"belum searah"}`,
  `MACD histogram: ${checks.macdUp?"menguat positif":checks.macdDown?"menguat negatif":"belum mengonfirmasi"}`,
  `RSI 14: ${rv.toFixed(1)}${checks.rsiUp?" (zona bullish)":checks.rsiDown?" (zona bearish)":" (netral/ekstrem)"}`,
  `Candle tertutup: ${checks.candleUp?"konfirmasi naik":checks.candleDown?"konfirmasi turun":"belum konfirmasi"}`
 ];
 if(direction==="WAIT")reasons.push("WAIT: empat syarat belum searah; hindari entry saat indikator bertentangan");
 return {direction,score:buy-sell,rv,ema9:e9.at(-1),ema21:e21.at(-1),macd:macdLine.at(-1),hist,reasons,confidence:Math.max(buy,sell)/4*100,buy,sell,candle:last};
}
function draw(){
 const c=$("chart"),ctx=c.getContext("2d"),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=250;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 if(!candles.length)return;
 const min=Math.min(...candles.map(x=>x.low)),max=Math.max(...candles.map(x=>x.high)),pad=18,step=(w-2*pad)/candles.length;
 const y=v=>h-pad-(v-min)/(max-min||1)*(h-2*pad);
 ctx.strokeStyle="#243650";ctx.lineWidth=1;for(let i=0;i<5;i++){let yy=pad+i*(h-2*pad)/4;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke()}
 candles.forEach((x,i)=>{let xx=pad+i*step+step*.5,up=x.close>=x.open;ctx.strokeStyle=up?"#35d39a":"#ff647c";ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(xx,y(x.high));ctx.lineTo(xx,y(x.low));ctx.stroke();let top=y(Math.max(x.open,x.close)),bottom=y(Math.min(x.open,x.close));ctx.fillRect(xx-Math.max(1,step*.28),top,Math.max(2,step*.56),Math.max(1,bottom-top))});
}
function renderHistory(){
 $("history").innerHTML=history.length?history.slice().reverse().map((x,i)=>`<tr><td>${new Date(x.time).toLocaleString("id-ID")}</td><td>${x.symbol}</td><td class="${x.direction==="BUY"?"win":"loss"}">${x.direction}</td><td>${x.entry}</td><td>${x.expiry}</td><td>${x.exit??`<input aria-label="Harga akhir" data-exit="${history.length-1-i}" placeholder="Isi harga"> <button data-set="${history.length-1-i}">Simpan</button>`}</td><td class="${x.result==="WIN"?"win":x.result==="LOSS"?"loss":""}">${x.result||"PENDING"}</td></tr>`).join(""):'<tr><td colspan="7" class="muted">Belum ada catatan.</td></tr>';
 document.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{let idx=+b.dataset.set,input=document.querySelector(`[data-exit="${idx}"]`),exit=Number(input.value);if(!exit||!history[idx])return;let x=history[idx];x.exit=fmt(exit);x.result=(x.direction==="BUY"?exit>x.entry:Number(exit)<Number(x.entry))?"WIN":"LOSS";persist();renderHistory()});
}
function persist(){localStorage.setItem("matrixHistory",JSON.stringify(history))}
async function initAssets(){
 try{const r=await fetch("/api/assets"),data=await r.json(),sel=$("symbol");sel.innerHTML="";
  [["FOREX","FOREX"],["METAL","LOGAM"]].forEach(([key,label])=>{const og=document.createElement("optgroup");og.label=label;data.assets.filter(a=>a.group===key).forEach(a=>{const op=document.createElement("option");op.value=a.symbol;op.textContent=a.symbol+" — "+a.name;og.appendChild(op)});sel.appendChild(og)});
  sel.value="GBP/USD";sel.addEventListener("change",load);
 }catch(e){$("message").textContent="Daftar aset gagal dimuat."}
}
async function load(){
 $("message").textContent="Mengambil data harga…";$("loadBtn").disabled=true;
 try{
  const symbol=$("symbol").value,interval=$("interval").value;
  const r=await fetch(`/api/candles?symbol=${encodeURIComponent(symbol)}&interval=${interval}`),data=await r.json();if(!r.ok)throw Error(data.error||"Gagal");
  candles=data.candles;const a=analyze(candles);current={...a,symbol,interval,entry:a.candle?.close??candles.at(-1).close,time:a.candle?.time??candles.at(-1).time};
  $("signal").textContent=a.direction;$("signal").className="signal "+(a.direction==="BUY"?"buy":a.direction==="SELL"?"sell":"neutral");
  $("confidence").textContent=`Konfirmasi teknikal: ${Math.round(a.confidence)}% (bukan win rate; 4 syarat)`;
  $("reason").textContent=a.reasons.join(" • ");$("lastPrice").textContent=fmt(candles.at(-1).close);$("lastTime").textContent=current.time+" (candle tertutup untuk sinyal)";
  $("ema").textContent=`${fmt(a.ema9)} / ${fmt(a.ema21)}`;$("rsi").textContent=a.rv.toFixed(1);$("macd").textContent=a.macd.toFixed(6);$("momentum").textContent=a.hist>0?"Positif":a.hist<0?"Negatif":"Netral";
  $("chartTitle").textContent=symbol;$("sourceLabel").textContent=`${data.source} • ${interval} • ${candles.length} candle`;
  $("saveBtn").disabled=a.direction==="WAIT";draw();$("message").textContent=data.note+" Analisis memakai candle tertutup terakhir; candle terbaru yang masih berjalan tidak dipakai untuk menentukan arah.";
 }catch(e){$("message").textContent=e.message}
 finally{$("loadBtn").disabled=false}
}
$("loadBtn").onclick=load;
function startAutoRefresh(){if(autoRefreshTimer)clearInterval(autoRefreshTimer);if(countdownTimer)clearInterval(countdownTimer);nextRefreshAt=Date.now()+60000;$("autoStatus").textContent="AUTO: AKTIF • pembaruan 60 detik";autoRefreshTimer=setInterval(()=>{if(document.visibilityState==="visible")load();nextRefreshAt=Date.now()+60000},60000);countdownTimer=setInterval(()=>{$("countdown").textContent=`Pembaruan berikutnya: ${Math.max(0,Math.ceil((nextRefreshAt-Date.now())/1000))} dtk`},1000)}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&autoRefreshTimer)$("autoStatus").textContent="AUTO: AKTIF • tab aktif"});
$("autoToggle").addEventListener("change",e=>{if(e.target.checked)startAutoRefresh();else{clearInterval(autoRefreshTimer);clearInterval(countdownTimer);autoRefreshTimer=null;countdownTimer=null;$("autoStatus").textContent="AUTO: NONAKTIF";$("countdown").textContent="Pembaruan otomatis dimatikan"}});
$("saveBtn").onclick=()=>{if(!current||current.direction==="WAIT")return;history.push({time:new Date().toISOString(),symbol:current.symbol,direction:current.direction,entry:fmt(current.entry),expiry:current.interval,exit:null,result:null});persist();renderHistory();$("message").textContent="Sinyal dicatat. Masukkan harga akhir setelah expiry untuk menentukan WIN/LOSS."};
$("clearBtn").onclick=()=>{if(confirm("Hapus semua riwayat?")){history=[];persist();renderHistory()}};
$("exportBtn").onclick=()=>{const rows=[["time","symbol","direction","entry","expiry","exit","result"],...history.map(x=>[x.time,x.symbol,x.direction,x.entry,x.expiry,x.exit||"",x.result||"PENDING"])];const csv=rows.map(r=>r.join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="matrix-signal-history.csv";a.click();URL.revokeObjectURL(a.href)};
window.addEventListener("resize",draw);renderHistory();initAssets();
