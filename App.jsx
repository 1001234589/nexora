import React, { useState, useEffect } from 'react';
/* Minimal Nexora Prototype App - Empty data */
const TRANSLATIONS = {
  en: { welcome: 'Welcome to Nexora', chooseLang: 'Choose your language', getStarted: 'Get Started',
        markets: 'Markets', videos: 'Videos', business: 'Business', ai: 'AI Mentor',
        emptyHint: 'This space will fill up as you explore and post', postVideo: 'Post a video',
        postBusiness: 'Add Business', askAI: 'Ask the AI Mentor', explainSimpler: 'Explain Simpler' },
  fr: { welcome: 'Bienvenue chez Nexora', chooseLang: 'Choisissez votre langue', getStarted: 'Commencer',
        markets: 'Marchés', videos: 'Vidéos', business: 'Entreprise', ai: 'Mentor IA',
        emptyHint: "Cet espace se remplira au fur et à mesure", postVideo: 'Publier une vidéo',
        postBusiness: 'Ajouter une entreprise', askAI: "Demander au Mentor IA", explainSimpler: 'Expliquer plus simplement' },
  yo: { welcome: 'Kaabo si Nexora', chooseLang: 'Yan èdè rẹ', getStarted: 'Bẹrẹ',
        markets: 'Ọjà', videos: 'Fidio', business: 'Iṣowo', ai: 'Ọmọ-ẹ̀kọ́ AI',
        emptyHint: 'Ààyè yìí yó kún bí o ṣe n lo app', postVideo: 'Poṣi fidio', postBusiness: 'Fi Iṣowo kun',
        askAI: 'Beere lọwọ Mentor AI', explainSimpler: 'Ṣalaye ni rọọrun' }
};

function LiveMarkets() {
  const [crypto, setCrypto] = useState([]);
  const [forex, setForex] = useState({});
  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        const cRes = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,binancecoin');
        const cData = await cRes.json();
        const fRes = await fetch('https://api.exchangerate.host/latest?base=USD&symbols=EUR,GBP,JPY');
        const fData = await fRes.json();
        if (!mounted) return;
        setCrypto(Array.isArray(cData) ? cData : []);
        setForex(fData.rates || {});
      } catch (e) {
        console.error('Market fetch error', e);
      }
    };
    fetchData();
    const id = setInterval(fetchData, 60000);
    return () => { mounted = false; clearInterval(id); };
  }, []);
  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
      <div style={{padding:12, background:'#fff', borderRadius:8}}>
        <h4>Top Cryptocurrencies</h4>
        <ul style={{fontSize:14}}>
          {crypto.length === 0 && <li>Loading...</li>}
          {crypto.map(c => (<li key={c.id}>{c.name} ({c.symbol.toUpperCase()}) — ${c.current_price.toLocaleString()}</li>))}
        </ul>
      </div>
      <div style={{padding:12, background:'#fff', borderRadius:8}}>
        <h4>Top Forex Pairs</h4>
        <ul style={{fontSize:14}}>
          <li>EUR / USD — {forex.EUR ? forex.EUR.toFixed(4) : '...'}</li>
          <li>GBP / USD — {forex.GBP ? forex.GBP.toFixed(4) : '...'}</li>
          <li>USD / JPY — {forex.JPY ? forex.JPY.toFixed(2) : '...'}</li>
        </ul>
      </div>
    </div>
  );
}

