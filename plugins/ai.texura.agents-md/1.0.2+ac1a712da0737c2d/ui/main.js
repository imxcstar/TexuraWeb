const ID = 'ai.texura.agents-md';

export function activate(ctx) {
  const report = (level, message, details) => {
    try { void ctx.logger?.write(level, message, details).catch(() => {}); }
    catch { /* Diagnostics must not interrupt plugin UI actions. */ }
  };
  const invoke = async (commandId, args = {}) => {
    const commandId_ = commandId;
    const started = performance.now();
    try {
      const result = await ctx.core.invoke(commandId_, args);
      report('debug', `${commandId_} 完成（${Math.round(performance.now() - started)} ms）`);
      return result;
    } catch (error) {
      report('error', `${commandId_} 失败：${error?.message ?? String(error)}`, error?.stack);
      throw error;
    }
  };
  report('info', 'AGENTS.md UI 已启用');
  const React = ctx.react;
  const h = React.createElement;
  const mobile = ctx.client?.platform === 'mobile';
  const releaseStyles = ctx.ui?.styles.register({ path: 'ui/style.css' });

  function usePaneScroll(pane) {
    const root = React.useRef(null), positions = React.useRef(new Map());
    React.useLayoutEffect(() => {
      if (!mobile) return;
      const scroller = root.current?.closest('.mobile-page-content, .mobile-server-settings-content');
      if (!scroller) return;
      scroller.scrollTop = positions.current.get(pane) ?? 0;
      const remember = () => positions.current.set(pane, scroller.scrollTop);
      scroller.addEventListener('scroll', remember, { passive: true });
      return () => scroller.removeEventListener('scroll', remember);
    }, [pane]);
    return root;
  }


  function Markdown({ content }) {
    const lines = (content ?? '').split(/\r?\n/);
    const children = [];
    let code = null;
    let list = [];
    const flush = () => {
      if (!list.length) return;
      children.push(h('ul', { key: children.length }, list.map((item, index) =>
        h('li', { key: index }, item))));
      list = [];
    };
    for (const line of lines) {
      if (line.startsWith('```')) {
        flush();
        if (code) { children.push(h('pre', { key: children.length }, code.join('\n'))); code = null; }
        else code = [];
        continue;
      }
      if (code) { code.push(line); continue; }
      if (/^\s*[-*] /.test(line)) { list.push(line.replace(/^\s*[-*] /, '')); continue; }
      flush();
      if (!line.trim()) continue;
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) children.push(h(`h${Math.min(heading[1].length + 2, 6)}`,
        { key: children.length }, heading[2]));
      else children.push(h('p', { key: children.length }, line));
    }
    flush();
    if (code) children.push(h('pre', { key: children.length }, code.join('\n')));
    return h('div', { className: 'agents-markdown' }, children);
  }

  function AgentsView({ activeSessionId, workspacePath }) {
    const [workspace, setWorkspace] = React.useState(workspacePath ?? null);
    const [detailOpen, setDetailOpen] = React.useState(false);
    const [catalog, setCatalog] = React.useState(null);
    const [selectedPath, setSelectedPath] = React.useState(null);
    const [detail, setDetail] = React.useState(null);
    const [query, setQuery] = React.useState('');
    const [source, setSource] = React.useState(false);
    const [editor, setEditor] = React.useState(null);
    const [manualDirectory, setManualDirectory] = React.useState(false);
    const [manualMode, setManualMode] = React.useState('workspace');
    const [directoryDraft, setDirectoryDraft] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [notice, setNotice] = React.useState('');

    React.useEffect(() => {
      let live = true;
      if (workspacePath !== undefined) { setWorkspace(workspacePath); return () => { live = false; }; }
      if (!activeSessionId) { setWorkspace(null); return () => { live = false; }; }
      ctx.core.getSession(activeSessionId).then((session) => {
        if (live) setWorkspace(session?.workspacePath ?? null);
      }).catch((failure) => { if (live) setError(message(failure)); });
      return () => { live = false; };
    }, [activeSessionId, workspacePath]);

    const refresh = async () => {
      if (!workspace) { setCatalog(null); setSelectedPath(null); return; }
      const result = await invoke(`${ID}.catalog`, { workspace });
      setCatalog(result);
      setSelectedPath((current) => result.documents.some((item) => item.relativePath === current)
        ? current : result.documents[0]?.relativePath ?? null);
      return result;
    };
    React.useEffect(() => {
      let live = true;
      if (!workspace) { setCatalog(null); setSelectedPath(null); return () => { live = false; }; }
      invoke(`${ID}.catalog`, { workspace }).then((result) => {
        if (!live) return;
        setCatalog(result);
        setSelectedPath((current) => result.documents.some((item) => item.relativePath === current)
          ? current : result.documents[0]?.relativePath ?? null);
      }).catch((failure) => { if (live) setError(message(failure)); });
      return () => { live = false; };
    }, [workspace]);
    const selected = catalog?.documents?.find((item) => item.relativePath === selectedPath);
    React.useEffect(() => {
      if (!workspace || !selectedPath || selected?.error) { setDetail(null); return; }
      let live = true;
      setDetail(null);
      invoke(`${ID}.read`, { workspace, path: selectedPath }).then((value) => {
        if (live) setDetail(value);
      }).catch((failure) => { if (live) setError(message(failure)); });
      return () => { live = false; };
    }, [workspace, selectedPath, catalog]);

    const run = async (action, success) => {
      if (busy) return;
      setBusy(true); setError(''); setNotice('');
      try { await action(); await refresh(); setNotice(success); }
      catch (failure) { setError(message(failure)); }
      finally { setBusy(false); }
    };
    const chooseWorkspace = async () => {
      try {
        const picked = await ctx.dialogs.pickDirectory({ title: '选择含 AGENTS.md 的工作区' });
        if (picked.cancelled) return;
        if (!picked.path || picked.fallback) {
          setManualMode('workspace'); setDirectoryDraft(workspace ?? '');
          setManualDirectory(true); return;
        }
        setWorkspace(picked.path);
        setNotice('已切换查看的工作区。');
      } catch (failure) { setError(message(failure)); }
    };
    const createNested = async () => {
      if (!workspace) return;
      try {
        const picked = await ctx.dialogs.pickDirectory({ title: '选择工作区内的子目录' });
        if (picked.cancelled) return;
        if (!picked.path || picked.fallback) {
          setManualMode('nested'); setDirectoryDraft(workspace);
          setManualDirectory(true); return;
        }
        setEditor({ directory: picked.path, content: '', isNew: true });
      } catch (failure) { setError(message(failure)); }
    };
    const save = async () => {
      if (!workspace || !editor) return;
      await run(async () => {
        const result = await invoke(`${ID}.save`, {
          workspace, directory: editor.directory, content: editor.content,
          createOnly: editor.isNew,
        });
        setSelectedPath(result.path); setDetailOpen(true);
        setEditor(null);
      }, 'AGENTS.md 已保存。');
    };
    const visible = (catalog?.documents ?? []).filter((item) => !query.trim() ||
      item.relativePath.toLowerCase().includes(query.trim().toLowerCase()));
    const activeCount = (catalog?.documents ?? []).filter((item) => item.enabled).length;

    const pane = detailOpen ? 'detail' : 'list';
    const rootRef = usePaneScroll(pane);
    return h('div', { className: `agents-root ${mobile ? 'agents-mobile' : ''}`, ref: rootRef, 'data-pane': pane },
      error ? h('div', { className: 'agents-alert agents-alert-error', role: 'alert' },
        error, h('button', { type: 'button', 'aria-label': '关闭错误提示', onClick: () => setError('') }, '×')) : null,
      notice ? h('div', { className: 'agents-alert agents-alert-success' },
        notice, h('button', { type: 'button', 'aria-label': '关闭提示', onClick: () => setNotice('') }, '×')) : null,
      h('div', { className: 'agents-layout' },
        h('aside', { className: 'agents-sidebar' },
          h('div', { className: 'agents-sidebar-heading' },
            h('strong', null, 'AGENTS.md'),
            h('small', null, `${activeCount} 启用 / ${catalog?.documents?.length ?? 0} 文件`)),
          h('div', { className: 'agents-sidebar-actions' },
            h('button', { type: 'button', onClick: () => void run(async () => {}, '已刷新。'),
              disabled: busy || !workspace }, '刷新'),
            h('button', { type: 'button', onClick: () => void chooseWorkspace() }, '选择工作区'),
            h('button', { type: 'button', onClick: () => void createNested(),
              disabled: !workspace }, '新建')),
          h('div', { className: 'agents-workspace-path', title: workspace ?? '' },
            workspace ?? '未选择工作区或会话'),
          h('div', { className: 'agents-trust' },
            h('div', null, h('strong', null, catalog?.trusted ? '工作区已信任' : '工作区待信任'),
              h('small', null, catalog?.trusted
                ? '启用的指令将参与每轮 AI 提示词。'
                : '确认后才向 AI 提供 AGENTS.md 内容。')),
            h('button', { type: 'button', disabled: busy || !workspace,
              className: catalog?.trusted ? '' : 'agents-primary',
              onClick: () => void run(() => invoke(`${ID}.setTrusted`, {
                workspace, trusted: !catalog?.trusted,
              }), catalog?.trusted ? '工作区指令已停用。' : '工作区指令已启用。') },
            catalog?.trusted ? '取消信任' : '信任并启用')),
          h('div', { className: 'agents-filter' },
            h('input', { type: 'search', value: query, placeholder: '筛选文件路径',
              'aria-label': '筛选 AGENTS.md 文件', onChange: (event) => setQuery(event.target.value) })),
          h('div', { className: 'agents-file-list' },
            visible.length ? visible.map((item) =>
              h('button', { key: item.relativePath, type: 'button',
                className: `agents-file ${selectedPath === item.relativePath ? 'agents-file-selected' : ''}`,
                onClick: () => { setSelectedPath(item.relativePath); setDetailOpen(true); } },
                h('span', { className: 'agents-file-name' }, item.relativePath),
                h('span', { className: 'agents-file-meta' },
                  item.depth === 0 ? '根指令' : `${item.depth} 级目录`, ' · ',
                  item.error ? '格式错误' : item.enabled ? '已启用' : '已停用'))) :
              h('div', { className: 'agents-empty' }, workspace
                ? '尚未找到 AGENTS.md。可在工作区根目录或子目录新建。'
                : '先打开会话或选择工作区。'))),
        h('main', { className: 'agents-main' },
          mobile ? h('button', { type: 'button', className: 'agents-back', onClick: () => setDetailOpen(false) }, '‹ 返回文件列表') : null,
          selected ? h(React.Fragment, null,
            h('div', { className: 'agents-document-header' },
              h('div', null,
                h('span', { className: 'agents-eyebrow' }, selected.depth === 0 ? 'ROOT' : 'NESTED'),
                h('h3', null, selected.relativePath),
                h('p', null, selected.depth === 0
                  ? '对当前工作区通用；子目录文件仅在目标路径内生效。'
                  : '该文件对所在目录及其子目录生效；与上层冲突时按最近目录优先。')),
              h('div', { className: 'agents-document-actions' },
                h('button', { type: 'button', disabled: busy || Boolean(selected.error),
                  onClick: () => void run(() => invoke(`${ID}.setEnabled`, {
                    workspace, path: selected.relativePath, enabled: !selected.enabled,
                  }), selected.enabled ? '该文件已停用。' : '该文件已启用。') },
                selected.enabled ? '停用' : '启用'),
                h('button', { type: 'button', disabled: busy || detail?.relativePath !== selected.relativePath,
                  onClick: () => setEditor({ directory: selected.path.slice(0,
                    selected.path.length - 'AGENTS.md'.length).replace(/[\\/]$/, ''),
                    content: detail?.content ?? '', isNew: false }) }, '编辑'))),
            selected.error ? h('div', { className: 'agents-file-error' }, selected.error) :
              h(React.Fragment, null,
                h('div', { className: 'agents-content-toolbar' },
                  h('span', null, `${formatBytes(selected.bytes)} · ${formatTime(selected.modifiedAt)}`),
                  h('button', { type: 'button', onClick: () => setSource((value) => !value) },
                    source ? '阅读视图' : '查看源码')),
                h('div', { className: 'agents-content' },
                  detail ? source ? h('pre', { className: 'agents-source' }, detail.content || '(空文件)') :
                    h(Markdown, { content: detail.content }) :
                    h('div', { className: 'agents-empty' }, '正在读取…')))) :
            h('div', { className: 'agents-welcome' },
              h('h3', null, workspace ? '选择一个 AGENTS.md' : '选择工作区'),
              h('p', null, workspace
                ? '根文件会进入提示词；处理子目录文件前，AI 会按需读取最近的指令链。'
                : '工作区指令按目录层级扩展 AI 的项目提示词。'),
              workspace && !catalog?.rootExists ? h('button', { type: 'button',
                onClick: () => setEditor({ directory: workspace, content: '', isNew: true }) },
                '创建根 AGENTS.md') : null))),
      editor ? h(ctx.dialogs.Modal, { open: true, title: editor.isNew ? '新建 AGENTS.md' : '编辑 AGENTS.md',
        onClose: () => setEditor(null), width: 760, showHeader: false,
        className: 'agents-editor-modal', bodyClassName: 'agents-editor-body' },
        h('form', { className: 'agents-editor', onSubmit: (event) => {
          event.preventDefault(); void save(); } },
          h('h3', null, editor.isNew ? '新建 AGENTS.md' : '编辑 AGENTS.md'),
          h('small', null, editor.directory),
          h('textarea', { value: editor.content, rows: 20,
            'aria-label': 'AGENTS.md Markdown 内容',
            placeholder: '# 项目说明\n\n## 开发约定\n- ...',
            onChange: (event) => setEditor({ ...editor, content: event.target.value }) }),
          error ? h('div', { className: 'agents-editor-error', role: 'alert' }, error) : null,
          h('div', { className: 'agents-editor-actions' },
            h('button', { type: 'button', onClick: () => setEditor(null) }, '取消'),
            h('button', { type: 'submit', className: 'agents-primary', disabled: busy },
              busy ? '保存中…' : '保存')))) : null,
      manualDirectory ? h(ctx.dialogs.Modal, { open: true,
        title: manualMode === 'nested' ? '选择嵌套目录' : '选择工作区',
        onClose: () => setManualDirectory(false), width: 520, showHeader: false,
        className: 'agents-editor-modal', bodyClassName: 'agents-editor-body' },
        h('form', { className: 'agents-editor', onSubmit: (event) => {
          event.preventDefault();
          if (manualMode === 'nested')
            setEditor({ directory: directoryDraft.trim(), content: '', isNew: true });
          else setWorkspace(directoryDraft.trim());
          setManualDirectory(false);
        } },
          h('h3', null, manualMode === 'nested' ? '输入工作区内的子目录' : '输入工作区目录'),
          h('input', { required: true, value: directoryDraft, placeholder: '目录绝对路径',
            onChange: (event) => setDirectoryDraft(event.target.value) }),
          h('div', { className: 'agents-editor-actions' },
            h('button', { type: 'button', onClick: () => setManualDirectory(false) }, '取消'),
            h('button', { type: 'submit', className: 'agents-primary' }, '打开')))) : null);
  }

  ctx.views.register({ scopes: ["workspace", "session"], id: `${ID}.view`, title: 'AGENTS.md', container: 'settings-nav', component: AgentsView });
  ctx.commands.register({ id: `${ID}.open`, title: 'Agent：打开 AGENTS.md 指令',
    run: () => ctx.workbench.openView(`${ID}.view`) });
  return () => { report('info', 'AGENTS.md UI 已停用'); releaseStyles?.(); };
}

function message(error) { return error instanceof Error ? error.message : String(error); }
function formatBytes(value) {
  return Number.isFinite(value) ? value < 1024 ? `${value} B` : `${(value / 1024).toFixed(1)} KiB` : '—';
}
function formatTime(value) {
  const time = new Date(value);
  return Number.isNaN(time.getTime()) ? '—' : time.toLocaleString();
}
