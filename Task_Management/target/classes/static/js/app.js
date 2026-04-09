// ---------- CONFIG ----------
const API_BASE_URL = 'http://localhost:8080/api';

// ---------- DATA ----------
let tasks = [];
let currentUser = null;
let currentView = "overview";
let searchQuery = "";
let sortKey = "deadline", sortDir = "asc";
let currentPage = 1, rowsPerPage = 6;

// DOM elements
const authScreen = document.getElementById('authScreen');
const appScreen = document.getElementById('appScreen');
const dynamicContainer = document.getElementById('dynamicContent');
const globalSearch = document.getElementById('globalSearchInput');
const fab = document.getElementById('fabBtn');
const modalOverlay = document.getElementById('taskModal');
const toast = document.getElementById('toastMsg');

function showToastMsg(msg, isError = false) {
    toast.innerText = msg;
    toast.style.background = isError ? '#ef4444' : '#0f172a';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---------- API CALLS ----------
async function fetchTasks() {
    if (!currentUser) return;
    try {
        const response = await fetch(`${API_BASE_URL}/v1/tasks/user/${currentUser.email}`);
        if (response.ok) {
            tasks = await response.json();
            renderCurrentView();
        }
    } catch (error) {
        console.error("Error fetching tasks:", error);
    }
}

async function saveTaskApi(taskData) {
    const isEdit = !!taskData.id;
    const url = isEdit ? `${API_BASE_URL}/v1/tasks/${taskData.id}` : `${API_BASE_URL}/v1/tasks`;
    const method = isEdit ? 'PUT' : 'POST';
    if (!isEdit) taskData.userId = currentUser.id;

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });
        if (response.ok) {
            await fetchTasks();
            modalOverlay.classList.remove('active');
            showToastMsg(isEdit ? 'Task updated' : 'Task created');
        } else {
            showToastMsg('Failed to save task', true);
        }
    } catch (error) {
        showToastMsg('Network error', true);
    }
}

