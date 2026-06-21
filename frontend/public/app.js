/* =======================================================================
   TaskFlow — Vanilla JS Frontend
   API base auto-detects: same-origin when served from backend port 3000,
   otherwise targets http://localhost:3000.
   ======================================================================= */

const API_BASE = window.location.port === '3000'
  ? '/api/v1'
  : 'http://localhost:3000/api/v1';

// ── State ───────────────────────────────────────────────────────────────────
const state = {
  user: JSON.parse(localStorage.getItem('tf_user') || 'null'),
  tasks: [],
  filter: 'all',
  editingTaskId: null,
  confirmDeleteId: null,
  showCreateForm: false,
};

// ── API ─────────────────────────────────────────────────────────────────────
const api = {
  async request(method, path, body) {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${API_BASE}${path}`, opts);
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Request failed');
    return data;
  },
  register:   (username, password)          => api.request('POST', '/users/register', { username, password }),
  login:      (username, password)          => api.request('POST', '/users/login',    { username, password }),
  getTasks:   (userId, page = 1, limit = 50) => api.request('GET',  `/tasks?userId=${encodeURIComponent(userId)}&page=${page}&limit=${limit}`),
  createTask: (userId, title, description)  => api.request('POST', '/tasks', { userId, title, description }),
  updateTask: (id, userId, updates)         => api.request('PUT',  `/tasks/${id}`, { userId, ...updates }),
  deleteTask: (id, userId)                  => api.request('DELETE', `/tasks/${id}?userId=${encodeURIComponent(userId)}`),
};

// ── Persistence ─────────────────────────────────────────────────────────────
function saveUser(user) {
  state.user = user;
  if (user) localStorage.setItem('tf_user', JSON.stringify(user));
  else localStorage.removeItem('tf_user');
}

function logout() {
  saveUser(null);
  state.tasks = [];
  state.filter = 'all';
  state.editingTaskId = null;
  state.confirmDeleteId = null;
  state.showCreateForm = false;
  renderAuthView();
}

// ── Toast ────────────────────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const id = `toast-${Date.now()}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.id = id;
  el.innerHTML = `<span class="toast-icon">${icons[type] ?? 'ℹ'}</span><span>${esc(message)}</span>`;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('toast-show'));
  setTimeout(() => {
    el.classList.remove('toast-show');
    setTimeout(() => el.remove(), 320);
  }, 3500);
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[c]));
}
function showErr(el, msg)  { el.textContent = msg; el.classList.remove('hidden'); }
function hideErr(el)        { el.textContent = ''; el.classList.add('hidden'); }
function setLoading(btn, on) {
  btn.disabled = on;
  btn.querySelector('.btn-text')?.classList.toggle('hidden', on);
  btn.querySelector('.btn-loader')?.classList.toggle('hidden', !on);
}
function $(sel, ctx = document) { return ctx.querySelector(sel); }
function $$(sel, ctx = document) { return ctx.querySelectorAll(sel); }

