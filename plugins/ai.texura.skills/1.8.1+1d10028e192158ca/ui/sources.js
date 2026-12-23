import { formatBytes as bytesLabel } from './format.js';

const ID = 'ai.texura.skills';
const failureMessage = error => error instanceof Error ? error.message : String(error);
const countLabel = value => Number(value).toLocaleString('zh-CN');

export function createSourcesView(ctx, { React, h, invoke, Markdown, Icon, PackagePreview }) {
  const browser = ctx.client?.runtime === 'browser';
  const handledJobs = new Set();
  let preferredLayout = 'grid';
  return function SourcesView({ page, workspace, onInstalled, active = true, upgradeRequest, onUpgradeConsumed }) {
    const [snapshot, setSnapshot] = React.useState(null);
    const [job, setJob] = React.useState(null);
    const [query, setQuery] = React.useState('');
    const [filter, setFilter] = React.useState('');
    const [scope, setScope] = React.useState(workspace ? 'workspace' : 'global');
    const [layout, setLayout] = React.useState(preferredLayout);
    const [statusFilter, setStatusFilter] = React.useState('all');
    const [sort, setSort] = React.useState('default');
    const [localPage, setLocalPage] = React.useState(1);
    const [pageSize, setPageSize] = React.useState(50);
    const [jumpPage, setJumpPage] = React.useState('1');
    const [inspected, setInspected] = React.useState(null);
    const [editor, setEditor] = React.useState(null);
    const [removing, setRemoving] = React.useState(null);
    const [preview, setPreview] = React.useState(null);
    const [previewLoading, setPreviewLoading] = React.useState(false);
    const [replace, setReplace] = React.useState(false);
    const [selection, setSelection] = React.useState([]);
    const [queue, setQueue] = React.useState([]);
    const [error, setError] = React.useState('');
    const [notice, setNotice] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const mounted = React.useRef(true);
    const context = React.useRef(workspace);
    const contentRef = React.useRef(null);
    const previewSequence = React.useRef(0);
    const remoteSourceRef = React.useRef(null);
    const initializingSource = React.useRef(new Set());
    const requestedUpgrade = React.useRef(null);
    const handled = React.useRef(handledJobs);
    const running = job?.status === 'running';
    const blocked = busy || running;
    const refresh = async () => {
      const result = await invoke(ID + '.sourceSnapshot', { workspace });
      if (mounted.current && context.current === workspace) setSnapshot(result);
      return result;
    };
    React.useEffect(() => {
      mounted.current = true;
      return () => { mounted.current = false; };
    }, []);
    React.useEffect(() => {
      let alive = true;
      context.current = workspace;
      setPreview(null); setQueue([]); setReplace(false);
      previewSequence.current++; setPreviewLoading(false);
      setSelection([]); setInspected(null);
      if (!workspace) setScope('global');
      invoke(ID + '.sourceSnapshot', { workspace }).then(result => {
        if (alive) { setSnapshot(result); setJob(current => current?.status === 'running' ? current : result.job); }
      }).catch(error => { if (alive) setError(failureMessage(error)); });
      return () => { alive = false; };
    }, [workspace]);
    React.useEffect(() => {
      if (!notice) return;
      const timer = setTimeout(() => setNotice(''), 4500);
      return () => clearTimeout(timer);
    }, [notice]);
    React.useEffect(() => {
      const region = contentRef.current;
      if (region) region.scrollTop = 0;
      setLocalPage(1);
    }, [query, filter, statusFilter, scope, sort]);
    React.useEffect(() => {
      if (!active) return;
      let alive = true;
      invoke(ID + '.sourceSnapshot', { workspace }).then(result => {
        if (alive) { setSnapshot(result); setJob(current => current?.status === 'running' ? current : result.job); }
      }).catch(error => { if (alive) setError(failureMessage(error)); });
      return () => { alive = false; };
    }, [active, workspace]);
    React.useEffect(() => {
      if (contentRef.current) contentRef.current.scrollTop = 0;
    }, [layout, localPage, pageSize, snapshot?.sources?.map(source => source.id + ':' + source.paging?.page + ':' + source.paging?.query + ':' + source.paging?.pageSize).join('|')]);
    React.useEffect(() => {
      if (!snapshot) return;
      const available = new Set((snapshot.knownEntries ?? snapshot.entries).map(item => item.id));
      setSelection(ids => ids.filter(id => available.has(id)));
      if (filter && !snapshot.sources.some(source => source.enabled && source.id === filter)) setFilter('');
    }, [snapshot]);
    React.useEffect(() => {
      if (!job || job.status === 'running' || handled.current.has(job.id)) return;
      handled.current.add(job.id);
      if (job.status === 'failed') setError(job.error || '任务失败。');
      else if (job.status === 'completed' && job.kind === 'prepare' && job.result?.workspace === context.current) {
        previewSequence.current++; setPreviewLoading(false); setScope(job.result.scope);
        setReplace(false); setPreview(job.result);
      } else if (job.result?.message) setNotice(job.result.message);
      else if (job.status === 'cancelled') { setQueue([]); setNotice('任务已取消或超时。'); }
      if (job.status === 'completed' && job.kind === 'page' && job.result?.sourceId === remoteSourceRef.current)
        setQuery(job.result.paging?.query ?? '');
      if (job.status === 'completed' && job.kind === 'sync') setQuery('');
      if (job.status === 'completed' && ['sync', 'search'].includes(job.kind)) setLocalPage(1);
      void refresh().catch(error => setError(failureMessage(error)));
    }, [job?.id, job?.status]);
    React.useEffect(() => {
      if (!running) return;
      let alive = true, timer;
      const poll = async () => {
        try {
          const result = await invoke(ID + '.sourceJob');
          if (alive) { setJob(result); if (result?.status === 'running') timer = setTimeout(poll, 600); }
        } catch (error) {
          if (alive) { setError(failureMessage(error)); timer = setTimeout(poll, 2000); }
        }
      };
      timer = setTimeout(poll, 400);
      return () => { alive = false; clearTimeout(timer); };
    }, [job?.id, running]);
    const perform = async action => {
      if (blocked) return;
      setBusy(true); setError(''); setNotice('');
      try { await action(); }
      catch (error) { if (mounted.current) setError(failureMessage(error)); }
      finally { if (mounted.current) setBusy(false); }
    };
    const sync = sourceId => perform(async () => {
      setJob(await invoke(ID + '.syncSources', { sourceId, retainIds: selection }));
    });
    const search = () => perform(async () => {
      if (remoteSource) {
        setJob(await invoke(ID + '.sourcePage', { sourceId: remoteSource.id, query: query.trim(), page: 1,
          pageSize: remoteInfo?.pageSize ?? pageSize, retainIds: selection }));
      } else setJob(await invoke(ID + (query.trim() ? '.searchSources' : '.syncSources'),
        { query: query.trim(), sourceId: filter || undefined, retainIds: selection }));
    });
    const loadPage = (target, size = remoteMode ? remoteInfo?.pageSize ?? pageSize : pageSize) => perform(async () => {
      if (remoteMode) setJob(await invoke(ID + '.sourcePage', { sourceId: remoteSource.id,
        query: remoteInfo?.query ?? query.trim(), page: target, pageSize: size, retainIds: selection }));
      else { setPageSize(size); setLocalPage(target); }
    });
    const prepare = async (entryId, targetScope = scope, requestedPath) => {
      previewSequence.current++; setPreviewLoading(false); setPreview(null); setReplace(false);
      const installation = knownEntries.find(item => item.id === entryId)?.installations?.[targetScope];
      setJob(await invoke(ID + '.prepareSkill', { entryId, workspace, scope: targetScope,
        upgradePath: requestedPath ?? (installation?.available ? installation.path : undefined) }));
    };
    const begin = ids => perform(async () => {
      const candidates = ids.filter(id => {
        const item = knownEntries.find(row => row.id === id);
        return item && canInstall(item);
      });
      if (!candidates.length) { setSelection([]); return; }
      setQueue(candidates.slice(1));
      await prepare(candidates[0]);
    });
    React.useEffect(() => {
      if (!active || blocked || !upgradeRequest || requestedUpgrade.current === upgradeRequest.nonce) return;
      requestedUpgrade.current = upgradeRequest.nonce;
      void perform(async () => {
        try {
          if (upgradeRequest.workspace !== workspace) throw new Error('工作区已变化，请重新检测更新。');
          setScope(upgradeRequest.scope); setQueue([]);
          await prepare(upgradeRequest.entryId, upgradeRequest.scope, upgradeRequest.path);
        } finally { onUpgradeConsumed?.(); }
      });
    }, [active, blocked, upgradeRequest?.nonce, workspace]);
    const install = () => perform(async () => {
      if (previewLoading || preview.scope !== scope) return;
      await invoke(ID + '.installPrepared', { preparedId: preview.preparedId, previewToken: preview.previewToken,
        replace, workspace, scope: preview.scope });
      setPreview(null); setSelection(ids => ids.filter(id => id !== preview.entryId));
      setNotice('技能已安装，检查内容后可在“已安装”中启用。');
      onInstalled();
      await refresh();
      if (queue.length) { const next = queue[0]; setQueue(queue.slice(1)); await prepare(next); }
    });
    const skip = () => perform(async () => {
      previewSequence.current++; setPreviewLoading(false); setPreview(null);
      if (queue.length) { const next = queue[0]; setQueue(queue.slice(1)); await prepare(next); }
    });
    const changePreviewScope = async nextScope => {
      if (!preview || busy || previewLoading || nextScope === scope) return;
      const previous = preview;
      const sequence = ++previewSequence.current;
      setPreviewLoading(true); setReplace(false); setScope(nextScope); setError('');
      try {
        const result = await invoke(ID + '.repreviewPrepared', { preparedId: previous.preparedId, scope: nextScope, workspace });
        if (mounted.current && sequence === previewSequence.current && context.current === workspace) setPreview(result);
      } catch (error) {
        if (mounted.current && sequence === previewSequence.current) {
          setScope(previous.scope);
          setError('切换失败，仍使用' + (previous.scope === 'workspace' ? '当前工作区' : '全局') + '安装范围：' + failureMessage(error));
        }
      } finally { if (mounted.current && sequence === previewSequence.current) setPreviewLoading(false); }
    };
    const save = () => perform(async () => {
      await invoke(ID + '.saveSource', editor);
      const savedId = editor.id;
      setEditor(null);
      const result = await refresh();
      const saved = savedId ? result.sources.find(source => source.id === savedId) : result.sources.at(-1);
      if (saved?.enabled) setJob(await invoke(ID + '.syncSources', { sourceId: saved.id, retainIds: selection }));
      else setNotice('来源已保存。');
    });
    const change = (method, args) => perform(async () => {
      await invoke(ID + '.' + method, args); await refresh();
    });
    const entries = snapshot?.entries ?? [];
    const knownEntries = snapshot?.knownEntries ?? entries;
    const sources = snapshot?.sources ?? [];
    const onlineSources = sources.filter(source => source.enabled && !source.error && ['skillhub', 'skillsmp', 'clawhub'].includes(source.type));
    const implicitRemote = onlineSources.length === 1 && entries.every(item => item.sourceId === onlineSources[0].id) ? onlineSources[0] : null;
    const filteredSource = filter ? sources.find(source => source.id === filter) : implicitRemote;
    const remoteSource = filteredSource && ['skillhub', 'skillsmp', 'clawhub'].includes(filteredSource.type) ? filteredSource : null;
    const remoteInfo = remoteSource?.paging;
    const remoteMode = Boolean(remoteSource) && statusFilter === 'all';
    remoteSourceRef.current = remoteSource?.id ?? null;
    const dirtySearch = remoteMode && Boolean(remoteInfo) && query.trim() !== (remoteInfo.query ?? '');
    const installationFor = item => (knownEntries.find(row => row.id === item.id) ?? item).installations?.[scope];
    const updateFor = item => Boolean(installationFor(item)?.available);
    const stateFor = item => {
      const installation = installationFor(item);
      return { installed: Boolean(installation), modified: Boolean(installation?.modified), update: updateFor(item) };
    };
    const canInstall = item => !item.installedOnly && (!stateFor(item).installed || stateFor(item).update);
    React.useEffect(() => {
      setSelection(ids => ids.filter(id => knownEntries.some(item => item.id === id && canInstall(item))));
    }, [snapshot, scope]);
    const matchesQuery = item => (!filter || item.sourceId === filter) &&
      (!query.trim() || statusFilter === 'all' && item.searchQuery?.toLowerCase() === query.trim().toLowerCase() ||
        (item.name + ' ' + item.description + ' ' + item.sourceName + ' ' + (item.canonicalName || '')).toLowerCase().includes(query.trim().toLowerCase()));
    const localSourceEntries = filter && !remoteSource ? knownEntries : entries;
    const currentMatches = localSourceEntries.filter(matchesQuery);
    const matchingKnown = new Map();
    for (const item of knownEntries.filter(matchesQuery)) {
      const key = item.logicalId ? item.logicalId + '\n' + (item.identity || '') : item.id;
      if (!matchingKnown.has(key)) matchingKnown.set(key, item);
    }
    const knownMatches = [...matchingKnown.values()];
    const installedMatches = knownMatches.filter(item => stateFor(item).installed);
    const updateMatches = installedMatches.filter(updateFor);
    const counts = { all: remoteSource && Number.isFinite(remoteInfo?.total) ? remoteInfo.total : currentMatches.length,
      installed: installedMatches.length, updates: updateMatches.length };
    const filtered = [...(statusFilter === 'installed' ? installedMatches : statusFilter === 'updates' ? updateMatches : currentMatches)];
    if (sort === 'name') filtered.sort((left, right) => left.name.localeCompare(right.name, 'zh-CN'));
    else if (sort === 'updates') filtered.sort((left, right) => Number(updateFor(right)) - Number(updateFor(left)));
    const totalPages = remoteMode ? remoteInfo?.totalPages ?? null : Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = remoteMode ? remoteInfo?.page ?? 1 : Math.min(localPage, totalPages);
    const actualPageSize = remoteMode ? remoteInfo?.pageSize ?? pageSize : pageSize;
    const visible = remoteMode ? filtered : filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const hasPrevious = remoteMode ? Boolean(remoteInfo?.hasPrevious) : currentPage > 1;
    const hasNext = remoteMode ? Boolean(remoteInfo?.hasNext) : currentPage < totalPages;
    const pageDisabled = blocked || dirtySearch || remoteMode && (!remoteInfo || remoteInfo.queryRequired && !remoteInfo.query);
    const canJump = !remoteMode || remoteInfo?.mode === 'page';
    const pageNumbers = totalPages ? [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
      .filter(value => value >= 1 && value <= totalPages).sort((left, right) => left - right) : [];
    const visibleIds = visible.filter(canInstall).map(item => item.id);
    const selectedVisible = visibleIds.filter(id => selection.includes(id)).length;
    const allVisibleSelected = visibleIds.length > 0 && selectedVisible === visibleIds.length;
    const selectVisible = () => {
      const next = allVisibleSelected ? selection.filter(id => !visibleIds.includes(id)) : [...new Set([...selection, ...visibleIds])];
      if (next.length > 200) { setError('单次最多跨页选择 200 项，请减少已选项。'); return; }
      setSelection(next);
    };
    const toggleSelected = (id, checked) => {
      if (checked && selection.length >= 200 && !selection.includes(id)) { setError('单次最多跨页选择 200 项。'); return; }
      setSelection(ids => checked ? [...new Set([...ids, id])] : ids.filter(value => value !== id));
    };
    const changeSource = value => {
      setFilter(value); setLocalPage(1);
      const target = value ? sources.find(source => source.id === value) : implicitRemote;
      setQuery(target?.paging?.query ?? '');
    };
    React.useEffect(() => { if (!running) setJumpPage(String(currentPage)); }, [currentPage, actualPageSize, running]);
    React.useEffect(() => {
      if (remoteSource) setQuery(value => value.trim() ? value : remoteInfo?.query ?? '');
    }, [remoteSource?.id]);
    React.useEffect(() => {
      if (!active || page !== 'discover' || statusFilter !== 'all' || blocked || upgradeRequest || !remoteSource || remoteSource.error || remoteInfo ||
        initializingSource.current.has(remoteSource.id)) return;
      initializingSource.current.add(remoteSource.id);
      void perform(async () => setJob(await invoke(ID + '.sourcePage',
        { sourceId: remoteSource.id, query: '', page: 1, pageSize, retainIds: selection })));
    }, [active, page, statusFilter, blocked, upgradeRequest?.nonce, remoteSource?.id, Boolean(remoteInfo)]);
    const apiAvailable = statusFilter === 'all' && sources.some(source => source.enabled && (!filter || source.id === filter) && ['clawhub', 'skillsmp', 'skillhub'].includes(source.type));
    const button = (label, onClick, extra = {}) => h('button', { type: 'button', disabled: blocked, onClick, ...extra }, label);
    const field = (label, key, extra = {}) => h('label', null, label,
      h('input', { value: editor[key] ?? '', onChange: event => setEditor({ ...editor, [key]: event.target.value }), ...extra }));
    const actionLabel = item => {
      const state = stateFor(item);
      return state.update ? '升级' : state.installed ? '已安装' : '预览安装';
    };
    return h('div', { className: 'skills-root skills-market' + (ctx.client?.platform === 'mobile' ? ' skills-mobile' : ''),
      'data-view': page, 'data-layout': layout },
      error && !editor && !preview && !removing && !inspected ? h('div', { className: 'skills-alert skills-alert-error', role: 'alert' }, error,
        button('×', () => setError(''), { disabled: false, 'aria-label': '关闭错误' })) : null,
      notice ? h('div', { className: 'skills-alert skills-alert-ok skills-market-notice', role: 'status' }, notice,
        button('×', () => setNotice(''), { disabled: false, 'aria-label': '关闭提示' })) : null,
      running ? h('section', { className: 'skills-market-progress', role: 'status' },
        h('div', null, h('strong', { title: job.phase }, job.phase || '处理中…'),
          job.bytes > 0 ? h('small', null, bytesLabel(job.bytes) + (job.total ? ' / ' + bytesLabel(job.total) : '')) : null),
        h('progress', { max: job.total || undefined, value: job.total ? job.bytes || 0 : undefined, 'aria-label': '任务进度' }),
        button('取消', () => void invoke(ID + '.cancelSourceJob').catch(error => setError(failureMessage(error))), { disabled: busy })) : null,
      h('div', { className: 'skills-market-toolbar' },
        h('div', { className: 'skills-market-title' }, h('h3', null, page === 'sources' ? '仓库源' : '发现技能'),
          h('span', null, page === 'sources' ? sources.length + ' 个来源 · 按顺序选择下载渠道' :
            statusFilter === 'installed' ? filtered.length + ' 个已安装仓库技能' :
            statusFilter === 'updates' ? filtered.length + ' 个已知可升级技能' :
            remoteMode && Number.isFinite(remoteInfo?.total) ? (remoteInfo.query ? '全库搜索匹配 ' : '仓库共 ') +
              countLabel(remoteInfo.total) + ' 个技能 · 第 ' + currentPage + ' 页' :
            remoteMode && remoteInfo ? '当前页 ' + entries.filter(item => item.sourceId === remoteSource.id).length + ' 项 · 服务端总量未知' :
            (filter ? currentMatches.length : entries.length) + ' 项已加载（不是仓库总量）')),
        h('div', { className: 'skills-market-actions' },
          page === 'sources' ? button('添加来源', () => setEditor({ name: '', type: browser ? 'well-known' : 'auto', url: '', ref: 'HEAD', path: '', enabled: true, tokenEnv: '' }),
            { className: 'skills-primary' }) : null,
          page === 'sources' ? button('添加 SkillHub.cn', () => setEditor({ name: 'SkillHub.cn', type: 'skillhub',
            url: 'https://skillhub.cn/', namespace: '', slug: '', enabled: true, tokenEnv: '' })) : null,
          button(page === 'sources' ? '同步全部' : '同步 / 检查更新', () => void sync(), { disabled: blocked || !sources.some(source => source.enabled) }))),
      page === 'discover' ? h('div', { className: 'skills-discovery-controls' },
        h('form', { className: 'skills-market-filters', onSubmit: event => {
          event.preventDefault(); if (apiAvailable) void search();
        } },
          h('div', { className: 'skills-search-field' },
            h('input', { type: 'search', value: query, placeholder: apiAvailable ? '搜索技能，回车搜索在线目录' : '筛选已同步技能',
              'aria-label': '搜索技能', onChange: event => setQuery(event.target.value) }),
            apiAvailable ? h('button', { type: 'submit', className: 'skills-primary',
              disabled: blocked || !query.trim() && !remoteInfo?.query }, !query.trim() && remoteInfo?.query ? '全部' : '搜索') : null),
          h('select', { value: filter, 'aria-label': '筛选仓库源', onChange: event => changeSource(event.target.value) },
            h('option', { value: '' }, '所有来源'), sources.filter(source => source.enabled).map(source =>
              h('option', { key: source.id, value: source.id }, source.name))),
          h('select', { value: scope, disabled: blocked, 'aria-label': '安装范围', onChange: event => setScope(event.target.value) },
            h('option', { value: 'workspace', disabled: !workspace }, '当前工作区'), h('option', { value: 'global' }, '全局（当前用户）'))),
        h('div', { className: 'skills-results-toolbar' },
          h('div', { className: 'skills-result-tabs', role: 'group', 'aria-label': '安装状态筛选' },
            [['all', '全部'], ['installed', '已安装'], ['updates', '可更新']].map(([value, label]) =>
              h('button', { key: value, type: 'button', 'aria-pressed': statusFilter === value,
                title: value === 'all' ? '浏览完整目录，包含已安装技能' : '按当前安装范围筛选已同步和安装跟踪的仓库技能',
                onClick: () => setStatusFilter(value) }, label, h('span', null, countLabel(counts[value]))))),
          h('div', { className: 'skills-display-options' },
            h('select', { value: sort, 'aria-label': '技能排序', onChange: event => setSort(event.target.value) },
              h('option', { value: 'default' }, '默认顺序'), h('option', { value: 'name' }, remoteMode ? '本页按名称' : '按名称'),
              h('option', { value: 'updates' }, remoteMode ? '本页更新优先' : '更新优先')),
            h('div', { className: 'skills-layout-toggle', role: 'group', 'aria-label': '显示方式' },
              [['grid', '卡片'], ['list', '列表']].map(([value, label]) => h('button', { key: value, type: 'button',
                'aria-pressed': layout === value, onClick: () => { preferredLayout = value; setLayout(value); } }, label))))),
        h('div', { className: 'skills-results-summary' },
          h('label', { className: 'skills-select-visible' },
            h('input', { type: 'checkbox', checked: allVisibleSelected, disabled: blocked || !visibleIds.length,
              ref: input => { if (input) input.indeterminate = selectedVisible > 0 && !allVisibleSelected; },
              onChange: selectVisible }), '选择本页可安装 / 升级项'),
          h('span', { role: 'status', 'aria-live': 'polite' }, visible.length + ' 项' +
            (remoteMode ? '（本页）' : '（当前页）') + ' · ' + (dirtySearch ? '搜索词已修改，回车搜索整个仓库' :
              '点击名称或详情查看完整说明')))) : null,
      h('div', { className: 'skills-market-content', ref: contentRef },
        page === 'sources' ? h('div', { className: 'skills-source-cards' },
          sources.map((source, index) => h('article', { className: 'skills-market-card', key: source.id },
            h('div', { className: 'skills-market-card-heading' },
              h('strong', null, source.name),
              h('span', { className: 'skills-badge' }, source.enabled ? '已启用' : '已停用')),
            h('code', null, source.url),
            h('p', { className: 'skills-muted' }, source.updatedAt ? '上次同步：' + new Date(source.updatedAt).toLocaleString() : '尚未同步'),
            source.error ? h('p', { className: 'skills-source-error' }, source.error) : null,
            source.type === 'skillsmp' ? h('p', { className: 'skills-muted' }, '在“发现技能”中输入关键词并搜索在线目录，每次最多返回 50 条。') : null,
            h('div', { className: 'skills-market-actions' },
              button('同步', () => void sync(source.id), { disabled: blocked || !source.enabled }),
              button('编辑', () => setEditor({ ...source, url: source.tree ? source.url +
                (source.url.includes('gitlab.com') ? '/-/tree/' : '/tree/') + source.tree : source.url })),
              button(source.enabled ? '停用' : '启用', () => void change('setSourceEnabled', { id: source.id, enabled: !source.enabled })),
              button('上移', () => void change('moveSource', { id: source.id, direction: 'up' }), { disabled: blocked || index === 0 }),
              button('下移', () => void change('moveSource', { id: source.id, direction: 'down' }), { disabled: blocked || index === sources.length - 1 }),
              button('移除', () => setRemoving(source), { className: 'skills-danger' })))) ,
          !sources.length ? h('p', { className: 'skills-empty' }, browser ? '添加网站技能索引或公开下载地址。' : '添加 Git 仓库、网站技能索引或在线服务。') : null) :
          h(React.Fragment, null,
            h('div', { className: 'skills-results skills-results-' + layout, 'aria-label': '技能搜索结果' }, visible.map(item => {
              const state = stateFor(item), selected = selection.includes(item.id);
              return h('article', { className: 'skills-result-item', key: item.id, 'data-selected': selected },
                h('div', { className: 'skills-result-main' },
                  h('div', { className: 'skills-result-heading' },
                    h('label', { className: 'skills-result-check' }, h('input', { type: 'checkbox', checked: selected, disabled: blocked || !canInstall(item), 'aria-label': '选择 ' + item.name,
                      onChange: event => toggleSelected(item.id, event.target.checked) })),
                    h('button', { className: 'skills-result-name', type: 'button', title: item.name,
                      onClick: () => setInspected(item) }, item.name),
                    state.installed ? h('span', { className: 'skills-badge' + (state.update ? ' skills-badge-update' : '') },
                      state.update ? '可升级' : state.modified ? '本地修改' : '已安装') : null),
                  h('p', { className: 'skills-result-description' }, item.description || '暂无描述，查看详情了解更多。')),
                h('div', { className: 'skills-result-source', title: item.sourceName + (item.version ? ' · ' + item.version : '') },
                  item.kind === 'skillhub' ? h('span', { className: 'skills-result-shield', title: '安装前校验平台签名和内容指纹' },
                    h(Icon, { name: 'shield', size: 14 })) : null,
                  h('span', null, item.sourceName), item.version ? h('small', null, item.version) : null),
                h('div', { className: 'skills-market-actions skills-result-actions' },
                  button('详情', () => setInspected(item), { disabled: false, 'aria-label': '查看 ' + item.name + ' 的详情' }),
                  button(actionLabel(item), () => void begin([item.id]), { disabled: blocked || !canInstall(item),
                    className: canInstall(item) ? 'skills-primary' : '',
                    title: state.installed && !state.update ? '此范围已安装；可在“已安装”页检测更新' : undefined })));
            })),
            !visible.length ? h('div', { className: 'skills-empty skills-discover-empty' },
              h('strong', null, !snapshot ? '正在读取技能目录…' : query.trim() ? '没有匹配的已加载技能' : '当前筛选下没有技能'),
              h('p', null, statusFilter === 'installed' ? '当前范围内没有匹配的已安装仓库技能；完整本地目录可在顶部“已安装”页查看。' :
                statusFilter === 'updates' ? '尚未发现可升级版本，可在顶部“已安装”页逐项检测更新。' :
                remoteInfo?.queryRequired && !query.trim() ? '此来源需先输入关键词搜索。' :
                query.trim() && apiAvailable ? '按回车搜索整个在线仓库，或尝试更短的关键词。' :
                remoteMode ? '本页没有符合筛选条件的技能，可翻页或重置筛选。' : '可同步来源，或调整来源。'),
              query.trim() && apiAvailable ? button('搜索在线目录', () => void search(), { className: 'skills-primary' }) :
                button('重置筛选', () => { setQuery(''); setFilter(''); setStatusFilter('all'); })) : null)),
      page === 'discover' ? h('div', { className: 'skills-pagination' },
        h('div', { className: 'skills-pagination-info' },
          h('strong', null, remoteMode && Number.isFinite(remoteInfo?.total) ?
            '共 ' + countLabel(remoteInfo.total) + ' 项' : remoteMode ? '总数服务端未提供' : '已加载结果共 ' + filtered.length + ' 项'),
          h('small', null, statusFilter !== 'all' ? '按已同步与安装跟踪记录筛选，不受当前在线页码限制' :
            remoteMode ? remoteInfo?.note || (remoteInfo?.mode === 'cursor' ? '游标分页，依次加载后续页' :
            dirtySearch ? '先执行搜索，再翻页查看该条件的完整结果' : '按需向服务器请求当前页') : '所有来源视图只分页已加载记录；选择在线来源浏览完整目录')),
        h('div', { className: 'skills-pagination-controls' },
          remoteMode && !remoteInfo ? button('读取完整目录', () => void loadPage(1), { disabled: blocked }) : null,
          h('select', { value: actualPageSize, disabled: blocked || dirtySearch, 'aria-label': '每页技能数量',
            onChange: event => void loadPage(1, Number(event.target.value)) },
            (remoteMode ? remoteInfo?.pageSizes ?? [20, 50, 100] : [20, 50, 100]).map(size =>
              h('option', { key: size, value: size }, size + ' / 页'))),
          button('首页', () => void loadPage(1), { disabled: pageDisabled || currentPage === 1 }),
          button('上一页', () => void loadPage(currentPage - 1), { disabled: pageDisabled || !hasPrevious }),
          canJump && totalPages ? h('div', { className: 'skills-page-numbers' }, pageNumbers.map((number, index) =>
            h(React.Fragment, { key: number }, index > 0 && number - pageNumbers[index - 1] > 1 ? h('span', null, '…') : null,
              button(String(number), () => void loadPage(number), { disabled: pageDisabled, 'aria-current': number === currentPage ? 'page' : undefined,
                'aria-label': '第 ' + number + ' 页' })))) :
            h('span', { className: 'skills-page-indicator' }, '第 ' + currentPage + ' 页'),
          button('下一页', () => void loadPage(currentPage + 1), { disabled: pageDisabled || !hasNext }),
          canJump && totalPages ? button('末页', () => void loadPage(totalPages), { disabled: pageDisabled || currentPage === totalPages }) : null,
          canJump ? h('form', { className: 'skills-page-jump', onSubmit: event => {
            event.preventDefault();
            const target = Number(jumpPage);
            if (!Number.isInteger(target) || target < 1 || target > Math.min(totalPages ?? 1_000_000, 1_000_000)) {
              setError('请输入范围内的有效页码。'); return;
            }
            void loadPage(target);
          } }, h('input', { type: 'number', min: 1, max: Math.min(totalPages ?? 1_000_000, 1_000_000),
            value: jumpPage, disabled: pageDisabled, 'aria-label': '跳转页码', onChange: event => setJumpPage(event.target.value) }),
            h('button', { type: 'submit', disabled: pageDisabled }, '跳转')) : null)) : null,
      page === 'discover' && selection.length > 0 ? h('div', { className: 'skills-selection-bar' },
        h('span', null, '已选择 ', h('strong', null, selection.length), ' 项',
          selection.some(id => !visibleIds.includes(id)) ? '（含其他页面）' : ''),
        h('div', { className: 'skills-market-actions' },
          button('清空', () => setSelection([])),
          button('批量预览安装', () => void begin(selection), { className: 'skills-primary' }))) : null,
      active && inspected ? h(ctx.dialogs.Modal, { open: true, title: '技能详情', width: 700, mobilePresentation: 'page',
        onClose: () => setInspected(null), className: 'skills-modal-host skills-import-host',
        bodyClassName: 'skills-modal-host-body skills-import-body' },
        h('div', { className: 'skills-modal skills-import-modal' },
          h('div', { className: 'skills-import-content skills-quick-detail' },
            h('div', null, h('h3', null, inspected.name),
              inspected.canonicalName ? h('code', null, inspected.canonicalName) : null),
            h('div', { className: 'skills-quick-facts' },
              [['来源', inspected.sourceName], ['版本', inspected.version], ['许可证', inspected.license],
                ['兼容性', inspected.compatibility]].filter(([, value]) => value).map(([label, value]) =>
                  h('div', { key: label }, h('span', null, label), h('strong', null, value)))),
            h('section', null, h('strong', null, '用途说明'), h(Markdown, { text: inspected.description })),
            inspected.kind === 'skillhub' ? h('p', { className: 'skills-import-notice' }, h(Icon, { name: 'shield' }),
              '下载后会验证平台签名与内容指纹，通过后再预览并确认安装。') : null,
            inspected.listingUrl && /^https?:\/\//i.test(inspected.listingUrl) ? h('a', {
              href: inspected.listingUrl, target: '_blank', rel: 'noreferrer noopener' }, '打开原始来源 ↗') : null),
          h('div', { className: 'skills-modal-actions skills-import-actions' },
            button('关闭', () => setInspected(null), { disabled: false }),
            button(actionLabel(inspected), () => { const id = inspected.id; setInspected(null); void begin([id]); },
              { disabled: blocked || !canInstall(inspected), className: canInstall(inspected) ? 'skills-primary' : '' })))) : null,
      active && editor ? h(ctx.dialogs.Modal, { open: true, title: editor.id ? '编辑来源' : '添加来源', width: 620, mobilePresentation: 'page',
        onClose: () => { if (!busy) setEditor(null); }, className: 'skills-modal-host', bodyClassName: 'skills-modal-host-body' },
        h('form', { className: 'skills-modal skills-source-form', onSubmit: event => { event.preventDefault(); void save(); } },
          field('名称', 'name', { required: true, maxLength: 100 }),
          h('label', null, '来源类型', h('select', { value: editor.type, onChange: event => setEditor({ ...editor, type: event.target.value }) },
            [['auto', '自动识别'], ['git', 'Git 仓库'], ['well-known', '网站技能索引'], ['download', '技能文件 / ZIP / TAR.GZ'],
              ['clawhub', 'ClawHub 兼容服务'], ['skillsmp', 'SkillsMP'], ['skillhub', 'SkillHub.cn']]
              .filter(([value]) => !browser || !['auto', 'git', 'skillsmp'].includes(value))
              .map(([value, label]) => h('option', { key: value, value }, label)))),
          field('地址', 'url', { required: true, placeholder: browser ? 'https://example.org/skills/' : 'https://github.com/owner/repo 或 owner/repo' }),
          ['auto', 'git'].includes(editor.type) ? h(React.Fragment, null,
            field('分支 / 标签 / 提交', 'ref', { placeholder: 'HEAD' }),
            field('技能子目录（可选）', 'path', { placeholder: 'skills 或 skills/my-skill' }),
            field('筛选技能名称（可选）', 'skillName', { placeholder: '例如 frontend-design' })) : null,
          editor.type === 'skillhub' ? h(React.Fragment, null,
            field('命名空间（可选）', 'namespace', { placeholder: '例如 user_290ac21c' }),
            field('指定技能（可选）', 'slug', { placeholder: '例如 find-skill-skillhub' })) : null,
          !browser && !['git'].includes(editor.type) ? field(editor.type === 'skillhub' ? 'API Key 环境变量（可选）' : '令牌环境变量（可选）',
            'tokenEnv', { placeholder: editor.type === 'skillhub' ? '例如 SKILLHUB_API_KEY' : '例如 SKILLSMP_API_KEY' }) : null,
          h('p', { className: 'skills-muted' }, browser ? '来源需允许本站跨域读取。' : editor.type === 'skillhub' ?
            '直接调用 SkillHub 公开 API；API Key 从宿主环境变量读取，通过 X-API-Key 发送。' :
            'Git 使用宿主现有凭据；API 令牌从宿主环境变量读取。'),
          h('label', { className: 'skills-source-check' }, h('input', { type: 'checkbox', checked: editor.enabled,
            onChange: event => setEditor({ ...editor, enabled: event.target.checked }) }), '启用此来源'),
          error ? h('p', { className: 'skills-modal-error', role: 'alert' }, error) : null,
          h('div', { className: 'skills-modal-actions' }, button('取消', () => setEditor(null)),
            h('button', { type: 'submit', className: 'skills-primary', disabled: blocked }, busy ? '保存中…' : editor.enabled ? '保存并同步' : '保存')))) : null,
      active && removing ? h(ctx.dialogs.Modal, { open: true, title: '移除来源', width: 460,
        onClose: () => { if (!busy) setRemoving(null); }, className: 'skills-modal-host', bodyClassName: 'skills-modal-host-body' },
        h('div', { className: 'skills-modal' }, h('p', null, '移除“' + removing.name + '”？已安装技能仍会保留。'),
          error ? h('p', { className: 'skills-modal-error' }, error) : null,
          h('div', { className: 'skills-modal-actions' }, button('取消', () => setRemoving(null)),
            button('移除', () => void perform(async () => {
              await invoke(ID + '.removeSource', { id: removing.id }); setRemoving(null); await refresh();
            }), { className: 'skills-danger' })))) : null,
      active && preview ? h(ctx.dialogs.Modal, { open: true, title: preview.upgrade ? '升级技能预览' : '安装技能预览', width: 760, mobilePresentation: 'page',
        onClose: () => { if (!busy) { previewSequence.current++; setPreviewLoading(false); setPreview(null); setQueue([]); } },
        className: 'skills-modal-host skills-import-host', bodyClassName: 'skills-modal-host-body skills-import-body' },
        h('div', { className: 'skills-modal skills-import-modal' },
          h('div', { className: 'skills-import-content' },
            h(PackagePreview, { preview, scope, workspace, busy, scopeLoading: previewLoading,
              onScopeChange: value => void changePreviewScope(value),
              readResource: relative => invoke(ID + '.preparedResource', { preparedId: preview.preparedId, packageHash: preview.packageHash, relative }) }),
            preview.upgrade ? h('p', { className: 'skills-update-available' },
              '升级版本：' + (preview.installedVersion || '当前修订') + ' → ' + (preview.revision || '新修订')) : null,
            preview.modified ? h('p', { className: 'skills-source-error' }, '当前技能存在本地修改，替换前请确认预览。') : null,
            preview.exists ? h('label', { className: 'skills-import-replace' },
              h('input', { type: 'checkbox', checked: replace, disabled: busy || previewLoading, onChange: event => setReplace(event.target.checked) }),
              h('span', null, h('strong', null, '替换已有同名技能'), h('small', null, '旧目录会备份到该安装范围的 .trash。'))) : null,
            error ? h('p', { className: 'skills-modal-error', role: 'alert' }, error) : null,
            h('p', { className: 'skills-import-notice' }, h(Icon, { name: 'shield' }), '安装后默认停用，检查内容后再启用。'),
            queue.length ? h('small', null, '之后还有 ' + queue.length + ' 项，每项分别预览与确认。') : null),
          h('div', { className: 'skills-modal-actions skills-import-actions' },
            button(queue.length ? '跳过此项' : '取消', () => void skip()),
            button(previewLoading ? '更新安装位置…' : busy ? '处理中…' : preview.upgrade && preview.exists ? '确认升级' : preview.exists ? '替换并安装' : '安装', () => void install(),
              { className: 'skills-primary', disabled: blocked || previewLoading || preview.scope !== scope || preview.exists && !replace || preview.workspace !== workspace })))) : null);
  };
}
