import {useEffect,useRef,useState} from 'react'
import {about,projects,skills,journey,links,email,chapters,FIRST,LAST,STOPS} from './data.js'
import {createWorld} from './world.js'
import {sound} from './sound.js'

const Out=({href,children,...r})=><a href={href} target="_blank" rel="noreferrer" {...r}>{children}</a>
const Links=()=><div className="row">{links.map(([t,h])=><Out key={t} href={h} className="pill">{t}</Out>)}</div>

const P=({i,stop,name,children})=><section className={`panel ${name} ${stop===i?'on':''}`} inert={stop!==i}>{children}</section>

const REST=.9

export default function App(){
  const canvas=useRef(),world=useRef(),dlg=useRef(),ring=useRef(),[ready,setReady]=useState(false),[flat,setFlat]=useState(false)
  const [stop,setStop]=useState(0),[on,setOn]=useState(false),[menu,setMenu]=useState(false),[wow,setWow]=useState(0),[tab,setTab]=useState(0),[scrolled,setScrolled]=useState(false)
  /* About holds still for a while: REST extra stops of scrolling */
  const at=()=>{const v=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*(STOPS-1+REST);return v<1?v:v<1+REST?1:v-REST}
  const place=i=>i<1?i:i===1?1+REST*.45:i+REST
  const goTo=i=>{setMenu(false);dlg.current?.close();scrollTo({top:place(i)/(STOPS-1+REST)*(document.documentElement.scrollHeight-innerHeight),behavior:Math.abs(i-at())>2.5||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
  useEffect(()=>{
    history.scrollRestoration='manual'
    let w;try{w=world.current=createWorld(canvas.current,{onReady:()=>setTimeout(()=>setReady(true),Math.max(0,2100-performance.now())),onOpen:i=>projects[i].live&&open(projects[i].live,'_blank','noopener'),onDance:()=>setWow(n=>n+1)})}catch(e){console.warn(e);setFlat(true);setReady(true);return}
    const s=()=>{const v=at();w.go(v);ring.current?.style.setProperty('--p',Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));if(v>.12)setScrolled(true);document.body.classList.toggle('about-on',Math.round(v)===1);setStop(Math.round(v))};s();addEventListener('scroll',s,{passive:true})
    const key=e=>{if(dlg.current?.open||e.target.closest?.('a,button')&&e.key===' ')return
      const d={ArrowDown:1,ArrowRight:1,PageDown:1,' ':1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();goTo(Math.min(STOPS-1,Math.max(0,Math.round(at())+d)))}}
    addEventListener('keydown',key)
    return()=>{removeEventListener('scroll',s);removeEventListener('keydown',key);w.dispose()}
  },[])
  /* the About card must never cover the menu */
  useEffect(()=>{const fit=()=>{const c=document.querySelector('.about');c.style.zoom=1;const room=innerHeight-86-parseFloat(getComputedStyle(c).bottom);c.style.zoom=Math.max(.68,Math.min(1,room/c.offsetHeight))}
    fit();document.fonts?.ready.then(fit);addEventListener('resize',fit);return()=>removeEventListener('resize',fit)},[])
  useEffect(()=>{if(!wow)return;const t=setTimeout(()=>setWow(0),3000);return()=>clearTimeout(t)},[wow])
  const chapter=[...chapters].reverse().find(c=>stop>=c[1])?.[0]
  return <>
    <canvas ref={canvas} className="world" aria-hidden="true"/><div className={`shade ${stop>LAST&&stop<STOPS-1?"deep":stop===1?"abt":""}`} aria-hidden="true"/>
    <div className={`loader ${ready?'done':''}`} role="status"><pre><b>const</b> <i>muhannad</i> = <u>designer</u> + <u>developer</u></pre><span/></div>
    <header><button className="brand" onClick={()=>goTo(0)}><b>MS</b><span>Muhannad Salah</span></button>
      <div className="tools"><button aria-pressed={on} onClick={()=>{sound(!on);setOn(!on)}}>Sound {on?'on':'off'}</button>
      <button className="burger" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'Close':'Menu'}</button></div></header>
    <nav className={menu?'open':''} aria-label="Chapters">{chapters.map(([t,i])=><button key={t} aria-current={chapter===t||undefined} onClick={()=>goTo(i)}>{t}</button>)}
      <button onClick={()=>{setMenu(false);dlg.current.showModal()}}>All projects</button></nav>
    <main style={{height:`${(STOPS+REST)*85}vh`}}>
      <P stop={stop} i={0} name="hero"><h1>I design it,<br/><em>then I build it.</em></h1><p className="who"><b>Muhannad Salah</b>Software developer <i>/</i> UI/UX designer</p><button className="pill solid" onClick={()=>goTo(FIRST)}>See the work</button></P>
      <P stop={stop} i={1} name="about"><h2>About me</h2><p className="lead">{about.lead}</p><div className="tabs">{['Me',...about.rows.map(r=>r[2]||r[0])].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>setTab(i)}>{t}</button>)}</div><p className={tab===0?'sel':undefined}>{about.text}</p><dl className={tab?'sel':undefined}>{about.rows.map(([k,v],i)=><div key={k} className={tab===i+1?'sel':undefined} style={{'--i':i}}><dt>{k}</dt><dd>{v.map(([a,b])=><span key={a}><b>{a}</b>{b}</span>)}</dd></div>)}</dl><Links/></P>
      {projects.map((p,i)=><P key={p.id} stop={stop} i={i+FIRST} name="work"><div className="tag" style={{color:p.color}}>{i+1} of {projects.length}<span>{p.tags}</span></div><h2>{p.title}</h2><p>{p.text}</p>
        <div className="row">{p.live&&<Out href={p.live} className="pill solid">View live</Out>}{p.code&&<Out href={p.code} className="pill">Code</Out>}{!p.live&&!p.code&&<small>Private project, link coming soon</small>}</div></P>)}
      <P stop={stop} i={LAST+1} name="skills"><h2>What I work with</h2><dl>{skills.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></P>
      <P stop={stop} i={LAST+2} name="journey"><h2>My journey</h2><ol>{journey.map(([d,t,w])=><li key={d}><time>{d}</time><b>{t}</b><span>{w}</span></li>)}</ol></P>
      <P stop={stop} i={LAST+3} name="contact"><h2>Let’s make<br/><em>something good.</em></h2><a className="mail" href={`mailto:${email}`}>{email}</a><Links/><small>Designed and built by Muhannad Salah, Cairo, Egypt</small></P>
    </main>
    <div className={`hint ${stop<2&&ready?'on':''} ${stop===1?'drag':''}`} aria-hidden="true">{stop===1?'Drag her to spin':'Tap the dancer'}</div>
    <button ref={ring} className={`ring ${ready?'on':''} ${scrolled?'':'first'} ${stop===STOPS-1?'full':''}`} aria-label={stop===STOPS-1?'Back to the top':'Scroll to the next part'} onClick={()=>goTo(stop===STOPS-1?0:stop+1)}>
      <svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7fe9d2"/><stop offset="1" stopColor="#8f8bff"/></linearGradient></defs><circle cx="30" cy="30" r="27"/><circle className="fill" cx="30" cy="30" r="27" pathLength="1"/><g className="go"><path d="M22 23l8 8 8-8"/><path d="M22 32l8 8 8-8"/></g></svg><span>Scroll down</span></button>
    <div className={`wow ${wow?"on":""}`} role="status">{wow?"✓ build passed. dance() is running":""}</div>
    <dialog ref={dlg} className="overlay" onClick={e=>e.target===dlg.current&&dlg.current.close()}><div className="sheet"><div className="top"><h2>All projects</h2><button className="pill" onClick={()=>dlg.current.close()}>Close</button></div>
      <ul>{projects.map((p,i)=><li key={p.id}><button onClick={()=>goTo(i+FIRST)}><img src={p.shot} alt="" loading="lazy"/><b>{p.title}</b><span>{p.tags}</span></button></li>)}</ul></div></dialog>
    {flat&&<p className="flat">Your browser can’t show 3D here. Open All projects to see the work.</p>}
  </>
}
