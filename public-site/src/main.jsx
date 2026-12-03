import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { configured, supabase } from './supabase';
import './style.css';

const email = 'gauthamkrishna268@gmail.com';
const phone = '8547385662';

function App() {
  const [projects,setProjects]=useState([]);
  const [posts,setPosts]=useState([]);
  const [questions,setQuestions]=useState([]);
  const [loading,setLoading]=useState(true);
  const [notice,setNotice]=useState('');
  const [enquiry,setEnquiry]=useState({customer_name:'',email:'',phone:'',service:'Website development',message:''});
  const [question,setQuestion]=useState({customer_name:'',email:'',question:''});

  async function load() {
    if(!configured){setLoading(false);return;}
    setLoading(true);
    const [p,po,q]=await Promise.all([
      supabase.from('projects').select('id,title,description,category,thumbnail_url,demo_url').eq('published',true).order('created_at',{ascending:false}),
      supabase.from('posts').select('id,title,content,post_type,media_url,external_url').eq('published',true).order('created_at',{ascending:false}),
      supabase.from('questions').select('id,customer_name,question,answer').eq('status','answered').eq('is_public',true).order('created_at',{ascending:false})
    ]);
    if(p.error||po.error||q.error) setNotice('Some content could not be loaded. Please refresh later.');
    setProjects(p.data||[]);setPosts(po.data||[]);setQuestions(q.data||[]);setLoading(false);
  }
  useEffect(()=>{load();},[]);
  async function submitEnquiry(e){
    e.preventDefault();setNotice('');
    if(!configured){setNotice('Website database is not configured yet. Please contact us by email or WhatsApp.');return;}
    const {error}=await supabase.from('enquiries').insert(enquiry);
    if(error){setNotice('Your enquiry could not be sent. Please try WhatsApp or email.');}
    else {setNotice('Thank you! Your enquiry has been received.');setEnquiry({customer_name:'',email:'',phone:'',service:'Website development',message:''});}
  }
  async function submitQuestion(e){
    e.preventDefault();setNotice('');
    if(!configured){setNotice('Question form is temporarily unavailable. Please email us.');return;}
    const {error}=await supabase.from('questions').insert(question);
    if(error){setNotice('Your question could not be sent. Please try again later.');}
    else {setNotice('Question submitted. We will review and reply soon.');setQuestion({customer_name:'',email:'',question:''});}
  }
  return <><header className="nav"><a className="brand" href="#"><img src="/vglads-logo.png"/><span>V-GLADS<small>WEB SOLUTIONS</small></span></a><nav><a href="#work">Our work</a><a href="#services">Services</a><a href="#updates">Updates</a><a href="#contact">Contact</a></nav><a className="nav-cta" href="#contact">Start a project ↗</a></header>
  <main>
    <section className="hero"><div className="orb orb1"></div><div className="orb orb2"></div><div className="hero-copy"><div className="eyebrow"><i/> DIGITAL EXPERIENCES, BUILT WITH PURPOSE</div><h1>Ideas deserve<br/><span>a powerful</span> digital home.</h1><p>We design and develop modern websites and digital experiences that help businesses look sharper, work smarter and grow online.</p><div className="actions"><a className="primary" href="#contact">Let's build something ↗</a><a className="secondary" href="#work">Explore our work ↓</a></div><div className="hero-meta"><span>WEB DEVELOPMENT</span><b>✦</b><span>CREATIVE TECHNOLOGY</span><b>✦</b><span>GROWTH-READY</span></div></div><div className="hero-art"><div className="glass-card"><div className="card-top"><span>V / DIGITAL STUDIO</span><span>01 — 03</span></div><div className="code-window"><div className="dots"><i/><i/><i/></div><div className="code-lines"><b>&lt;build</b><strong>your next</strong><em>big idea.</em><small>design · develop · launch</small></div></div><div className="floating-chip">✦ Crafted for impact</div><div className="circle-mark"><span className="circle-letter">V</span><span className="circle-letter">G</span></div></div></div></section>
    <section className="trust"><span>YOUR DIGITAL PARTNER</span><strong>From first idea to final launch.</strong><span>DESIGN / DEVELOPMENT / DIGITAL GROWTH</span></section>
    <section className="section" id="services"><div className="section-head"><div><div className="eyebrow">WHAT WE DO</div><h2>Digital solutions<br/><span>that move you forward.</span></h2></div><p>Thoughtful design meets reliable development. Choose the support your next idea needs.</p></div><div className="service-grid">{[['01','Website development','Responsive business websites, landing pages and custom experiences.'],['02','E-commerce websites','Product catalogues, shopping experiences and online stores.'],['03','UI / UX design','Clear, modern interfaces designed around your customers.'],['04','Web applications','Purpose-built tools, dashboards and digital workflows.'],['05','AI & integrations','Connect useful tools and intelligent features to your business.'],['06','Maintenance & support','Updates, improvements and ongoing website care.']].map(x=><article className="service" key={x[0]}><span>{x[0]}</span><h3>{x[1]}</h3><p>{x[2]}</p><b>↗</b></article>)}</div></section>
    <section className="section work" id="work"><div className="section-head"><div><div className="eyebrow">SELECTED WORK</div><h2>Explore what<br/><span>we can create.</span></h2></div><p>Browse our website concepts and live demonstrations. Each project shows a different way to bring a business online.</p></div>{!configured&&<div className="setup-note">Connect Supabase to load your published demos. The gallery will populate automatically when you publish projects from the admin portal.</div>}{loading?<p className="muted">Loading projects…</p>:projects.length?<div className="project-grid">{projects.map(p=><article className="project" key={p.id}>{p.thumbnail_url?<img src={p.thumbnail_url} alt=""/>:<div className="project-placeholder"><span>V-GLADS / CONCEPT</span><b>{p.category||'WEB EXPERIENCE'}</b></div>}<div className="project-info"><small>{p.category||'PROJECT'}</small><h3>{p.title}</h3><p>{p.description}</p>{p.demo_url&&<a href={p.demo_url} target="_blank" rel="noreferrer">View live demo ↗</a>}</div></article>)}</div>:<div className="empty-work"><div className="empty-icon">✳</div><h3>Our showcase is taking shape.</h3><p>New website demos will appear here as soon as they are published.</p></div>}</section>
    <section className="section updates" id="updates"><div className="section-head"><div><div className="eyebrow">STUDIO JOURNAL</div><h2>Notes, ideas<br/><span>and updates.</span></h2></div><p>Project announcements, useful links, articles and visual updates from V-GLADS.</p></div>{loading?<p className="muted">Loading updates…</p>:posts.length?<div className="post-grid">{posts.map(p=><article className="post" key={p.id}>{p.media_url&&p.post_type==='image'&&<img src={p.media_url} alt=""/>}{p.media_url&&p.post_type==='video'&&<a className="video-link" href={p.media_url} target="_blank" rel="noreferrer">▶ Watch video</a>}<small>{p.post_type?.toUpperCase()}</small><h3>{p.title}</h3><p>{p.content}</p>{p.external_url&&<a href={p.external_url} target="_blank" rel="noreferrer">Open resource ↗</a>}</article>)}</div>:<div className="empty-work"><h3>Fresh updates are on the way.</h3><p>Check back soon for news and resources.</p></div>}</section>
    <section className="section faq"><div className="section-head"><div><div className="eyebrow">CUSTOMER QUESTIONS</div><h2>Good questions.<br/><span>Clear answers.</span></h2></div><p>Ask us anything about a website project. Selected answers may be shared here to help other visitors.</p></div><div className="faq-grid"><div>{questions.length?questions.map(q=><article className="qa" key={q.id}><h3>{q.question}</h3><p>{q.answer}</p></article>):<div className="empty-work"><p>There are no public answers yet. Be the first to ask us a question.</p></div>}</div><form className="form-card" onSubmit={submitQuestion}><h3>Ask V-GLADS</h3><input required placeholder="Your name" value={question.customer_name} onChange={e=>setQuestion({...question,customer_name:e.target.value})}/><input required type="email" placeholder="Email address" value={question.email} onChange={e=>setQuestion({...question,email:e.target.value})}/><textarea required minLength="5" placeholder="Type your question…" value={question.question} onChange={e=>setQuestion({...question,question:e.target.value})}/><button>Send question ↗</button></form></div></section>
    <section className="contact" id="contact"><div className="contact-copy"><div className="eyebrow">HAVE A PROJECT IN MIND?</div><h2>Let's make<br/><span>it real.</span></h2><p>Tell us what you're imagining. We'll help you take the next step.</p><a href={`https://wa.me/91${phone}`} target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a><a href={`mailto:${email}`}>{email}</a><a href={`tel:+91${phone}`}>+91 {phone}</a></div><form className="contact-form" onSubmit={submitEnquiry}><h3>Start a conversation</h3><div className="two"><input required placeholder="Your name" value={enquiry.customer_name} onChange={e=>setEnquiry({...enquiry,customer_name:e.target.value})}/><input required type="email" placeholder="Email address" value={enquiry.email} onChange={e=>setEnquiry({...enquiry,email:e.target.value})}/></div><input placeholder="Phone / WhatsApp" value={enquiry.phone} onChange={e=>setEnquiry({...enquiry,phone:e.target.value})}/><select value={enquiry.service} onChange={e=>setEnquiry({...enquiry,service:e.target.value})}>{['Website development','E-commerce website','Web application','UI / UX design','Website maintenance','Other'].map(s=><option key={s}>{s}</option>)}</select><textarea required minLength="5" placeholder="Tell us a little about your project…" value={enquiry.message} onChange={e=>setEnquiry({...enquiry,message:e.target.value})}/><button>Send enquiry ↗</button>{notice&&<p className="notice" role="status">{notice}</p>}</form></section>
  </main><footer><a className="brand" href="#"><img src="/vglads-logo.png"/><span>V-GLADS<small>WEB SOLUTIONS</small></span></a><span>Transforming ideas into digital reality.</span><span>© {new Date().getFullYear()} V-GLADS</span></footer></>;
}
createRoot(document.getElementById('root')).render(<App/>);