function VideoFeed({ t }) {
  const [videos, setVideos] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const post = () => {
    if (!newTitle) return;
    setVideos([{ id: Date.now(), user: 'You', title: newTitle, likes: 0 }, ...videos]);
    setNewTitle('');
  };
  return (
    <div>
      <div style={{marginBottom:12, display:'flex', gap:8}}>
        <input style={{flex:1, padding:8}} value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder={t.postVideo} />
        <button onClick={post} style={{padding:'8px 12px'}}>Post</button>
      </div>
      <div>
        {videos.length===0 && <div style={{padding:12, background:'#fff', borderRadius:8}}>{t.emptyHint}</div>}
        {videos.map(v => (
          <div key={v.id} style={{padding:12, background:'#fff', borderRadius:8, marginBottom:8}}>
            <div style={{display:'flex', justifyContent:'space-between'}}><strong>{v.user}</strong><span>{v.likes} ❤️</span></div>
            <div style={{fontSize:14}}>{v.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BusinessPage({ t }) {
  const [businesses, setBusinesses] = useState([]);
  const [name, setName] = useState(''); const [desc, setDesc] = useState('');
  const add = () => { if(!name) return; setBusinesses([{ id: Date.now(), name, desc }, ...businesses]); setName(''); setDesc(''); };
  return (
    <div>
      <div style={{marginBottom:12}}>
        <input style={{width:'100%', padding:8, marginBottom:8}} placeholder="Business name" value={name} onChange={e=>setName(e.target.value)} />
        <textarea style={{width:'100%', padding:8, marginBottom:8}} placeholder="Short description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <button onClick={add} style={{padding:'8px 12px'}}>Add Business</button>
      </div>
      <div>
        {businesses.length===0 ? <div style={{padding:12, background:'#fff', borderRadius:8}}> {t.emptyHint} </div> : businesses.map(b=>(
          <div key={b.id} style={{padding:12, background:'#fff', borderRadius:8, marginBottom:8}}>
            <div style={{fontWeight:700}}>{b.name}</div>
            <div style={{fontSize:14, color:'#444'}}>{b.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIMentor({ t }) {
  const [q,setQ]=useState(''); const [answer,setAnswer]=useState(null); const [simple,setSimple]=useState(null);
  const simulatedAnswer = (question) => {
    if (!question) return 'Ask me anything about crypto, forex, business or AI.';
    const lower = question.toLowerCase();
    if (lower.includes('forex')) return 'Steps to start forex: 1) Learn basics about pairs. 2) Open demo account. 3) Practice risk management. 4) Learn technical analysis. 5) Start small.';
    if (lower.includes('crypto')) return 'Steps to start with crypto: 1) Choose a trusted exchange. 2) Use 2FA. 3) Start small. 4) Learn wallets. 5) Diversify.';
    if (lower.includes('ai')) return 'AI explained: 1) learn Python basics, 2) try simple ML tutorials, 3) build small projects.';
    return 'Good question. Break it down: 1) Define your goal, 2) List small steps, 3) Take the first 30-minute action today.';
  };
  const ask = ()=>{ const a = simulatedAnswer(q); setAnswer(a); setSimple(a.split('.').slice(0,2).join('.').trim()+'.'); };
  return (
    <div>
      <div style={{marginBottom:12}}>
        <input style={{width:'100%', padding:8}} placeholder={t.askAI} value={q} onChange={e=>setQ(e.target.value)} />
        <div style={{marginTop:8, display:'flex', gap:8}}>
          <button onClick={ask} style={{padding:'8px 12px'}}>Ask</button>
          <button onClick={()=>{setAnswer(null); setQ(''); setSimple(null);}}>Clear</button>
        </div>
      </div>
      {answer ? (
        <div style={{padding:12, background:'#fff', borderRadius:8}}>
          <h4 style={{marginBottom:8}}>Answer</h4>
          <div style={{whiteSpace:'pre-line'}}>{answer}</div>
          <div style={{marginTop:8}}>
            <button onClick={()=>setSimple(answer.split('.').slice(0,2).join('.').trim()+'.')} style={{padding:'6px 10px', marginRight:8}}>{t.explainSimpler}</button>
            {simple && <span style={{color:'#666'}}>{simple}</span>}
          </div>
        </div>
      ) : <div style={{padding:12, background:'#fff', borderRadius:8}}>{t.emptyHint}</div>}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(localStorage.getItem('nexora_lang') || 'en');
  const [showLangModal, setShowLangModal] = useState(!localStorage.getItem('nexora_lang'));
  const [tab, setTab] = useState('markets');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const chooseLang = (l)=>{ setLang(l); localStorage.setItem('nexora_lang', l); setShowLangModal(false); };
  return (
    <div style={{minHeight:'100vh', background:'#f3f4f6', padding:20}}>
      {showLangModal && (
        <div style={{position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.5)'}}>
          <div style={{background:'#fff', padding:20, borderRadius:8, width:'100%', maxWidth:420}}>
            <h3 style={{fontSize:18, marginBottom:8}}>{TRANSLATIONS.en.chooseLang}</h3>
            <p style={{marginBottom:12, color:'#555'}}>Choose language / Yan èdè rẹ / Choisissez la langue</p>
            <div style={{display:'flex', gap:8, marginBottom:12}}>
              <button style={{flex:1,padding:8}} onClick={()=>chooseLang('en')}>English</button>
              <button style={{flex:1,padding:8}} onClick={()=>chooseLang('fr')}>Français</button>
              <button style={{flex:1,padding:8}} onClick={()=>chooseLang('yo')}>Yorùbá</button>
            </div>
            <div style={{textAlign:'right'}}><button onClick={()=>chooseLang('en')} style={{padding:'8px 12px'}}>Start</button></div>
          </div>
        </div>
      )}
      <header style={{maxWidth:800, margin:'0 auto 16px', textAlign:'center'}}>
        <h1 style={{fontSize:24, fontWeight:700}}>{t.welcome}</h1>
        <p style={{color:'#555'}}>{t.chooseLang} • {lang.toUpperCase()}</p>
      </header>
      <main style={{maxWidth:800, margin:'0 auto 40px'}}>
        <nav style={{display:'flex', gap:8, justifyContent:'center', marginBottom:12}}>
          <button onClick={()=>setTab('markets')} style={{padding:8, background:tab==='markets'?'#2563eb':'#fff'}}>{t.markets}</button>
          <button onClick={()=>setTab('videos')} style={{padding:8, background:tab==='videos'?'#2563eb':'#fff'}}>{t.videos}</button>
          <button onClick={()=>setTab('business')} style={{padding:8, background:tab==='business'?'#2563eb':'#fff'}}>{t.business}</button>
          <button onClick={()=>setTab('ai')} style={{padding:8, background:tab==='ai'?'#2563eb':'#fff'}}>{t.ai}</button>
        </nav>
        <section style={{background:'#fff', padding:16, borderRadius:8}}>
          {tab==='markets' && (<div><h2 style={{marginBottom:12}}>{t.markets}</h2><LiveMarkets /></div>)}
          {tab==='videos' && (<div><h2 style={{marginBottom:12}}>{t.videos}</h2><VideoFeed t={t} /></div>)}
          {tab==='business' && (<div><h2 style={{marginBottom:12}}>{t.business}</h2><BusinessPage t={t} /></div>)}
          {tab==='ai' && (<div><h2 style={{marginBottom:12}}>{t.ai}</h2><AIMentor t={t} /></div>)}
        </section>
      </main>
      <footer style={{textAlign:'center', color:'#666'}}>© {new Date().getFullYear()} Nexora Group</footer>
    </div>
  );
}