async function deleteTaskApi(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/v1/tasks/${id}`, { method: 'DELETE' });
        if (response.ok) {
            await fetchTasks();
            showToastMsg('Task deleted');
        }
    } catch (error) {
        showToastMsg('Error deleting task', true);
    }
}

async function deleteAllTasksApi() {
    try {
        const response = await fetch(`${API_BASE_URL}/v1/tasks/user/${currentUser.email}/all`, { method: 'DELETE' });
        if (response.ok) {
            await fetchTasks();
            showToastMsg('All tasks deleted');
        }
    } catch (error) {
        showToastMsg('Error clearing tasks', true);
    }
}

// ---------- UI Render ----------
function renderCurrentView() {
    if (!dynamicContainer) return;
    if (currentView === 'overview') renderOverview();
    else if (currentView === 'matrix') renderMatrix();
    else if (currentView === 'manager') renderManager();
}

function renderOverview() {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'DONE').length;
    const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
    const todo = tasks.filter(t => t.status === 'TODO').length;
    const maxVal = Math.max(1, total);
    const donePercent = (done / maxVal) * 100;
    const progPercent = (inProgress / maxVal) * 100;
    const todoPercent = (todo / maxVal) * 100;
    dynamicContainer.innerHTML = `
        <h2 style="margin-bottom:1rem;">Dashboard</h2>
        <div class="stats-grid">
            <div class="stat-card" data-goto="manager"><h4> Total Tasks</h4><div class="stat-value">${total}</div></div>
            <div class="stat-card"><h4> Completed</h4><div class="stat-value">${done}</div></div>
            <div class="stat-card"><h4> In Progress</h4><div class="stat-value">${inProgress}</div></div>
            <div class="stat-card"><h4> To Do</h4><div class="stat-value">${todo}</div></div>
        </div>
        <div class="chart-card"><h3>Task distribution</h3><div class="bar-container">
            <div><div class="bar" style="height: ${donePercent}px; background:#3b82f6;"></div><div class="bar-label">Done</div></div>
            <div><div class="bar" style="height: ${progPercent}px; background:#f59e0b;"></div><div class="bar-label">Progress</div></div>
            <div><div class="bar" style="height: ${todoPercent}px; background:#94a3b8;"></div><div class="bar-label">Todo</div></div>
        </div></div>
    `;
    document.querySelectorAll('.stat-card[data-goto="manager"]').forEach(card => card.addEventListener('click', () => switchView('manager')));
}

function getPriorityLabel(task) {
    if (task.urgent && task.important) return { label: "Critical", class: "priority-critical" };
    if (task.important) return { label: "High", class: "priority-high" };
    if (task.urgent) return { label: "Medium", class: "priority-medium" };
    return { label: "Low", class: "priority-low" };
}

function renderMatrix() {
    const filtered = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
    const quadrants = {
        doFirst: { tasks: [], title: "🔥 Do First", filter: t => t.urgent && t.important },
        schedule: { tasks: [], title: "📅 Schedule", filter: t => !t.urgent && t.important },
        delegate: { tasks: [], title: "🤝 Delegate", filter: t => t.urgent && !t.important },
        eliminate: { tasks: [], title: "🗑️ Eliminate", filter: t => !t.urgent && !t.important }
    };
    filtered.forEach(t => {
        if (t.urgent && t.important) quadrants.doFirst.tasks.push(t);
        else if (!t.urgent && t.important) quadrants.schedule.tasks.push(t);
        else if (t.urgent && !t.important) quadrants.delegate.tasks.push(t);
        else quadrants.eliminate.tasks.push(t);
    });
    dynamicContainer.innerHTML = `<div class="matrix-grid">
        ${['doFirst', 'schedule', 'delegate', 'eliminate'].map(key => {
        const q = quadrants[key];
        return `<div class="quadrant"><div class="quadrant-header"><h3>${q.title}</h3><span class="priority-badge priority-critical" style="background:#eef2ff;">${q.tasks.length}</span></div>
            <div class="quadrant-tasks">${q.tasks.map(t => renderMatrixTaskCard(t)).join('')}</div></div>`;
    }).join('')}
    </div>`;
    attachMatrixActions();
}

function renderMatrixTaskCard(t) {
    const isDone = t.status === 'DONE';
    return `<div class="task-mini-card ${isDone ? 'done-task' : ''}" data-task-id="${t.id}">
        <div class="task-title-row"><h4 style="font-size:0.9rem;">${escapeHtml(t.title)}</h4><div class="task-actions">
            <button class="edit-task" data-id="${t.id}">✏️</button>
            <button class="delete-task" data-id="${t.id}">🗑️</button>
            <button class="toggle-done" data-id="${t.id}">${isDone ? '↩️' : '✓'}</button>
        </div></div>
        <div class="deadline-badge">📅 ${t.deadline || 'no deadline'}</div>
        <div class="status-chip">${t.status}</div>
    </div>`;
}

function attachMatrixActions() {
    document.querySelectorAll('.edit-task').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); openEditTask(parseInt(btn.dataset.id)); }));
    document.querySelectorAll('.delete-task').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); if (confirm('Delete task?')) deleteTaskApi(parseInt(btn.dataset.id)); }));
    document.querySelectorAll('.toggle-done').forEach(btn => btn.addEventListener('click', (e) => { e.stopPropagation(); toggleTaskStatus(parseInt(btn.dataset.id)); }));
}

function renderManager() {
    let filtered = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
    filtered.sort((a, b) => { let va = a[sortKey] || '', vb = b[sortKey] || ''; if (sortDir === 'asc') return va > vb ? 1 : -1; return va < vb ? 1 : -1; });
    const totalPages = Math.ceil(filtered.length / rowsPerPage);
    const start = (currentPage - 1) * rowsPerPage;
    const paginated = filtered.slice(start, start + rowsPerPage);
    dynamicContainer.innerHTML = `<div class="table-wrapper"><div style="padding:1rem 1.5rem; display:flex; justify-content:space-between;"><h3>All Tasks</h3><button id="bulkDeleteBtn" class="btn-icon" style="color:#ef4444;">🗑️ Delete All</button></div>
    <table><thead><tr>${['title', 'status', 'deadline', 'priority'].map(col => `<th data-sort="${col}">${col.toUpperCase()} ${sortKey === col ? (sortDir === 'asc' ? '↑' : '↓') : ''}</th>`).join('')}<th>Actions</th></tr></thead>
    <tbody>${paginated.map(t => {
        const priority = getPriorityLabel(t);
        return `<tr><td>${escapeHtml(t.title)}</td><td>${t.status}</td><td>${t.deadline || '-'}</td><td><span class="priority-badge ${priority.class}">${priority.label}</span></td>
        <td><button class="edit-task-table" data-id="${t.id}">✏️</button> <button class="delete-task-table" data-id="${t.id}">🗑️</button></td></tr>`;
    }).join('')}</tbody></table>
    <div class="pagination"><span>Page ${currentPage} of ${totalPages || 1}</span><div><button id="prevPageBtn" ${currentPage === 1 ? 'disabled' : ''}>Prev</button><button id="nextPageBtn" ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}>Next</button></div></div></div>`;
    document.querySelectorAll('[data-sort]').forEach(th => th.addEventListener('click', () => { sortKey = th.dataset.sort; sortDir = sortDir === 'asc' ? 'desc' : 'asc'; currentPage = 1; renderManager(); }));
    document.getElementById('prevPageBtn')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderManager(); } });
    document.getElementById('nextPageBtn')?.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderManager(); } });
    document.querySelectorAll('.edit-task-table').forEach(btn => btn.addEventListener('click', (e) => openEditTask(parseInt(btn.dataset.id))));
    document.querySelectorAll('.delete-task-table').forEach(btn => btn.addEventListener('click', (e) => { if (confirm('Delete task?')) deleteTaskApi(parseInt(btn.dataset.id)); }));
    document.getElementById('bulkDeleteBtn')?.addEventListener('click', () => { if (confirm('⚠️ Delete ALL tasks permanently?')) { deleteAllTasksApi(); } });
}

async function toggleTaskStatus(id) {
    let task = tasks.find(t => t.id === id);
    if (task) {
        const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
        await saveTaskApi({ ...task, status: newStatus });
    }
}

function openEditTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDesc').value = task.description || '';
    document.getElementById('taskDeadline').value = task.deadline || '';
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskUrgent').checked = task.urgent;
    document.getElementById('taskImportant').checked = task.important;
    document.getElementById('modalTitle').innerText = 'Edit Task';
    modalOverlay.classList.add('active');
}

function resetModal() {
    document.getElementById('taskFormModal').reset();
    document.getElementById('editTaskId').value = '';
    document.getElementById('modalTitle').innerText = 'Create Task';
}

function saveTaskFromModal(e) {
    e.preventDefault();
    const id = document.getElementById('editTaskId').value;
    const title = document.getElementById('taskTitle').value.trim();
    if (!title) { showToastMsg('Title required', true); return; }

    const taskData = {
        title: title,
        description: document.getElementById('taskDesc').value,
        deadline: document.getElementById('taskDeadline').value || null,
        status: document.getElementById('taskStatus').value,
        urgent: document.getElementById('taskUrgent').checked,
        important: document.getElementById('taskImportant').checked
    };
    if (id) taskData.id = parseInt(id);

    saveTaskApi(taskData);
}

function switchView(view) {
    currentView = view;
    document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-nav="${view}"]`)?.classList.add('active');
    currentPage = 1;
    renderCurrentView();
}

