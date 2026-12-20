(() => {
  'use strict';

  const STORAGE_KEY = 'eclipse-control-center-tasks-v1';
  const agents = [
    { id: 'architect', name: 'Arquiteto', role: 'COORDENAÇÃO', icon: '♜', color: '#31294f', accent: '#c1b3ff', description: 'Analisa o projeto, organiza as prioridades e divide pedidos em tarefas menores.' },
    { id: 'programmer', name: 'Programador', role: 'CÓDIGO E SISTEMAS', icon: '⌘', color: '#20324c', accent: '#8dbbff', description: 'Trabalha em movimentação, combate, inventário, equipamentos e sistemas do RPG.' },
    { id: 'designer', name: 'Designer de mundo', role: 'MAPAS E EXPLORAÇÃO', icon: '⌖', color: '#243c36', accent: '#8bd2b1', description: 'Planeja regiões, caminhos, vilas, cavernas, masmorras, missões e exploração.' },
    { id: 'artist', name: 'Artista', role: 'ARTE E ANIMAÇÃO', icon: '✧', color: '#403020', accent: '#e4c17c', description: 'Cuida de sprites, personagens, inimigos, cenários, efeitos e animações em pixel art.' },
    { id: 'tester', name: 'Testador', role: 'QUALIDADE E DESEMPENHO', icon: '✓', color: '#3a2733', accent: '#e69aa5', description: 'Verifica bugs, colisões, desempenho e se as alterações funcionam no jogo.' }
  ];

  let tasks = loadTasks();
  let currentFilter = 'all';
  let toastTimer;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function loadTasks() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn('Não foi possível carregar as tarefas salvas.', error);
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      showToast('Não foi possível salvar. Verifique o espaço do navegador.');
      console.error(error);
    }
    renderAll();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function navigate(page) {
    const target = $(`#page-${page}`);
    if (!target) return;
    $$('.page').forEach(el => el.classList.toggle('active', el === target));
    $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
    const activeNav = $(`.nav-item[data-page="${page}"]`);
    $('#breadcrumb-current').textContent = activeNav ? activeNav.querySelector('span:nth-child(2)').textContent : 'Visão geral';
    $('#sidebar').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (page === 'tasks') renderTasks();
  }

  function renderMiniTeam() {
    $('#mini-team').innerHTML = agents.map(agent => `
      <div class="mini-agent" title="${escapeHtml(agent.name)}">
        <div class="mini-agent-icon" style="background:${agent.color};color:${agent.accent}">${agent.icon}</div>
        <strong>${escapeHtml(agent.name)}</strong>
        <small>Planejado</small>
      </div>`).join('');
  }

  function renderAgents() {
    $('#agent-grid').innerHTML = agents.map(agent => `
      <article class="agent-card">
        <div class="agent-avatar" style="background:${agent.color};color:${agent.accent}">${agent.icon}</div>
        <div class="agent-body">
          <div class="agent-head"><div><div class="agent-role">${escapeHtml(agent.role)}</div><h3>${escapeHtml(agent.name)}</h3></div></div>
          <p>${escapeHtml(agent.description)}</p>
          <span class="agent-state"><i></i> Aguardando conexão</span>
        </div>
      </article>`).join('');
  }

  function renderStats() {
    const completed = tasks.filter(task => task.done).length;
    $('#stat-tasks').textContent = String(tasks.length);
    $('#stat-done').textContent = String(completed);
    $('#nav-task-count').textContent = String(tasks.length);
  }

  function formatDate(timestamp) {
    try {
      return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(timestamp));
    } catch (_) {
      return 'Data não disponível';
    }
  }

  function renderTasks() {
    const list = $('#tasks-list');
    const filtered = tasks.filter(task => currentFilter === 'all' || (currentFilter === 'done' ? task.done : !task.done));
    if (!filtered.length) {
      const message = currentFilter === 'done' ? 'Nenhuma tarefa concluída ainda.' : currentFilter === 'open' ? 'Não há tarefas em aberto.' : 'Nenhuma tarefa registrada ainda.';
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">☷</div><h3>${message}</h3><p>Registre uma tarefa na visão geral para ela aparecer aqui.</p></div>`;
      return;
    }
    list.innerHTML = filtered.slice().reverse().map(task => `
      <article class="task-card" data-task-id="${escapeHtml(task.id)}">
        <button class="task-check ${task.done ? 'done' : ''}" data-action="toggle" aria-label="${task.done ? 'Marcar como em aberto' : 'Marcar como concluída'}">${task.done ? '✓' : ''}</button>
        <div class="task-main"><h3>${escapeHtml(task.title)}</h3><p>${escapeHtml(task.description || 'Sem detalhes adicionais.')}</p><div class="task-meta"><span class="status-chip ${task.done ? 'active-chip' : 'pending'}">${task.done ? 'CONCLUÍDA MANUALMENTE' : 'PLANEJADA · AGUARDANDO AGENTES'}</span><span class="task-date">Registrada em ${formatDate(task.createdAt)}</span></div></div>
        <div class="task-actions"><button class="icon-button" data-action="delete" aria-label="Excluir tarefa" title="Excluir tarefa">×</button></div>
      </article>`).join('');
  }

  function renderAll() {
    renderStats();
    renderTasks();
  }

  function addTask(rawText) {
    const cleaned = rawText.trim();
    if (!cleaned) {
      showToast('Escreva uma tarefa antes de registrar.');
      return false;
    }
    const title = cleaned.length > 92 ? `${cleaned.slice(0, 89).trim()}…` : cleaned;
    tasks.push({ id: `task-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`, title, description: cleaned === title ? '' : cleaned, createdAt: new Date().toISOString(), done: false });
    saveTasks();
    showToast('Tarefa registrada nesta central. Nenhuma IA foi acionada.');
    return true;
  }

  $('#task-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#task-input');
    if (addTask(input.value)) input.value = '';
  });

  $$('.nav-item').forEach(button => button.addEventListener('click', () => navigate(button.dataset.page)));
  $$('[data-open-page]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.openPage)));
  $('#go-project').addEventListener('click', () => navigate('project'));
  $('#new-task-button').addEventListener('click', () => {
    navigate('overview');
    $('#task-input').focus();
    $('#task-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#mobile-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  $$('.filter-tab').forEach(button => button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    $$('.filter-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    renderTasks();
  }));

  $('#tasks-list').addEventListener('click', event => {
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const card = actionButton.closest('[data-task-id]');
    const task = tasks.find(item => item.id === card?.dataset.taskId);
    if (!task) return;
    if (actionButton.dataset.action === 'toggle') {
      task.done = !task.done;
      saveTasks();
      showToast(task.done ? 'Tarefa marcada como concluída.' : 'Tarefa voltou para em aberto.');
    } else if (actionButton.dataset.action === 'delete') {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      showToast('Tarefa removida.');
    }
  });

  $('#export-tasks').addEventListener('click', () => {
    const payload = JSON.stringify({ project: 'ECLIPSE', exportedAt: new Date().toISOString(), tasks }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'eclipse-tarefas.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Arquivo de tarefas exportado.');
  });

  $('#clear-tasks').addEventListener('click', () => {
    if (!tasks.length) {
      showToast('Não há tarefas para limpar.');
      return;
    }
    if (!window.confirm('Tem certeza de que deseja apagar todas as tarefas salvas neste navegador?')) return;
    tasks = [];
    saveTasks();
    showToast('Tarefas apagadas deste navegador.');
  });

  const modal = $('#modal-backdrop');
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); }
  $('#help-button').addEventListener('click', () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); });
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal-ok').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

  renderMiniTeam();
  renderAgents();
  renderAll();
})();
