import { createSourcesView } from './sources.js';
import { createPackagePreview } from './package-preview.js';
import { formatBytes } from './format.js';

const ID = 'ai.texura.skills';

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
  report('info', 'Skills UI 已启用');
  const React = ctx.react;
  const h = React.createElement;
  const mobile = ctx.client?.platform === 'mobile';
  function Icon({ name, size = 16 }) {
    const paths = {
      refresh: ['M20 7v5h-5', 'M4 17v-5h5', 'M6.1 7a7 7 0 0 1 11.6-1L20 9', 'M4 15l2.3 3A7 7 0 0 0 18 17'],
      plus: ['M12 5v14', 'M5 12h14'],
      folder: ['M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z'],
      import: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3'],
      file: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z', 'M14 2v6h6', 'M8 13h8', 'M8 17h5'],
      globe: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M3 12h18', 'M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18'],
      check: ['m5 12 4 4L19 6'],
      shield: ['M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z', 'm8 12 3 3 5-6'],
    };
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': true, focusable: false }, (paths[name] ?? []).map((d, key) => h('path', { d, key })));
  }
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


  function Markdown({ text }) {
    const lines = (text ?? '').split(/\r?\n/);
    const parts = [];
    let code = null;
    let list = [];
    const flushList = () => {
      if (list.length) { parts.push(h('ul', { key: parts.length },
        list.map((line, index) => h('li', { key: index }, line)))); list = []; }
    };
    for (const line of lines) {
      if (line.startsWith('```')) {
        flushList();
        if (code) { parts.push(h('pre', { className: 'skills-code', key: parts.length },
          code.lines.join('\n'))); code = null; }
        else code = { lines: [] };
        continue;
      }
      if (code) { code.lines.push(line); continue; }
      if (/^\s*[-*] /.test(line)) { list.push(line.replace(/^\s*[-*] /, '')); continue; }
      flushList();
      if (!line.trim()) continue;
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      if (heading) parts.push(h(`h${Math.min(heading[1].length + 2, 6)}`,
        { key: parts.length }, heading[2]));
      else parts.push(h('p', { key: parts.length }, line));
    }
    flushList();
    if (code) parts.push(h('pre', { className: 'skills-code', key: parts.length },
      code.lines.join('\n')));
    return h('div', { className: 'skills-markdown' }, parts);
  }

  const { PackagePreview, ScopeSelector } = createPackagePreview(ctx, { React, h, Markdown, Icon });

  function SkillsView({ activeSessionId, workspacePath, onBrowse, onUpgrade }) {
    const [workspace, setWorkspace] = React.useState(workspacePath ?? null);
    const [detailOpen, setDetailOpen] = React.useState(false);
    const [catalog, setCatalog] = React.useState(null);
    const [origins, setOrigins] = React.useState([]);
    const [updateJob, setUpdateJob] = React.useState(null);
    const [checkingPath, setCheckingPath] = React.useState(null);
    const handledUpdates = React.useRef(new Set());
    const [selectedPath, setSelectedPath] = React.useState(null);
    const [sourceRevision, refreshSources] = React.useState(0);
    const [copy, setCopy] = React.useState(null);
    const [detail, setDetail] = React.useState(null);
    const [query, setQuery] = React.useState('');
    const [scope, setScope] = React.useState('all');
    const [tab, setTab] = React.useState('instructions');
    const [sourceView, setSourceView] = React.useState(false);
    const [resource, setResource] = React.useState(null);
    const [editor, setEditor] = React.useState(null);
    const [deleting, setDeleting] = React.useState(null);
    const [pathEditor, setPathEditor] = React.useState(false);
    const [pathDraft, setPathDraft] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [notice, setNotice] = React.useState('');
    const [importer, setImporter] = React.useState(null);
    const [importPreview, setImportPreview] = React.useState(null);
    const [importLoading, setImportLoading] = React.useState(false);
    const [importReading, setImportReading] = React.useState(false);
    const importFileInput = React.useRef(null);

    React.useEffect(() => {
      let alive = true;
      if (!importer?.content) { setImportPreview(null); setImportLoading(false); return () => { alive = false; }; }
      setImportLoading(true); setError('');
      invoke(`${ID}.previewImport`, { fileName: importer.fileName, content: importer.content,
        scope: importer.scope, workspace }).then((result) => {
        if (alive) setImportPreview(result);
      }).catch((failure) => { if (alive) setError(message(failure)); })
        .finally(() => { if (alive) setImportLoading(false); });
      return () => { alive = false; };
    }, [importer?.content, importer?.scope, workspace]);

    React.useEffect(() => {
      let alive = true;
      if (workspacePath !== undefined) { setWorkspace(workspacePath); return () => { alive = false; }; }
      if (!activeSessionId) { setWorkspace(null); return () => { alive = false; }; }
      ctx.core.getSession(activeSessionId).then((session) => {
        if (alive) setWorkspace(session?.workspacePath ?? null);
      }).catch(() => { if (alive) setWorkspace(null); });
      return () => { alive = false; };
    }, [activeSessionId, workspacePath]);

    React.useEffect(() => ctx.core.onEvent?.(({event}) => {
      if (event === 'skills.changed') refreshSources(value => value + 1);
    }), []);
    const refresh = async () => {
      const result = await invoke(`${ID}.catalog`, { workspace });
      setCatalog(result);
      setSelectedPath((current) => result.skills.some((item) => item.path === current)
        ? current : result.skills.find((item) => item.active)?.path ??
          result.skills[0]?.path ?? null);
      return result;
    };
    React.useEffect(() => {
      let alive = true;
      invoke(`${ID}.catalog`, { workspace }).then((result) => {
        if (!alive) return;
        setCatalog(result);
        setSelectedPath((current) => result.skills.some((item) => item.path === current)
          ? current : result.skills.find((item) => item.active)?.path ??
            result.skills[0]?.path ?? null);
      }).catch((failure) => { if (alive) setError(message(failure)); });
      return () => { alive = false; };
    }, [workspace, sourceRevision]);
    React.useEffect(() => {
      if (!selectedPath) { setDetail(null); return; }
      let alive = true;
      setDetail(null);
      setResource(null);
      invoke(`${ID}.inspect`, { path: selectedPath, workspace }).then((result) => {
        if (alive) setDetail(result);
      }).catch((failure) => { if (alive) setError(message(failure)); });
      return () => { alive = false; };
    }, [selectedPath, workspace, catalog]);
    React.useEffect(() => {
      let alive = true;
      invoke(ID + '.sourceSnapshot', { workspace }).then(result => {
        if (alive) { setOrigins(result.installed ?? []); setUpdateJob(current => current?.status === 'running' ? current : result.job); }
      }).catch(() => {});
      return () => { alive = false; };
    }, [workspace, catalog]);

    const updateRunning = updateJob?.status === 'running';
    React.useEffect(() => {
      if (!updateRunning) return;
      let alive = true, timer;
      const poll = async () => {
        try {
          const result = await invoke(ID + '.sourceJob');
          if (alive) { setUpdateJob(result); if (result?.status === 'running') timer = setTimeout(poll, 600); }
        } catch (failure) {
          if (alive) { setError(message(failure)); timer = setTimeout(poll, 2000); }
        }
      };
      timer = setTimeout(poll, 400);
      return () => { alive = false; clearTimeout(timer); };
    }, [updateJob?.id, updateRunning, workspace]);
    React.useEffect(() => {
      if (!checkingPath || updateRunning || !updateJob || handledUpdates.current.has(updateJob.id)) return;
      handledUpdates.current.add(updateJob.id); setCheckingPath(null);
      if (updateJob.status === 'failed') setError(updateJob.error || '更新检测失败。');
      else if (updateJob.status === 'cancelled') setNotice('更新检测已取消或超时。');
      else if (updateJob.result?.workspace === workspace) setNotice(updateJob.result.message);
      let alive = true;
      invoke(ID + '.sourceSnapshot', { workspace }).then(result => {
        if (alive) setOrigins(result.installed ?? []);
      }).catch(failure => { if (alive) setError(message(failure)); });
      return () => { alive = false; };
    }, [updateJob?.id, updateJob?.status, workspace]);
    React.useEffect(() => { setCheckingPath(null); setUpdateJob(null); setOrigins([]); }, [workspace]);
    const checkUpdate = async item => {
      if (busy || updateRunning || checkingPath) return;
      setError(''); setNotice('');
      if (!origins.find(origin => origin.path === item.path)?.sourceId) {
        setNotice('此技能未关联仓库来源，无法检测更新。'); return;
      }
      setCheckingPath(item.path);
      try { setUpdateJob(await invoke(ID + '.checkSkillUpdate', { path: item.path, workspace })); }
      catch (failure) { setCheckingPath(null); setError(message(failure)); }
    };
    const upgrade = origin => onUpgrade({ entryId: origin.update.entryId, scope: origin.scope, path: origin.path,
      workspace, nonce: Date.now() });
    const updateText = origin => {
      const state = origin?.update;
      if (!state) return origin?.version ? '当前版本 ' + origin.version : '';
      if (state.available) return (state.installedVersion || '当前修订') + ' → ' + (state.latestVersion || '新修订');
      if (!state.checkedAt) return origin.version ? '当前版本 ' + origin.version : '';
      return state.status === 'current' ? '已是最新版本' : state.status === 'newer' ? '已安装版本更高' : '来源版本无法比较';
    };

    const run = async (action, success) => {
      if (busy) return;
      setBusy(true); setError(''); setNotice('');
      try { await action(); await refresh(); setNotice(success); }
      catch (failure) { setError(message(failure)); }
      finally { setBusy(false); }
    };
    const chooseDirectory = async () => {
      try {
        const picked = await ctx.dialogs.pickDirectory({ title: '选择 Agent Skill 目录或技能集合目录' });
        if (picked.cancelled) return;
        if (!picked.path || picked.fallback) { setPathEditor(true); return; }
        await run(() => invoke(`${ID}.addRoot`, { path: picked.path }),
          '目录已关联。原目录中的文件不会被复制或修改。');
      } catch (failure) { setError(message(failure)); }
    };
    const readPackage = async (event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (!file) return;
      setError(''); setImportPreview(null); setImportReading(true);
      setImporter((current) => ({ ...current, fileName: '', content: '', replace: false }));
      try {
        if (!/\.(skill|zip)$/i.test(file.name)) throw new Error('请选择 .skill 或 .zip 技能包。');
        if (file.size < 1 || file.size > 8 * 1024 * 1024) throw new Error('技能包须为 1 字节至 8 MiB。');
        const content = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1]);
          reader.onerror = () => reject(new Error('无法读取技能包，请重新选择。'));
          reader.onabort = () => reject(new Error('技能包读取已取消。'));
          reader.readAsDataURL(file);
        });
        setImporter((current) => ({ ...current, fileName: file.name, fileBytes: file.size, content, replace: false }));
      } catch (failure) { setError(message(failure)); }
      finally { setImportReading(false); }
    };
    const installPackage = async () => {
      if (busy || !importPreview || importLoading || importReading || importPreview.scope !== importer.scope || (importPreview.exists && !importer.replace) ||
        (importer.scope === 'workspace' && !workspace)) return;
      await run(async () => {
        const result = await invoke(`${ID}.import`, { fileName: importer.fileName, content: importer.content,
          scope: importer.scope, workspace, replace: importer.replace,
          path: importPreview.path,
          packageHash: importPreview.packageHash, targetHash: importPreview.targetHash });
        setSelectedPath(result.path); setScope('all'); setQuery('');
        setDetailOpen(true); setTab('instructions'); setImporter(null);
      }, '技能已导入，预览内容后可手动启用。');
    };
    const saveEditor = async () => {
      if (!editor) return;
      const method = editor.mode === 'create' ? 'create' : 'update';
      await run(async () => {
        const result = await invoke(`${ID}.${method}`, {
          name: editor.name, description: editor.description, body: editor.body,
          path: editor.path, workspace,
        });
        setSelectedPath(result.path); setDetailOpen(true);
        setEditor(null);
      }, editor.mode === 'create' ? '技能已创建。' : '技能已保存。');
    };
    const selected = catalog?.skills?.find((item) => item.path === selectedPath);
    const origin = origins.find(item => item.path === selectedPath);
    const visible = (catalog?.skills ?? []).filter((item) => {
      if (scope !== 'all' && (scope === 'project' ? !item.scope.startsWith('项目') :
        scope === 'user' ? !item.scope.startsWith('用户') : scope === 'plugin' ? !item.pluginId : item.scope !== '关联目录')) return false;
      const text = `${item.name} ${item.description} ${item.path} ${item.pluginName ?? ''}`.toLowerCase();
      return !query.trim() || text.includes(query.trim().toLowerCase());
    });
    const activeCount = (catalog?.skills ?? []).filter((item) => item.active).length;
    const status = (item) => item.error ? '格式错误' : item.requiresTrust ? '待信任' :
      !item.enabled ? '已停用' : item.shadowedBy ? '被覆盖' : '已启用';

    const pane = detailOpen ? 'detail' : 'list';
    const rootRef = usePaneScroll(pane);
    const importPath = importPreview?.path ?? (importer?.scope === 'workspace'
      ? skillInstallRoot(workspace) : catalog?.userRoot ?? '~/.agents/skills/');
    return h('div', { className: `skills-root ${mobile ? 'skills-mobile' : ''}`, ref: rootRef, 'data-pane': pane },
      error && !importer ? h('div', { className: 'skills-alert skills-alert-error', role: 'alert' }, error,
        h('button', { type: 'button', 'aria-label': '关闭错误提示', onClick: () => setError('') }, '×')) : null,
      notice ? h('div', { className: 'skills-alert skills-alert-ok' }, notice,
        h('button', { type: 'button', 'aria-label': '关闭提示', onClick: () => setNotice('') }, '×')) : null,
      updateRunning ? h('div', { className: 'skills-market-progress', role: 'status' },
        h('span', null, updateJob.phase || '正在检测更新…'),
        h('button', { type: 'button', onClick: () => void invoke(ID + '.cancelSourceJob')
          .catch(failure => setError(message(failure))) }, '取消')) : null,
      h('div', { className: 'skills-layout' },
        h('aside', { className: 'skills-sidebar' },
          h('div', { className: 'skills-sidebar-head' },
            h('div', null, h('strong', null, '技能目录'),
              h('span', null, `${activeCount} 可用 · ${catalog?.skills?.length ?? 0} 个技能`)),
            h('button', { type: 'button', className: 'skills-icon-button', 'aria-label': '刷新', title: '刷新目录',
              disabled: busy, onClick: () => void run(async () => {}, '目录已刷新。') }, h(Icon, { name: 'refresh' }))),
          h('div', { className: 'skills-sidebar-actions', role: 'group', 'aria-label': '管理技能' },
            h('button', { type: 'button', className: 'skills-primary', disabled: busy, onClick: () => {
              setError(''); setImportPreview(null);
              setImporter({ scope: workspace ? 'workspace' : 'global', fileName: '', content: '', replace: false });
            } }, h(Icon, { name: 'import' }), '导入'),
            h('button', { type: 'button', disabled: busy,
              onClick: () => setEditor({ mode: 'create', name: '', description: '', body: '' }) },
              h(Icon, { name: 'plus' }), '新建'),
            h('button', { type: 'button', onClick: () => void chooseDirectory(), disabled: busy },
              h(Icon, { name: 'folder' }), '关联目录')),
          h('div', { className: 'skills-filters' },
            h('input', { type: 'search', placeholder: '搜索名称、描述或路径',
              value: query, onChange: (event) => setQuery(event.target.value), 'aria-label': '搜索技能' }),
            h('select', { value: scope, onChange: (event) => setScope(event.target.value),
              'aria-label': '筛选技能来源' },
              h('option', { value: 'all' }, '所有来源'),
              h('option', { value: 'project' }, '项目'),
              h('option', { value: 'user' }, '用户'),
              h('option', { value: 'plugin' }, '插件技能'),
              h('option', { value: 'linked' }, '关联目录'))),
          h('div', { className: 'skills-list' },
            visible.length ? visible.map((item) => {
              const itemOrigin = origins.find(origin => origin.path === item.path);
              return h('article', { key: item.path,
                className: `skills-item ${selectedPath === item.path ? 'skills-item-active' : ''}` },
              h('button', { type: 'button', className: 'skills-item-select',
              onClick: () => { setSelectedPath(item.path); setTab('instructions'); setDetailOpen(true); } },
              h('span', { className: 'skills-item-line' },
                h('strong', null, item.name),
                h('span', { className: `skills-badge ${item.active ? 'skills-badge-on' :
                  item.error ? 'skills-badge-error' : ''}` }, status(item))),
              h('span', { className: 'skills-item-desc' }, item.description || item.error),
              h('span', { className: 'skills-item-scope' }, item.pluginId ? '插件 · ' + item.pluginName : item.scope)),
              !item.pluginId && h('div', { className: 'skills-item-update' },
                h('small', { className: itemOrigin?.update?.available ? 'skills-update-available' : 'skills-muted',
                  role: 'status' }, checkingPath === item.path ? '正在检测…' : updateText(itemOrigin)),
                h('div', { className: 'skills-market-actions' },
                  h('button', { type: 'button', disabled: busy || updateRunning || Boolean(checkingPath),
                    'aria-label': '检测 ' + item.name + ' 的更新', onClick: () => void checkUpdate(item) }, '检测更新'),
                  itemOrigin?.update?.available ? h('button', { type: 'button', className: 'skills-primary',
                    disabled: busy || updateRunning || Boolean(checkingPath),
                    onClick: () => upgrade(itemOrigin) }, '升级') : null)));
            }) :
              h('div', { className: 'skills-empty' }, '没有找到技能。可导入技能包、新建，或关联含 SKILL.md 的目录。')),
          h('div', { className: 'skills-sources' },
            h('strong', null, '已关联目录'),
            (catalog?.roots ?? []).length ? catalog.roots.map((root) =>
              h('div', { className: 'skills-source', key: root },
                h('span', { title: root }, root),
                h('button', { type: 'button', title: '取消关联，不删除目录文件', 'aria-label': `取消关联 ${root}`,
                  disabled: busy, onClick: () => void run(() => invoke(`${ID}.removeRoot`,
                    { path: root }), '已取消关联，原文件仍保留。') }, '×'))) :
              h('span', { className: 'skills-muted' }, '暂无关联目录'))),
        h('main', { className: 'skills-detail' },
          mobile ? h('button', { type: 'button', className: 'skills-back', onClick: () => setDetailOpen(false) }, '‹ 返回技能列表') : null,
          selected ? h(React.Fragment, null,
            h('div', { className: 'skills-detail-head' },
              h('div', null,
                h('span', { className: 'skills-eyebrow' }, selected.pluginId
                  ? '插件技能 · ' + selected.pluginName + ' · v' + selected.pluginVersion : selected.scope),
                h('h3', null, selected.name),
                h('p', null, selected.description || selected.error),
                h('code', { title: selected.path }, selected.path)),
              h('div', { className: 'skills-detail-actions' },
                h('button', { type: 'button', disabled: busy || Boolean(selected.error),
                  className: selected.active ? '' : 'skills-primary',
                  onClick: () => void run(() => invoke(`${ID}.setEnabled`, {
                    path: selected.path, workspace, enabled: !selected.enabled, digest: selected.digest,
                  }), selected.enabled ? '技能已停用。' : '技能已启用。') },
                selected.requiresTrust ? '信任并启用' : selected.enabled ? '停用' : '启用'),
                selected.pluginId && h('button', { type: 'button', disabled: busy || !detail,
                  onClick: () => { setError(''); setCopy({path:selected.path,digest:selected.digest,name:selected.name}); } },
                  '复制为用户技能'),
                selected.pluginId && ctx.plugins?.openDetails && h('button', { type: 'button',
                  onClick: () => ctx.plugins.openDetails(selected.pluginId) }, '查看所属插件'),
                selected.managed ? h('button', { type: 'button',
                  disabled: detail?.path !== selected.path,
                  onClick: () => setEditor({ mode: 'update', name: selected.name,
                    path: selected.path,
                    description: detail?.description ?? selected.description, body: detail?.body ?? '' }) },
                  '编辑') : null,
                selected.managed ? h('button', { type: 'button', className: 'skills-danger',
                  disabled: busy, onClick: () => setDeleting(selected) }, '移至回收区') : null)),
            origin?.sourceId ? h('div', { className: 'skills-network-origin' },
              h('div', null, origin.sourceName + (origin.modified ? ' · 本地已修改' : '')),
              h('code', null, origin.version || origin.commit || ''),
              origin.update ? h('div', { className: origin.update.available ? 'skills-update-available' : 'skills-muted' }, updateText(origin)) : null,
              origin.verification?.status === 'verified' ? h('div', null,
                '安装时已验证 SkillHub 平台签名与内容指纹') : null,
              h('div', { className: 'skills-market-actions' }, h('button', { type: 'button',
                disabled: busy || updateRunning || Boolean(checkingPath),
                onClick: () => void checkUpdate(selected) }, '检测更新'),
                origin.update?.available ? h('button', { type: 'button', className: 'skills-primary',
                  disabled: busy || updateRunning || Boolean(checkingPath), onClick: () => upgrade(origin) }, '升级') : null,
                h('button', { type: 'button', onClick: onBrowse }, '查看来源'))) : null,
            selected.requiresTrust ? h('div', { className: 'skills-trust-note' },
              selected.pluginId ? '请检查本版本的指令和资源。信任并启用后，AI 才能从技能目录中发现和加载它。' :
                '项目技能默认不提供给 AI。确认信任该技能后，才会向模型展示描述并允许读取内容。') : null,
            selected.shadowedBy ? h('div', { className: 'skills-trust-note' },
              `同名技能由更高优先级目录提供：${selected.shadowedBy}`) : null,
            selected.error ? h('div', { className: 'skills-invalid' }, selected.error) :
              h(React.Fragment, null,
                h('div', { className: 'skills-tabs', role: 'tablist' },
                  [['instructions', '说明'], ['resources', '资源'], ['metadata', '元数据']]
                    .map(([id, label]) => h('button', { key: id, type: 'button', role: 'tab',
                      'aria-selected': tab === id, onClick: () => { setTab(id); setResource(null); } }, label))),
                h('div', { className: 'skills-detail-body' },
                  tab === 'instructions' ? h(React.Fragment, null,
                    h('div', { className: 'skills-content-toolbar' },
                      h('span', null, 'SKILL.md · 按需加载'),
                      h('button', { type: 'button', onClick: () => setSourceView((value) => !value) },
                        sourceView ? '阅读视图' : '查看源码')),
                    detail ? sourceView ? h('pre', { className: 'skills-code' }, detail.body ?? '') :
                      h(Markdown, { text: detail.body }) : h('div', { className: 'skills-empty' }, '正在读取…'))
                    : tab === 'resources' ? h('div', { className: 'skills-resource-layout' },
                      h('div', { className: 'skills-resource-list' },
                        detail?.resources?.length ? detail.resources.map((item) =>
                          h('button', { key: item.path, type: 'button',
                            className: resource?.path === item.path ? 'selected' : '',
                            onClick: () => invoke(`${ID}.resource`, {
                              path: selected.path, workspace, relative: item.path,
                            }).then(setResource).catch((failure) => setError(message(failure))) },
                            h('span', null, item.path), h('small', null, formatBytes(item.bytes)))) :
                          h('div', { className: 'skills-empty' }, '此技能没有附加资源。')),
                      resource ? h('pre', { className: 'skills-code skills-resource-preview' },
                        resource.content) : h('div', { className: 'skills-empty' },
                        '选择资源查看文本；二进制资源由文件工具处理。'))
                    : h('div', { className: 'skills-metadata' },
                      [['名称', detail?.name], ['描述', detail?.description],
                        ['来源', detail?.scope], ['所属插件', detail?.pluginId], ['插件版本', detail?.pluginVersion],
                        ['内容摘要', detail?.digest], ['许可证', detail?.license],
                        ['兼容性', detail?.compatibility],
                        ['allowed-tools', detail?.allowedTools],
                        ['路径', detail?.path],
                        ...Object.entries(detail?.metadata ?? {})]
                        .map(([label, value]) => h('div', { key: label },
                          h('span', null, label), h('code', null, value || '—'))))))) :
            h('div', { className: 'skills-welcome' },
              h('h3', null, '选择一个技能'),
              h('p', null, '可从项目、用户或关联目录发现 Agent Skills。')))),
      importer ? h(ctx.dialogs.Modal, { open: true, title: '导入技能', width: 600, mobilePresentation: 'page',
        onClose: () => { if (!busy && !importReading) setImporter(null); },
        className: 'skills-modal-host skills-import-host', bodyClassName: 'skills-modal-host-body skills-import-body' },
        h('form', { className: 'skills-modal skills-import-modal', onSubmit: (event) => {
          event.preventDefault(); void installPackage();
        } },
          h('div', { className: 'skills-import-content' },
            h('section', { className: 'skills-import-section', 'aria-label': '选择文件' },
              h('div', { className: 'skills-section-heading' }, h('strong', null, '技能文件'),
                h('span', null, '.skill / .zip')),
              h('input', { ref: importFileInput, className: 'skills-file-input', type: 'file', accept: '.skill,.zip',
                tabIndex: -1, 'aria-label': '技能包文件', disabled: busy || importReading,
                onChange: (event) => void readPackage(event) }),
              h('button', { type: 'button', className: 'skills-file-picker', disabled: busy || importReading,
                onClick: () => importFileInput.current?.click(), 'aria-label': importer.fileName ? '更换技能文件' : '选择技能文件' },
                h('span', { className: 'skills-file-icon', 'data-selected': Boolean(importer.fileName) },
                  h(Icon, { name: importer.fileName ? 'file' : 'import', size: 24 })),
                h('span', { className: 'skills-file-copy' },
                  h('strong', null, importer.fileName || '选择技能包'),
                  h('span', null, importer.fileName ? `${formatBytes(importer.fileBytes)} · 点击更换文件` :
                    mobile ? '从手机中选择文件，最大 8 MiB' : '点击选择文件，最大 8 MiB')),
                h('span', { className: 'skills-file-action' }, importer.fileName ? '更换' : '选择文件')),
              importReading || importLoading ? h('p', { className: 'skills-import-progress', role: 'status' },
                '正在读取并校验技能包…') : null),
            importPreview ? h(PackagePreview, { preview: importPreview, scope: importer.scope, workspace,
              busy: busy || importReading, scopeLoading: importLoading,
              onScopeChange: value => { setImportLoading(true); setImporter({ ...importer, scope: value, replace: false }); },
              readResource: relative => invoke(ID + '.previewImportResource', { fileName: importer.fileName,
                content: importer.content, packageHash: importPreview.packageHash, relative }) }) :
              h(React.Fragment, null,
                h(ScopeSelector, { scope: importer.scope, workspace, disabled: busy || importReading || importLoading,
                  onChange: value => setImporter({ ...importer, scope: value, replace: false }) }),
                h('div', { className: 'skills-install-path' }, h(Icon, { name: 'folder' }),
                  h('div', null, h('span', null, '安装位置'), h('code', null, importPath)))),
            importPreview?.exists ? h('label', { className: 'skills-import-replace' },
              h('input', { type: 'checkbox', checked: importer.replace, disabled: busy || importLoading,
                onChange: (event) => setImporter({ ...importer, replace: event.target.checked }) }),
              h('span', null, h('strong', null, '替换已有的同名技能'),
                h('small', null, '旧版本会备份到该范围的回收区，可手动恢复。'))) : null,
            error ? h('div', { className: 'skills-modal-error', role: 'alert' }, error) : null,
            h('p', { className: 'skills-import-notice' }, h(Icon, { name: 'shield' }),
              '导入后默认停用，检查内容后再启用。')),
          h('div', { className: 'skills-modal-actions skills-import-actions' },
            h('button', { type: 'button', disabled: busy || importReading,
              onClick: () => setImporter(null) }, '取消'),
            h('button', { type: 'submit', className: 'skills-primary',
              disabled: busy || importLoading || importReading || !importPreview || importPreview.scope !== importer.scope ||
                (importPreview.exists && !importer.replace) || (importer.scope === 'workspace' && !workspace) },
              busy ? '导入中…' : importPreview?.exists ? '替换并导入' : '导入')))) : null,
      deleting ? h(ctx.dialogs.Modal, { open: true, title: '移至回收区',
        onClose: () => { if (!busy) setDeleting(null); }, width: 460,
        className: 'skills-modal-host', bodyClassName: 'skills-modal-host-body' },
        h('div', { className: 'skills-modal' }, h('p', null, `将「${deleting.name}」移至 .trash？可从技能目录恢复。`),
          error ? h('p', { role: 'alert' }, error) : null,
          h('div', { className: 'skills-modal-actions' },
            h('button', { type: 'button', disabled: busy, onClick: () => setDeleting(null) }, '取消'),
            h('button', { type: 'button', className: 'skills-danger', disabled: busy,
              onClick: () => void run(async () => { await invoke(`${ID}.delete`, { name: deleting.name, path: deleting.path, workspace }); setDeleting(null); setDetailOpen(false); }, '技能已移至回收区。') }, busy ? '处理中…' : '移至回收区')))) : null,
      copy && h(ctx.dialogs.Modal, {open:true,title:'复制为用户技能',width:480,
        onClose:()=>setCopy(null),className:'skills-modal-host',bodyClassName:'skills-modal-host-body'},
        h('form',{className:'skills-modal skills-path-modal',onSubmit:event=>{
          event.preventDefault();
          void run(async()=>{
            const result=await invoke(ID+'.copyPluginSkill',{...copy,workspace});
            setCopy(null);setScope('user');setQuery('');setSelectedPath(result.path);setTab('instructions');
          },'已复制指令和资源。预览副本后可手动启用。');
        }},
        h('label',null,'用户技能名称',h('input',{required:true,maxLength:64,pattern:'[a-z0-9]+(-[a-z0-9]+)*',
          value:copy.name,onChange:event=>setCopy({...copy,name:event.target.value})})),
        h('p',null,'副本可独立编辑。若用户目录已有同名技能，请使用新名称。'),
        error && h('div',{className:'skills-modal-error',role:'alert'},error),
        h('div',{className:'skills-modal-actions'},h('button',{type:'button',onClick:()=>setCopy(null)},'取消'),
          h('button',{type:'submit',className:'skills-primary',disabled:busy},'复制')))),
      editor ? h(ctx.dialogs.Modal, { open: true,
        title: editor.mode === 'create' ? '新建技能' : `编辑 ${editor.name}`,
        onClose: () => setEditor(null), width: 720,
        className: 'skills-modal-host', bodyClassName: 'skills-modal-host-body',
        showHeader: false },
        h('form', { className: 'skills-modal', onSubmit: (event) => {
          event.preventDefault(); void saveEditor(); } },
          h('h3', null, editor.mode === 'create' ? '新建技能' : `编辑 ${editor.name}`),
          h('label', null, '名称', h('input', { required: true, maxLength: 64,
            pattern: '[a-z0-9]+(-[a-z0-9]+)*', value: editor.name,
            disabled: editor.mode === 'update',
            onChange: (event) => setEditor({ ...editor, name: event.target.value }) })),
          h('label', null, '描述（何时使用）', h('textarea', { required: true, maxLength: 1024,
            rows: 3, value: editor.description,
            onChange: (event) => setEditor({ ...editor, description: event.target.value }) })),
          h('label', null, '指令（Markdown）', h('textarea', { rows: 14,
            value: editor.body, onChange: (event) => setEditor({ ...editor, body: event.target.value }) })),
          h('p', null, editor.path ? `保存到 ${editor.path}/SKILL.md` : '保存到 ~/.agents/skills/。资源文件可放入技能目录的 scripts、references 或 assets。'),
          error ? h('div', { className: 'skills-modal-error', role: 'alert' }, error) : null,
          h('div', { className: 'skills-modal-actions' },
            h('button', { type: 'button', onClick: () => setEditor(null) }, '取消'),
            h('button', { type: 'submit', className: 'skills-primary', disabled: busy },
              busy ? '保存中…' : '保存')))) : null,
      pathEditor ? h(ctx.dialogs.Modal, { open: true,
        title: '关联技能目录', onClose: () => setPathEditor(false), width: 520,
        className: 'skills-modal-host', bodyClassName: 'skills-modal-host-body',
        showHeader: false },
        h('form', { className: 'skills-modal skills-path-modal', onSubmit: (event) => {
          event.preventDefault();
          void run(async () => {
            await invoke(`${ID}.addRoot`, { path: pathDraft });
            setPathEditor(false); setPathDraft('');
          }, '目录已关联。');
        } },
          h('h3', null, '关联技能目录'),
          h('p', null, '输入含 SKILL.md 的技能目录，或包含多个技能子目录的父目录。'),
          h('input', { required: true, value: pathDraft,
            onChange: (event) => setPathDraft(event.target.value), placeholder: '目录绝对路径' }),
          error ? h('div', { className: 'skills-modal-error', role: 'alert' }, error) : null,
          h('div', { className: 'skills-modal-actions' },
            h('button', { type: 'button', onClick: () => setPathEditor(false) }, '取消'),
            h('button', { type: 'submit', className: 'skills-primary', disabled: busy }, '关联')))) : null);
  }

  const SourcesView = createSourcesView(ctx, { React, h, invoke, Markdown, Icon, PackagePreview });
  function SkillsRoot({ activeSessionId, workspacePath }) {
    const [page, setPage] = React.useState('installed');
    const [workspace, setWorkspace] = React.useState(workspacePath ?? null);
    const [revision, setRevision] = React.useState(0);
    const [upgradeRequest, setUpgradeRequest] = React.useState(null);
    React.useEffect(() => {
      let alive = true;
      if (workspacePath !== undefined) { setWorkspace(workspacePath); return; }
      if (!activeSessionId) { setWorkspace(null); return; }
      ctx.core.getSession(activeSessionId).then(session => { if (alive) setWorkspace(session?.workspacePath ?? null); })
        .catch(() => { if (alive) setWorkspace(null); });
      return () => { alive = false; };
    }, [activeSessionId, workspacePath]);
    return h('div', { className: 'skills-shell' },
      h('nav', { className: 'skills-main-nav', role: 'tablist', 'aria-label': 'Skills 页面' },
        [['installed', '已安装'], ['discover', '发现技能'], ['sources', '仓库源']].map(([id, label]) =>
          h('button', { key: id, type: 'button', role: 'tab', 'aria-selected': page === id,
            onClick: () => setPage(id) }, label))),
      page === 'installed' ? h(SkillsView, { key: revision, activeSessionId, workspacePath: workspace,
        onBrowse: () => setPage('discover'), onUpgrade: request => { setUpgradeRequest(request); setPage('discover'); } }) : null,
      h('div', { className: 'skills-source-panel', hidden: page === 'installed' },
        h(SourcesView, { page: page === 'sources' ? 'sources' : 'discover', active: page !== 'installed',
          workspace, upgradeRequest, onUpgradeConsumed: () => setUpgradeRequest(null),
          onInstalled: () => setRevision(value => value + 1) })));
  }
  ctx.views.register({ scopes: ["global", "workspace", "session"], id: `${ID}.view`, title: 'Skills', container: 'settings-nav', component: SkillsRoot });
  ctx.commands.register({ id: `${ID}.open`, title: 'Agent：打开技能管理',
    run: () => ctx.workbench.openView(`${ID}.view`) });
  return () => { report('info', 'Skills UI 已停用'); releaseStyles?.(); };
}

function message(error) { return error instanceof Error ? error.message : String(error); }
function skillInstallRoot(workspace) {
  if (!workspace) return '打开项目后选择安装位置';
  const separator = workspace.includes('\\') && !workspace.includes('/') ? '\\' : '/';
  return workspace.replace(/[\\/]+$/, '') + separator + '.agents' + separator + 'skills' + separator;
}