// ---------- Auth logic ----------
function setupAuth() {
    let isLoginMode = true;
    const form = document.getElementById('authForm');
    const nameGroup = document.getElementById('nameGroup');
    const authBtn = document.getElementById('authBtn');
    const toggleLink = document.getElementById('toggleMode');
    const formTitle = document.getElementById('formTitle');
    const formSub = document.getElementById('formSubtitle');
    const toggleTextSpan = document.getElementById('toggleText');

    toggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        if (isLoginMode) {
            nameGroup.style.display = 'none';
            authBtn.innerText = 'Sign In';
            formTitle.innerText = 'Welcome back';
            formSub.innerText = 'Sign in to continue';
            toggleTextSpan.innerText = "Don't have an account? ";
            toggleLink.innerText = 'Create account';
        } else {
            nameGroup.style.display = 'block';
            authBtn.innerText = 'Sign Up';
            formTitle.innerText = 'Create account';
            formSub.innerText = 'Start your productivity journey';
            toggleTextSpan.innerText = "Already have an account? ";
            toggleLink.innerText = 'Sign In';
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('authEmail').value.trim();
        const pass = document.getElementById('authPassword').value;
        const errorDiv = document.getElementById('authError');

        if (!email || !pass) { errorDiv.innerText = 'All fields required'; return; }

        const endpoint = isLoginMode ? '/auth/login' : '/auth/register';
        const payload = { email, password: pass };
        if (!isLoginMode) payload.name = document.getElementById('regName').value.trim() || email.split('@')[0];

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const user = await response.json();
                currentUser = user;
                localStorage.setItem('flowmatrix_session', JSON.stringify(user));
                showAppAfterAuth(user.name);
            } else {
                const msg = await response.text();
                errorDiv.innerText = msg || 'Invalid credentials';
            }
        } catch (error) {
            errorDiv.innerText = 'Server connection failed';
        }
    });
}

function showAppAfterAuth(userName) {
    authScreen.style.display = 'none';
    appScreen.style.display = 'block';
    document.getElementById('userNameDisplay').innerText = userName;
    document.getElementById('userAvatar').innerText = userName.slice(0, 2).toUpperCase();
    fetchTasks();
}

function checkSession() {
    const session = localStorage.getItem('flowmatrix_session');
    if (session) {
        currentUser = JSON.parse(session);
        showAppAfterAuth(currentUser.name);
    } else {
        authScreen.style.display = 'flex';
        appScreen.style.display = 'none';
    }
}

function initApp() {
    checkSession();
    setupAuth();
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        localStorage.removeItem('flowmatrix_session');
        location.reload();
    });
    globalSearch?.addEventListener('input', (e) => { searchQuery = e.target.value; renderCurrentView(); });
    fab?.addEventListener('click', () => { resetModal(); modalOverlay.classList.add('active'); });
    document.getElementById('closeModalBtn')?.addEventListener('click', () => modalOverlay.classList.remove('active'));
    document.getElementById('cancelModalBtn')?.addEventListener('click', () => modalOverlay.classList.remove('active'));
    document.getElementById('taskFormModal')?.addEventListener('submit', saveTaskFromModal);
    document.querySelectorAll('.nav-item[data-nav]').forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.nav)));
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, function (m) { if (m === '&') return '&amp;'; if (m === '<') return '&lt;'; if (m === '>') return '&gt;'; return m; }); }

initApp();