// ── SVG icons ────────────────────────────────────────────────────────────────
const ICON = {
  check: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  edit:  `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  plus:  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  out:   `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>`,
  eye:   `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  logo:  `<svg width="26" height="26" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="13" fill="rgba(255,255,255,.18)"/><path d="M12 16h24M12 24h24M12 32h14" stroke="white" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="32" r="6.5" fill="rgba(255,255,255,.92)"/><path d="M33.5 32l1.8 2 3.5-3.5" stroke="#1565C0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

// ════════════════════════════════════════════════════════════════════════════
//  AUTH VIEW
// ════════════════════════════════════════════════════════════════════════════
function renderAuthView(tab = 'login') {
  $('#app').innerHTML = `
    <div class="auth-container">
      <div class="auth-brand">
        <div class="brand-content">
          <div class="brand-logo-svg">${ICON.logo}</div>
          <h1 class="brand-title">TaskFlow</h1>
          <p class="brand-subtitle">Organize your day,<br>accomplish your goals.</p>
          <div class="brand-features">
            <div class="brand-feature"><span class="feature-dot"></span><span>Create &amp; track tasks</span></div>
            <div class="brand-feature"><span class="feature-dot"></span><span>Mark completions instantly</span></div>
            <div class="brand-feature"><span class="feature-dot"></span><span>Stay organized daily</span></div>
          </div>
        </div>
      </div>
      <div class="auth-form-panel">
        <div class="auth-card">
          <div class="auth-tabs">
            <button class="auth-tab ${tab === 'login'    ? 'active' : ''}" data-tab="login">Sign In</button>
            <button class="auth-tab ${tab === 'register' ? 'active' : ''}" data-tab="register">Sign Up</button>
          </div>
          <div id="auth-body">${tab === 'login' ? loginFormHTML() : registerFormHTML()}</div>
        </div>
      </div>
    </div>`;

  $$('.auth-tab').forEach(t => t.addEventListener('click', () => renderAuthView(t.dataset.tab)));

  if (tab === 'login') {
    $('#login-form').addEventListener('submit', handleLogin);
  } else {
    $('#register-form').addEventListener('submit', handleRegister);
    $('#reg-password').addEventListener('input', updateStrength);
  }

  $$('.toggle-password').forEach(btn => btn.addEventListener('click', () => togglePwdVisibility(btn)));
}

function loginFormHTML() {
  return `
    <form id="login-form">
      <h2 class="form-title">Welcome back</h2>
      <p class="form-subtitle">Sign in to your account to continue</p>
      <div id="login-err" class="field-error hidden"></div>
      <div class="form-group">
        <label class="form-label" for="login-user">Username</label>
        <input id="login-user" type="text" class="form-input" placeholder="Your username" autocomplete="username" required />
      </div>
      <div class="form-group">
        <label class="form-label" for="login-pass">Password</label>
        <div class="input-wrapper">
          <input id="login-pass" type="password" class="form-input" placeholder="Your password" autocomplete="current-password" required />
          <button type="button" class="toggle-password" data-target="login-pass">${ICON.eye}</button>
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-full" id="login-btn">
        <span class="btn-text">Sign In</span>
        <span class="btn-loader hidden">●●●</span>
      </button>
      <p class="auth-switch">No account? <a href="#" id="go-register">Sign up free</a></p>
    </form>`;
}

function registerFormHTML() {
  return `
    <form id="register-form">
      <h2 class="form-title">Create account</h2>
      <p class="form-subtitle">Join TaskFlow and start managing your tasks</p>
      <div id="reg-err" class="field-error hidden"></div>
      <div class="form-group">
        <label class="form-label" for="reg-user">Username</label>
        <input id="reg-user" type="text" class="form-input" placeholder="Choose a username" autocomplete="username" required />
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-password">Password</label>
        <div class="input-wrapper">
          <input id="reg-password" type="password" class="form-input" placeholder="Minimum 8 characters" autocomplete="new-password" required minlength="8" />
          <button type="button" class="toggle-password" data-target="reg-password">${ICON.eye}</button>
        </div>
        <div class="password-strength" id="pwd-strength"></div>
      </div>
      <button type="submit" class="btn btn-primary btn-full" id="reg-btn">
        <span class="btn-text">Create Account</span>
        <span class="btn-loader hidden">●●●</span>
      </button>
      <p class="auth-switch">Already have an account? <a href="#" id="go-login">Sign in</a></p>
    </form>`;
}

function togglePwdVisibility(btn) {
  const input = document.getElementById(btn.dataset.target);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.style.opacity = input.type === 'text' ? '1' : '';
}

function updateStrength() {
  const val = $('#reg-password').value;
  const el  = $('#pwd-strength');
  if (!el) return;
  const strong = val.length >= 12 && /[A-Z]/.test(val) && /[0-9]/.test(val);
  const medium = val.length >= 8;
  const type   = val.length === 0 ? '' : strong ? 'strong' : medium ? 'medium' : 'weak';
  const labels = { strong: 'Strong', medium: 'Good', weak: 'Too short' };
  el.innerHTML = type
    ? `<div class="strength-bar strength-${type}"></div><span class="strength-label" style="color:${type==='weak'?'#EF5350':type==='medium'?'#FFA726':'#4CAF50'}">${labels[type]}</span>`
    : '';
}

async function handleLogin(e) {
  e.preventDefault();
  const username = $('#login-user').value.trim();
  const password = $('#login-pass').value;
  const errEl = $('#login-err');
  const btn   = $('#login-btn');
  hideErr(errEl);
  if (!username || !password) { showErr(errEl, 'Please fill in all fields.'); return; }
  setLoading(btn, true);
  try {
    const data = await api.login(username, password);
    saveUser(data.data);
    showToast(`Welcome back, ${esc(data.data.username)}!`, 'success');
    await renderDashboard();
  } catch (err) {
    showErr(errEl, err.message || 'Invalid username or password.');
  } finally {
    setLoading(btn, false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = $('#reg-user').value.trim();
  const password = $('#reg-password').value;
  const errEl = $('#reg-err');
  const btn   = $('#reg-btn');
  hideErr(errEl);
  if (!username) { showErr(errEl, 'Username is required.'); return; }
  if (password.length < 8) { showErr(errEl, 'Password must be at least 8 characters.'); return; }
  setLoading(btn, true);
  try {
    const data = await api.register(username, password);
    saveUser(data.data);
    showToast('Account created! Welcome to TaskFlow 🎉', 'success');
    await renderDashboard();
  } catch (err) {
    showErr(errEl, err.message || 'Registration failed. Please try again.');
  } finally {
    setLoading(btn, false);
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════════════════════════════════════════
async function renderDashboard() {
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const initial = state.filter;

  $('#app').innerHTML = `
    <div class="dashboard">
      <header class="topbar">
        <div class="topbar-inner">
          <div class="topbar-brand">
            ${ICON.logo}
            <span class="topbar-name">TaskFlow</span>
          </div>
          <div class="topbar-user">
            <div class="user-avatar">${esc(state.user.username.charAt(0).toUpperCase())}</div>
            <span class="user-name">${esc(state.user.username)}</span>
            <button class="btn-logout" id="logout-btn">${ICON.out} Sign Out</button>
          </div>
        </div>
      </header>

      <main class="dashboard-main">
        <div class="dashboard-content">
          <div class="dashboard-header">
            <div>
              <h1 class="dashboard-title">My Tasks</h1>
              <p class="dashboard-subtitle">${esc(dateStr)}</p>
            </div>
            <button class="btn btn-primary" id="new-task-btn">${ICON.plus} New Task</button>
          </div>

          <div id="create-panel" class="create-panel hidden">
            <div class="create-panel-inner">
              <h3 class="create-panel-title">New Task</h3>
              <form id="create-form">
                <div id="create-err" class="field-error hidden"></div>
                <div class="form-group">
                  <label class="form-label" for="new-title">Title <span class="required">*</span></label>
                  <input id="new-title" type="text" class="form-input" placeholder="What needs to be done?" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="new-desc">Description <span class="required">*</span></label>
                  <textarea id="new-desc" class="form-input form-textarea" placeholder="Describe this task..." rows="3" required></textarea>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn btn-ghost" id="cancel-create">Cancel</button>
                  <button type="submit" class="btn btn-primary" id="create-btn">
                    <span class="btn-text">Create Task</span>
                    <span class="btn-loader hidden">●●●</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div id="stats-bar" class="stats-bar"></div>

          <div class="filter-tabs" id="filter-tabs">
            <button class="filter-tab ${initial === 'all'       ? 'active' : ''}" data-filter="all">All</button>
            <button class="filter-tab ${initial === 'active'    ? 'active' : ''}" data-filter="active">Active</button>
            <button class="filter-tab ${initial === 'completed' ? 'active' : ''}" data-filter="completed">Completed</button>
          </div>

          <div id="task-list" class="task-list">
            <div class="loading-spinner"><div class="spinner"></div><p>Loading tasks…</p></div>
          </div>
        </div>
      </main>
    </div>`;

  // events
  $('#logout-btn').addEventListener('click', logout);

  const newBtn      = $('#new-task-btn');
  const createPanel = $('#create-panel');
  newBtn.addEventListener('click', () => {
    state.showCreateForm = !state.showCreateForm;
    createPanel.classList.toggle('hidden', !state.showCreateForm);
    if (state.showCreateForm) {
      createPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(() => $('#new-title')?.focus(), 120);
    }
  });
  $('#cancel-create').addEventListener('click', () => {
    state.showCreateForm = false;
    createPanel.classList.add('hidden');
    $('#create-form').reset();
  });
  $('#create-form').addEventListener('submit', handleCreate);

  $('#filter-tabs').addEventListener('click', e => {
    const tab = e.target.closest('.filter-tab');
    if (!tab) return;
    state.filter = tab.dataset.filter;
    $$('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderTaskList();
  });

  await loadTasks();
}

// ── Stats ────────────────────────────────────────────────────────────────────
function renderStats() {
  const total     = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const active    = total - completed;
  $('#stats-bar').innerHTML = `
    <div class="stat-card">
      <div class="stat-number">${total}</div>
      <div class="stat-label">Total</div>
    </div>
    <div class="stat-card stat-active">
      <div class="stat-number">${active}</div>
      <div class="stat-label">Active</div>
    </div>
    <div class="stat-card stat-done">
      <div class="stat-number">${completed}</div>
      <div class="stat-label">Completed</div>
    </div>`;
}

// ── Load tasks ───────────────────────────────────────────────────────────────
async function loadTasks() {
  try {
    const data = await api.getTasks(state.user.id);
    state.tasks = data.data.tasks || [];
    renderStats();
    renderTaskList();
  } catch (err) {
    $('#task-list').innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3 class="empty-title">Could not load tasks</h3>
        <p class="empty-sub">${esc(err.message)} — <a href="#" id="retry-link">Retry</a></p>
      </div>`;
    $('#retry-link')?.addEventListener('click', e => { e.preventDefault(); loadTasks(); });
  }
}

