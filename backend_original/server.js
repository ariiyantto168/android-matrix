require("dotenv").config();
const express = require("express");
const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.TWELVE_DATA_API_KEY;
const ASSETS = [
 {symbol:"EUR/USD",name:"Euro / US Dollar",group:"FOREX"},{symbol:"GBP/USD",name:"Pound / US Dollar",group:"FOREX"},{symbol:"USD/JPY",name:"US Dollar / Yen",group:"FOREX"},{symbol:"AUD/USD",name:"Australian Dollar / US Dollar",group:"FOREX"},{symbol:"USD/CHF",name:"US Dollar / Swiss Franc",group:"FOREX"},{symbol:"USD/CAD",name:"US Dollar / Canadian Dollar",group:"FOREX"},{symbol:"NZD/USD",name:"New Zealand Dollar / US Dollar",group:"FOREX"},{symbol:"EUR/JPY",name:"Euro / Yen",group:"FOREX"},{symbol:"GBP/JPY",name:"Pound / Yen",group:"FOREX"},{symbol:"EUR/GBP",name:"Euro / Pound",group:"FOREX"},{symbol:"AUD/JPY",name:"Australian Dollar / Yen",group:"FOREX"},{symbol:"USD/SGD",name:"US Dollar / Singapore Dollar",group:"FOREX"},{symbol:"XAU/USD",name:"Gold / US Dollar",group:"METAL"},{symbol:"XAG/USD",name:"Silver / US Dollar",group:"METAL"}
];
const INTERVALS=["1min","5min","15min","30min","1h"];
app.get("/api/assets",(_,res)=>res.json({assets:ASSETS}));
app.get("/api/candles",async(req,res)=>{
 const symbol=String(req.query.symbol||"EUR/USD").toUpperCase(), interval=String(req.query.interval||"5min");
 if(!ASSETS.some(a=>a.symbol===symbol)||!INTERVALS.includes(interval))return res.status(400).json({error:"Aset atau timeframe tidak didukung."});
 if(!API_KEY)return res.status(503).json({error:"API key belum dipasang. Isi TWELVE_DATA_API_KEY di file .env."});
 try{
  const url=new URL("https://api.twelvedata.com/time_series");url.searchParams.set("symbol",symbol);url.searchParams.set("interval",interval);url.searchParams.set("outputsize","120");url.searchParams.set("apikey",API_KEY);
  const upstream=await fetch(url),data=await upstream.json();
  if(!upstream.ok||data.status==="error"||!data.values)return res.status(502).json({error:data.message||"Data harga tidak tersedia untuk aset ini."});
  const candles=data.values.map(v=>({time:v.datetime,open:Number(v.open),high:Number(v.high),low:Number(v.low),close:Number(v.close)})).reverse();
  res.json({symbol,interval,candles,source:"Twelve Data",note:"Ini harga referensi Twelve Data, bukan feed Stockity/OTC. Harga dan sinyal dapat berbeda dari platform."});
 }catch(e){res.status(500).json({error:"Gagal mengambil data harga."});}
});
app.get("*",(_,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`Matrix Multi-Asset berjalan di http://localhost:${PORT}`));
