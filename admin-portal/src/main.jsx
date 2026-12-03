import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { configured, supabase } from './supabase';
import './style.css';

function App() {
  const [session, setSession] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [tab, setTab] = useState('overview');
  const [projects, setProjects] = useState([]);
  const [posts, setPosts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [project, setProject] = useState({
    title: '',
    description: '',
    category: 'Business website',
    thumbnail_url: '',
    demo_url: ''
  });

  const [post, setPost] = useState({
    title: '',
    content: '',
    post_type: 'note',
    media_url: '',
    external_url: ''
  });

  // Shared logo asset from admin-portal/public/vglads-logo.png
  const logoSrc = '/vglads-logo.png';

  useEffect(() => {
    if (!configured) return;

    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function verify() {
      setAdmin(false);
      if (!session) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

      if (error || data?.role !== 'admin') {
        setMsg('This account does not have administrator permission.');
        await supabase.auth.signOut();
        return;
      }

      setAdmin(true);
      loadAll();
    }

    verify();
  }, [session]);

  async function loadAll() {
    const [p, po, e, q] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('posts').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*').order('created_at', { ascending: false }),
      supabase.from('questions').select('*').order('created_at', { ascending: false })
    ]);

    setProjects(p.data || []);
    setPosts(po.data || []);
    setEnquiries(e.data || []);
    setQuestions(q.data || []);
  }

  async function login(event) {
    event.preventDefault();
    setMsg('');
    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setBusy(false);
    if (error) setMsg(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdmin(false);
    setSession(null);
  }

  async function saveProject(event) {
    event.preventDefault();
    setBusy(true);

    const { error } = await supabase
      .from('projects')
      .insert({ ...project, published: true });

    setBusy(false);
    setMsg(error?.message || 'Project published to the public website.');

    if (!error) {
      setProject({
        title: '',
        description: '',
        category: 'Business website',
        thumbnail_url: '',
        demo_url: ''
      });
      loadAll();
    }
  }

  async function savePost(event) {
    event.preventDefault();
    setBusy(true);

    const { error } = await supabase
      .from('posts')
      .insert({ ...post, published: true });

    setBusy(false);
    setMsg(error?.message || 'Post published to the public website.');

    if (!error) {
      setPost({
        title: '',
        content: '',
        post_type: 'note',
        media_url: '',
        external_url: ''
      });
      loadAll();
    }
  }

  async function upload(file, setUrl) {
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();
    const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;

    setBusy(true);

    const { error } = await supabase.storage
      .from('site-media')
      .upload(path, file, { upsert: false });

    if (error) {
      setMsg(error.message);
      setBusy(false);
      return;
    }

    const { data } = supabase.storage.from('site-media').getPublicUrl(path);
    setUrl(data.publicUrl);
    setBusy(false);
    setMsg('File uploaded. Publish the form to use it.');
  }

  async function remove(table, id) {
    if (!confirm('Delete this item?')) return;

    const { error } = await supabase.from(table).delete().eq('id', id);
    setMsg(error?.message || 'Deleted.');
    loadAll();
  }

  async function answer(question) {
    const answerText = prompt('Write your reply to this customer question:');
    if (!answerText) return;

    const { error } = await supabase
      .from('questions')
      .update({
        answer: answerText,
        status: 'answered',
        is_public: confirm('Make this question and answer visible on the public website?')
      })
      .eq('id', question.id);

    setMsg(error?.message || 'Reply saved.');
    loadAll();
  }

  async function updateEnquiry(id, status) {
    const { error } = await supabase.from('enquiries').update({ status }).eq('id', id);
    setMsg(error?.message || 'Enquiry updated.');
    loadAll();
  }

  const loginLogoStyle = {
    display: 'block',
    width: '180px',
    maxWidth: '100%',
    height: 'auto',
    maxHeight: '105px',
    objectFit: 'contain',
    objectPosition: 'left center',
    marginBottom: '24px'
  };

  if (!configured) {
    return (
      <div className="center">
        <div className="login">
          <img src={logoSrc} alt="V-GLADS Web Solutions" style={loginLogoStyle} />
          <h1>V-GLADS Admin</h1>
          <p>Add your Supabase URL and publishable key to the admin portal .env file.</p>
        </div>
      </div>
    );
  }

  if (!session || !admin) {
    return (
      <div className="center">
        <form className="login" onSubmit={login}>
          <img src={logoSrc} alt="V-GLADS Web Solutions" style={loginLogoStyle} />
          <div className="tag">PRIVATE ADMINISTRATION</div>
          <h1>Welcome back.</h1>
          <p>Sign in with your authorised V-GLADS administrator account.</p>

          <label>Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={event => setEmail(event.target.value)}
            placeholder="Admin email"
          />

          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={event => setPassword(event.target.value)}
            placeholder="Your password"
          />

          <button disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in securely ↗'}
          </button>

          {msg && <div className="message">{msg}</div>}
        </form>
      </div>
    );
  }

  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <img
            src={logoSrc}
            alt="V-GLADS logo"
            style={{
              width: '58px',
              height: '48px',
              objectFit: 'contain',
              flexShrink: 0
            }}
          />
          <span>
            V-GLADS
            <small>CONTROL CENTRE</small>
          </span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {[
          ['overview', '▦', 'Overview'],
          ['projects', '◫', 'Website demos'],
          ['posts', '▤', 'Posts & media'],
          ['enquiries', '✉', 'Enquiries'],
          ['questions', '?', 'Customer questions']
        ].map(([id, icon, label]) => (
          <button
            className={tab === id ? 'active' : ''}
            key={id}
            onClick={() => {
              setTab(id);
              setMsg('');
            }}
          >
            <b>{icon}</b>
            {label}
          </button>
        ))}

        <div className="side-bottom">
          <span>{session.user.email}</span>
          <button onClick={logout}>↪ Sign out</button>
        </div>
      </aside>

      <main className="content">
        <header>
          <div>
            <span className="tag">V-GLADS / ADMIN</span>
            <h1>
              {({
                overview: 'Overview',
                projects: 'Website demos',
                posts: 'Posts & media',
                enquiries: 'Customer enquiries',
                questions: 'Customer questions'
              })[tab]}
            </h1>
          </div>
          <button className="outline" onClick={loadAll}>↻ Refresh</button>
        </header>

        {msg && <div className="message">{msg}</div>}

        {tab === 'overview' && (
          <>
            <div className="welcome">
              <div>
                <span className="tag">YOUR DIGITAL STUDIO</span>
                <h2>
                  Make ideas visible.
                  <br />
                  <em>Manage everything here.</em>
                </h2>
                <p>
                  Publish from this private portal. Approved content appears on your public
                  V-GLADS website.
                </p>
              </div>
              <div className="welcome-mark">
                <img
                  src={logoSrc}
                  alt="V-GLADS Web Solutions"
                  style={{
                    display: 'block',
                    width: '190px',
                    maxWidth: '100%',
                    height: 'auto',
                    objectFit: 'contain'
                  }}
                />
              </div>
            </div>

            <div className="stats">
              {[
                ['Website demos', projects.length],
                ['Published posts', posts.length],
                ['Enquiries', enquiries.length],
                ['Questions', questions.filter(q => q.status === 'pending').length + ' pending']
              ].map(item => (
                <div className="stat" key={item[0]}>
                  <span>{item[0]}</span>
                  <strong>{item[1]}</strong>
                </div>
              ))}
            </div>

            <div className="panel">
              <h3>Quick actions</h3>
              <div className="quick">
                {[
                  ['projects', '＋ Add website demo'],
                  ['posts', '✦ Publish an update'],
                  ['enquiries', '✉ View enquiries'],
                  ['questions', '? Answer questions']
                ].map(item => (
                  <button key={item[0]} onClick={() => setTab(item[0])}>
                    {item[1]} ↗
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'projects' && (
          <div className="columns">
            <form className="panel form" onSubmit={saveProject}>
              <h3>Publish a website demo</h3>
              <input
                required
                placeholder="Project title"
                value={project.title}
                onChange={event => setProject({ ...project, title: event.target.value })}
              />
              <textarea
                placeholder="Short description"
                value={project.description}
                onChange={event => setProject({ ...project, description: event.target.value })}
              />
              <select
                value={project.category}
                onChange={event => setProject({ ...project, category: event.target.value })}
              >
                {[
                  'Business website',
                  'Restaurant',
                  'E-commerce',
                  'Hotel & booking',
                  'Education',
                  'Portfolio',
                  'Web application',
                  'Other'
                ].map(item => <option key={item}>{item}</option>)}
              </select>
              <input
                placeholder="Thumbnail image URL (or upload below)"
                value={project.thumbnail_url}
                onChange={event => setProject({ ...project, thumbnail_url: event.target.value })}
              />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={event => upload(event.target.files[0], url =>
                  setProject(current => ({ ...current, thumbnail_url: url }))
                )}
              />
              <input
                placeholder="Live demo URL (https://…)"
                value={project.demo_url}
                onChange={event => setProject({ ...project, demo_url: event.target.value })}
              />
              <button disabled={busy}>Publish demo ↗</button>
            </form>

            <div className="panel">
              <h3>Published demos ({projects.length})</h3>
              {projects.map(item => (
                <div className="item" key={item.id}>
                  <div>
                    <b>{item.title}</b>
                    <small>{item.category} · {item.published ? 'Published' : 'Draft'}</small>
                  </div>
                  <button className="delete" onClick={() => remove('projects', item.id)}>Delete</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'posts' && (
          <div className="columns">
            <form className="panel form" onSubmit={savePost}>
              <h3>Create a post</h3>
              <input
                required
                placeholder="Post title"
                value={post.title}
                onChange={event => setPost({ ...post, title: event.target.value })}
              />
              <select
                value={post.post_type}
                onChange={event => setPost({ ...post, post_type: event.target.value })}
              >
                {['note', 'image', 'video', 'link'].map(item => (
                  <option key={item} value={item}>
                    {item[0].toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="Write your note or description"
                value={post.content}
                onChange={event => setPost({ ...post, content: event.target.value })}
              />

              {post.post_type === 'image' && (
                <>
                  <input
                    placeholder="Image URL"
                    value={post.media_url}
                    onChange={event => setPost({ ...post, media_url: event.target.value })}
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={event => upload(event.target.files[0], url =>
                      setPost(current => ({ ...current, media_url: url }))
                    )}
                  />
                </>
              )}

              {post.post_type === 'video' && (
                <input
                  placeholder="YouTube/Vimeo video URL"
                  value={post.media_url}
                  onChange={event => setPost({ ...post, media_url: event.target.value })}
                />
              )}

              {post.post_type === 'link' && (
                <input
                  placeholder="External link URL"
                  value={post.external_url}
                  onChange={event => setPost({ ...post, external_url: event.target.value })}
                />
              )}

              <button disabled={busy}>Publish post ↗</button>
            </form>

            <div className="panel">
              <h3>Recent posts ({posts.length})</h3>
              {posts.map(item => (
                <div className="item" key={item.id}>
                  <div>
                    <b>{item.title}</b>
                    <small>{item.post_type} · {item.published ? 'Published' : 'Draft'}</small>
                  </div>
                  <button className="delete" onClick={() => remove('posts', item.id)}>Delete</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'enquiries' && (
          <div className="panel">
            <h3>Customer enquiries ({enquiries.length})</h3>
            {enquiries.map(item => (
              <div className="record" key={item.id}>
                <div>
                  <b>{item.customer_name}</b>
                  <small>
                    {item.email} · {item.phone || 'No phone'} · {item.service || 'General'}
                  </small>
                  <p>{item.message}</p>
                </div>
                <select
                  value={item.status}
                  onChange={event => updateEnquiry(item.id, event.target.value)}
                >
                  {['new', 'contacted', 'completed', 'closed'].map(status => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === 'questions' && (
          <div className="panel">
            <h3>Customer questions ({questions.length})</h3>
            {questions.map(item => (
              <div className="record" key={item.id}>
                <div>
                  <b>{item.customer_name} · {item.status}</b>
                  <small>{item.email}</small>
                  <p>{item.question}</p>
                  {item.answer && <p className="answer">Reply: {item.answer}</p>}
                </div>
                <div className="row-actions">
                  <button onClick={() => answer(item)}>Reply</button>
                  <button className="delete" onClick={() => remove('questions', item.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer>
          V-GLADS CONTROL CENTRE
          <span>Connected to Supabase · Protected by database policies</span>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