// ── Render task list ─────────────────────────────────────────────────────────
function renderTaskList() {
  const container = $('#task-list');
  const filtered  = state.tasks.filter(t => {
    if (state.filter === 'active')    return !t.completed;
    if (state.filter === 'completed') return  t.completed;
    return true;
  });

  if (filtered.length === 0) {
    const msgs = {
      all:       { icon: '📋', title: 'No tasks yet',       sub: 'Click "New Task" to create your first one!' },
      active:    { icon: '✅', title: 'All caught up!',     sub: 'No active tasks — great work!' },
      completed: { icon: '🎯', title: 'No completed tasks', sub: 'Finish a task and it will appear here.' },
    };
    const m = msgs[state.filter];
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${m.icon}</div>
        <h3 class="empty-title">${m.title}</h3>
        <p class="empty-sub">${m.sub}</p>
      </div>`;
    return;
  }

  container.innerHTML = filtered.map(t => taskCardHTML(t)).join('');
  attachCardEvents(container);
}

// ── Task card HTML ────────────────────────────────────────────────────────────
function taskCardHTML(task) {
  const isEditing  = state.editingTaskId === task.id;
  const isDeleting = state.confirmDeleteId === task.id;
  const date = new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  if (isEditing) {
    return `
      <div class="task-card task-card-editing" data-id="${esc(task.id)}">
        <div class="task-edit-form">
          <div class="form-group">
            <label class="form-label">Title</label>
            <input type="text" class="form-input edit-title" value="${esc(task.title)}" placeholder="Task title" />
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-input form-textarea edit-desc" rows="3" placeholder="Description">${esc(task.description)}</textarea>
          </div>
          <div class="edit-checkbox-row">
            <label class="checkbox-label">
              <input type="checkbox" class="edit-completed" ${task.completed ? 'checked' : ''} />
              Mark as completed
            </label>
          </div>
          <div class="form-actions">
            <button class="btn btn-ghost btn-sm btn-cancel-edit">Cancel</button>
            <button class="btn btn-primary btn-sm btn-save-edit">Save Changes</button>
          </div>
        </div>
      </div>`;
  }

  return `
    <div class="task-card ${task.completed ? 'task-completed' : ''} ${isDeleting ? 'task-confirm-delete' : ''}" data-id="${esc(task.id)}">
      <div class="task-card-header">
        <div class="task-left">
          <button class="btn-complete ${task.completed ? 'checked' : ''}" title="${task.completed ? 'Mark active' : 'Mark completed'}">${ICON.check}</button>
          <div class="task-info">
            <h3 class="task-title">${esc(task.title)}</h3>
            <p class="task-desc">${esc(task.description)}</p>
          </div>
        </div>
        <div class="task-right">
          <span class="status-badge ${task.completed ? 'badge-done' : 'badge-active'}">${task.completed ? 'Completed' : 'Active'}</span>
          <div class="task-actions">
            <button class="btn-icon btn-edit" title="Edit">${ICON.edit}</button>
            <button class="btn-icon btn-delete" title="Delete">${ICON.trash}</button>
          </div>
        </div>
      </div>
      ${isDeleting ? `
        <div class="confirm-delete-bar">
          <p>Permanently delete this task?</p>
          <div class="confirm-delete-actions">
            <button class="btn btn-ghost btn-sm btn-cancel-delete">Cancel</button>
            <button class="btn btn-danger btn-sm btn-confirm-delete">Delete</button>
          </div>
        </div>` : ''}
      <div class="task-footer">
        <span class="task-date">Created ${esc(date)}</span>
      </div>
    </div>`;
}

// ── Attach card event listeners ──────────────────────────────────────────────
function attachCardEvents(container) {
  container.querySelectorAll('.task-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.btn-complete')?.addEventListener('click',       () => toggleComplete(id));
    card.querySelector('.btn-edit')?.addEventListener('click',           () => startEdit(id));
    card.querySelector('.btn-delete')?.addEventListener('click',         () => startDeleteConfirm(id));
    card.querySelector('.btn-cancel-delete')?.addEventListener('click',  () => cancelDelete());
    card.querySelector('.btn-confirm-delete')?.addEventListener('click', () => confirmDelete(id));
    card.querySelector('.btn-cancel-edit')?.addEventListener('click',    () => cancelEdit());
    card.querySelector('.btn-save-edit')?.addEventListener('click',      () => saveEdit(id, card));
  });
}

// ── Create task ──────────────────────────────────────────────────────────────
async function handleCreate(e) {
  e.preventDefault();
  const title = $('#new-title').value.trim();
  const desc  = $('#new-desc').value.trim();
  const errEl = $('#create-err');
  const btn   = $('#create-btn');
  hideErr(errEl);
  if (!title) { showErr(errEl, 'Task title is required.'); return; }
  if (!desc)  { showErr(errEl, 'Task description is required.'); return; }
  setLoading(btn, true);
  try {
    const data = await api.createTask(state.user.id, title, desc);
    state.tasks.unshift(data.data);
    $('#create-form').reset();
    state.showCreateForm = false;
    $('#create-panel').classList.add('hidden');
    renderStats();
    renderTaskList();
    showToast('Task created!', 'success');
  } catch (err) {
    showErr(errEl, err.message || 'Failed to create task.');
  } finally {
    setLoading(btn, false);
  }
}

// ── Toggle complete ───────────────────────────────────────────────────────────
async function toggleComplete(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  try {
    const data = await api.updateTask(id, state.user.id, { completed: !task.completed });
    const idx = state.tasks.findIndex(t => t.id === id);
    state.tasks[idx] = data.data;
    renderStats();
    renderTaskList();
    showToast(data.data.completed ? 'Marked as completed!' : 'Marked as active!', 'success');
  } catch (err) {
    showToast(err.message || 'Could not update task.', 'error');
  }
}

// ── Edit ──────────────────────────────────────────────────────────────────────
function startEdit(id) {
  state.editingTaskId  = id;
  state.confirmDeleteId = null;
  renderTaskList();
  setTimeout(() => document.querySelector(`[data-id="${id}"] .edit-title`)?.focus(), 50);
}

function cancelEdit() {
  state.editingTaskId = null;
  renderTaskList();
}

async function saveEdit(id, card) {
  const title     = card.querySelector('.edit-title').value.trim();
  const desc      = card.querySelector('.edit-desc').value.trim();
  const completed = card.querySelector('.edit-completed').checked;
  if (!title) { showToast('Title cannot be empty.', 'error'); return; }
  if (!desc)  { showToast('Description cannot be empty.', 'error'); return; }
  try {
    const data = await api.updateTask(id, state.user.id, { title, description: desc, completed });
    const idx = state.tasks.findIndex(t => t.id === id);
    state.tasks[idx] = data.data;
    state.editingTaskId = null;
    renderStats();
    renderTaskList();
    showToast('Task updated!', 'success');
  } catch (err) {
    showToast(err.message || 'Could not save changes.', 'error');
  }
}

// ── Delete (with inline confirmation) ────────────────────────────────────────
function startDeleteConfirm(id) {
  state.confirmDeleteId = id;
  state.editingTaskId   = null;
  renderTaskList();
}

function cancelDelete() {
  state.confirmDeleteId = null;
  renderTaskList();
}

async function confirmDelete(id) {
  try {
    await api.deleteTask(id, state.user.id);
    state.tasks = state.tasks.filter(t => t.id !== id);
    state.confirmDeleteId = null;
    renderStats();
    renderTaskList();
    showToast('Task deleted.', 'info');
  } catch (err) {
    showToast(err.message || 'Could not delete task.', 'error');
  }
}

// ── Go-to-register / go-to-login links (delegated, works after re-renders) ───
document.addEventListener('click', e => {
  if (e.target.id === 'go-register') { e.preventDefault(); renderAuthView('register'); }
  if (e.target.id === 'go-login')    { e.preventDefault(); renderAuthView('login'); }
});

// ── Boot ─────────────────────────────────────────────────────────────────────
if (state.user) {
  renderDashboard();
} else {
  renderAuthView();
}