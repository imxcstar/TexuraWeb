const ID = 'ai.texura.plugin-store';
const describe = (error) => error instanceof Error ? error.message : String(error);
const date = (value) => value ? new Date(value).toLocaleString() : '尚未同步';
const bytes = (size) => {
  if (!Number.isFinite(size) || size < 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit++; }
  return `${unit ? size.toFixed(1) : Math.floor(size)} ${units[unit]}`;
};

function progressText(progress) {
  if (!progress) return '正在准备下载…';
  const completed = bytes(progress.completedBytes);
  const total = Number.isFinite(progress.totalBytes) ? ` / ${bytes(progress.totalBytes)}` : '';
  if (progress.kind === 'files') return `已处理 ${completed}${total} · 已下载 ${bytes(progress.receivedBytes)}`;
  if (progress.kind === 'prepare') return `已准备 ${completed}${total}`;
  if (progress.kind === 'metadata') return `已读取 ${bytes(progress.receivedBytes)}`;
  if (progress.kind === 'git') return `已接收 ${bytes(progress.receivedBytes)}`;
  return `已下载 ${completed}${total}`;
}

export function activate(ctx) {
  const R = ctx.react, h = R.createElement;
  const releaseStyles = ctx.ui?.styles.register({ path: 'ui/style.css' });
  const invoke = (command, args = {}) => ctx.core.invoke(`${ID}.${command}`, args);
  const browser = ctx.client?.runtime === 'browser';
  const canManage = ctx.plugins?.managementVersion === '1.0';
  const canSelfUpdate = ctx.plugins?.selfUpdateVersion === '1.0' && typeof ctx.plugins.updateSelf === 'function';
  const installLabels = { install: '安装', upgrade: '更新', rollback: '回退', same: '已安装' };

  function Icon({ name = 'store', size = 20 }) {
    const paths = {
      store: ['M4 8h16l1 13H3L4 8Z', 'M8 8V6a4 4 0 0 1 8 0v2', 'M9 13h6', 'M12 10v6'],
      sync: ['M20 4v6h-6', 'M4 20v-6h6', 'M5.1 9a7 7 0 0 1 11.6-4L20 8', 'M4 16l3.3 3A7 7 0 0 0 18.9 15'],
      search: ['M21 21l-5-5', 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'],
      package: ['m12 3 9 5v9l-9 5-9-5V8l9-5Z', 'm3 8 9 5 9-5', 'M12 13v9', 'm7.5 5.5 9 5'],
      git: ['M6 3v12a4 4 0 0 0 4 4h5', 'M18 6v8', 'M9 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M21 4a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
      download: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 16v4h16v-4'],
      check: ['m5 12 4 4L19 6'],
      plus: ['M12 5v14', 'M5 12h14'],
    };
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
    (paths[name] ?? paths.package).map((d, key) => h('path', { d, key })));
  }

  function HttpSourceFields({editor,setEditor,busy}) {
    const auth=editor.authType ?? 'none';
    const input=(label,key,placeholder,type='text',required=false) =>
      h('label',{className:'tps-field'},label,h('input',{
        type,required,placeholder,disabled:busy,value:editor[key] ?? '',autoComplete:type==='password'?'new-password':'off',
        maxLength:key==='secret'?8192:2048,spellCheck:false,
        onChange:e=>setEditor({...editor,[key]:e.target.value})
      }));
    const keep=editor.id && editor.savedAuth===auth && editor.savedUrl===editor.url &&
      (auth!=='header'||editor.savedHeader===editor.headerName);
    return h(R.Fragment,null,
      input('HTTP 插件索引地址','url','https://example.org/texura-store.json','url',true),
      h('label',{className:'tps-field'},'授权方式',
        h('select',{value:auth,disabled:busy,onChange:e=>setEditor({...editor,authType:e.target.value,secret:'',username:''})},
          h('option',{value:'none'},'无需授权'),h('option',{value:'bearer'},'Bearer Token'),
          h('option',{value:'basic'},'Basic 用户名和密码'),h('option',{value:'header'},'自定义请求头'))),
      auth==='header' && input('请求头名称','headerName','X-API-Key','text',true),
      auth==='basic' && input('用户名','username',keep?'留空保留原账号':'输入用户名','text',!keep),
      auth!=='none' && input(auth==='basic'?'密码':auth==='header'?'请求头值':'访问令牌','secret',
        keep?'已配置，留空保留原凭据':'输入凭据','password',!keep),
      auth!=='none' && h('p',{className:'tps-muted'},'凭据由宿主管理，只发送到索引同源的请求。修改索引地址后请重新填写。'),
      auth!=='none' && /^http:/i.test(editor.url) && h('p',{className:'tps-inline-error'},'HTTP 会明文传输授权信息。建议使用 HTTPS。'),
      h('p',{className:'tps-muted'},'填写 JSON 直链，或以 / 结尾的目录地址。目录下默认读取 texura-store.json。'));
  }

  function Store() {
    const [snapshot, setSnapshot] = R.useState(null);
    const [tab, setTab] = R.useState('catalog');
    const [query, setQuery] = R.useState('');
    const [compatibleOnly, setCompatibleOnly] = R.useState(true);
    const [job, setJob] = R.useState(null);
    const [busy, setBusy] = R.useState(false);
    const [loading, setLoading] = R.useState(true);
    const [error, setError] = R.useState('');
    const [notice, setNotice] = R.useState('');
    const [editor, setEditor] = R.useState(null);
    const [confirmation, setConfirmation] = R.useState(null);
    const [guide, setGuide] = R.useState(null);
    const [installation, setInstallation] = R.useState(null);
    const [enableAfterInstall, setEnableAfterInstall] = R.useState(true);
    const [keepData, setKeepData] = R.useState(false);
    const [selfUpdate, setSelfUpdate] = R.useState(null);
    const mounted = R.useRef(false);
    const running = job?.status === 'running';
    const locked = busy || running;

    const refresh = async () => {
      const result = await invoke('snapshot');
      if (mounted.current) {
        setSnapshot(result);
        setJob((current) => current?.status === 'running' && current.id === result.job?.id && result.job?.status !== 'running'
          ? current : result.job);
      }
      return result;
    };
    R.useEffect(() => {
      mounted.current = true;
      void refresh().then((latest) => {
        try {
          const pending = JSON.parse(sessionStorage.getItem(`${ID}.pendingUpdate`) || 'null');
          if (pending?.version === latest.storeVersion && Date.now() - pending.startedAt < 600000) {
            if (mounted.current) setNotice(`插件商店已更新至 v${latest.storeVersion}。`);
            sessionStorage.removeItem(`${ID}.pendingUpdate`);
          } else if (pending && Date.now() - pending.startedAt >= 600000) sessionStorage.removeItem(`${ID}.pendingUpdate`);
        } catch { /* Storage availability must not affect updates. */ }
      }).catch((failure) => { if (mounted.current) setError(describe(failure)); })
        .finally(() => { if (mounted.current) setLoading(false); });
      const onFocus = () => { void refresh().catch(() => {}); };
      const onVisibility = () => { if (!document.hidden) onFocus(); };
      window.addEventListener('focus', onFocus);
      document.addEventListener('visibilitychange', onVisibility);
      return () => {
        mounted.current = false;
        window.removeEventListener('focus', onFocus);
        document.removeEventListener('visibilitychange', onVisibility);
      };
    }, []);
    R.useEffect(() => {
      if (!running) return;
      let alive = true, timer;
      const poll = async () => {
        let finished = false;
        try {
          const result = await invoke('job');
          if (!alive) return;
          if (result?.status !== 'running') {
            finished = true;
            if (result?.status === 'failed') setError(result.error || '操作失败。');
            else if (result?.status === 'completed') setNotice(result.result?.message || '操作已完成。');
            else setNotice(result?.phase || '操作已取消。');
            try {
              const latest = await invoke('snapshot');
              if (!alive) return;
              setSnapshot(latest);
              if (browser && result.kind === 'checkUpdate' && result.status==='completed') {
                const updates=latest.plugins.filter(item=>item.action==='update' && item.compatible).length;
                setTab('catalog'); setQuery('');
                setNotice(updates ? `发现 ${updates} 个可更新的插件。` : '已同步的仓库中没有可用的插件更新。');
              }
              if (!browser && result.kind === 'checkUpdate' && ['completed', 'failed'].includes(result.status))
                setSelfUpdate({ currentVersion: latest.storeVersion, candidate: latest.storeUpdate,
                  partial: result.status === 'failed' || result.result?.partial === true, installedError: latest.installedError });
              if (result?.result?.path) await previewInstall(result.result.path,
                latest.downloads.find((item) => item.path === result.result.path));
            } finally { if (alive) setJob(result); }
            return;
          }
          setJob(result);
        } catch (failure) { if (alive) setError(describe(failure)); }
        if (alive && !finished) timer = window.setTimeout(poll, job?.kind === 'download' ? 500 : 1000);
      };
      timer = window.setTimeout(poll, 300);
      return () => { alive = false; window.clearTimeout(timer); };
    }, [running, job?.id]);

    const act = async (action) => {
      if (busy) return;
      setBusy(true); setError(''); setNotice('');
      try { await action(); }
      catch (failure) { if (mounted.current) setError(describe(failure)); }
      finally { if (mounted.current) setBusy(false); }
    };
    const start = (command, args) => act(async () => {
      const result = await invoke(command, args); setJob(result);
    });
    const addSource = () => { setError(''); setEditor({ type: browser ? 'http' : 'git', authType:'none', name: '', url: '', ref: 'HEAD', indexPath: 'texura-store.json', enabled: true }); };
    const moveSource = (source, direction) => act(async () => {
      await invoke('moveSource', { id: source.id, direction });
      await refresh();
    });
    const toggleSource = (source) => act(async () => {
      const enabled = !source.enabled;
      let latest;
      try { await invoke('setSourceEnabled', { id: source.id, enabled }); }
      finally { latest = await refresh(); }
      const catalog = latest.catalogs?.[source.id];
      setNotice(!enabled ? '仓库已停用。' : catalog?.commit && !catalog.error ? '仓库已启用。' : '仓库已启用，请同步后使用。');
    });
    const previewInstall = async (path, expected) => {
      if (!canManage) throw new Error('请先升级主程序，以使用商店内的安装管理。');
      const preview = await ctx.plugins.inspect(path);
      if (expected && (preview.id !== expected.id || preview.version !== expected.version))
        throw new Error('安装包的 ID 或版本已变化，请重新下载。');
      if (mounted.current) { setEnableAfterInstall(true); setInstallation({ path, preview }); }
    };
    const install = () => act(async () => {
      const { path, preview } = installation;
      if (preview.id === ID) {
        try { sessionStorage.setItem(`${ID}.pendingUpdate`, JSON.stringify({ version: preview.version, startedAt: Date.now() })); } catch { }
        const result = await ctx.plugins.updateSelf(path, preview);
        if (result.enabled && !result.enableError) ctx.workbench.openView(`${ID}.view`);
        if (mounted.current) {
          setInstallation(null);
          if (!result.enabled || result.enableError) setError(`商店已更新，重新启用未完成：${result.enableError || '请在主程序插件页启用商店。'}`);
          else { await refresh(); setNotice('插件商店已更新。'); }
        }
        return;
      }
      const result = await ctx.plugins.install(path, preview);
      setInstallation(null);
      let enableError = '';
      if (enableAfterInstall) {
        try { await ctx.plugins.setEnabled(result.id, true, result.version); }
        catch (failure) {
          if (failure?.name==='AbortError') { await refresh(); setNotice('插件已安装，可稍后在“已安装”中启用。'); return; }
          enableError = `插件已${installLabels[preview.action]}，启用失败：${describe(failure)}`; }
      }
      await refresh();
      setNotice(`插件已${installLabels[preview.action]}${enableAfterInstall && !enableError ? '并启用' : ''}。` +
        (result.cleanupPending ? '旧程序文件将在后续启动时清理。' : ''));
      if (enableError) setError(enableError);
    });
    const toggle = (item) => act(async () => {
      try { await ctx.plugins.setEnabled(item.id, !item.enabled, item.version); }
      catch (failure) {
        if (failure?.name==='AbortError') { setNotice('已取消启用。'); return; }
        throw failure;
      }
      finally { await refresh(); }
      setNotice(item.enabled ? '插件已停用。' : '插件已启用。');
    });
    const sources = snapshot?.sources ?? [];
    const installed = (snapshot?.installed ?? []).filter((item) => item.id !== ID);
    const downloads = (snapshot?.downloads ?? []).filter((item) => item.id !== ID);
    const updates = new Map((snapshot?.plugins ?? []).filter(p=>p.compatible && p.action==='update').map(p=>[p.id,p]));
    const installedById = new Map(installed.map((item) => [item.id, item]));
    const entries = (snapshot?.plugins ?? []).filter((item) => item.id !== ID);
    const syncedSources = sources.filter((source) => source.enabled && snapshot?.catalogs?.[source.id]?.commit && !snapshot.catalogs[source.id].error);
    const onlyStoreEntries = entries.length === 0 && syncedSources.some((source) =>
      snapshot.catalogs[source.id].plugins?.some((item) => item.id === ID));
    const hasStoreUpdate = !!snapshot?.storeVersion && snapshot?.storeUpdate?.id === ID &&
      snapshot.storeUpdate.compatible && snapshot.storeUpdate.action === 'update';
    const selfCandidate = selfUpdate?.candidate;
    const selfCanUpdate = !!selfUpdate?.currentVersion && selfCandidate?.id === ID && selfCandidate.compatible && selfCandidate.action === 'update';
    const openStoreUpdate = () => {
      if (browser) { void start('checkUpdate'); return; }
      if (!hasStoreUpdate) { void start('checkUpdate'); return; }
      setError('');
      setSelfUpdate({ currentVersion: snapshot.storeVersion, candidate: snapshot.storeUpdate, installedError: snapshot.installedError,
        partial: sources.some((source) => source.enabled && snapshot.catalogs?.[source.id]?.error) });
    };
    const downloadStoreUpdate = () => {
      const version = selfCandidate.version;
      setSelfUpdate(null);
      void start('download', { id: ID, version });
    };
    const matches = (item) => `${item.name} ${item.id} ${item.description ?? ''} ${item.author ?? ''}`
      .toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const visible = entries.filter((item) => matches(item) && (!compatibleOnly || item.compatible));
    const progress = job?.progress;
    const percent = Number.isFinite(progress?.percent) ? Math.max(0, Math.min(100, progress.percent)) : null;
    const progressLabel = progressText(progress);
    const button = (label, onClick, options = {}) => h('button', { type: 'button', onClick, ...options }, label);
    const empty = (icon, title, text, action) => h('div', { className: 'tps-empty' },
      h('span', { className: 'tps-empty-icon' }, h(Icon, { name: icon, size: 32 })), h('h3', null, title), h('p', null, text), action);
    const installedTag = (item) => !item ? null : h('span', { className: `tps-tag ${item.enabled ? 'tps-tag-good' : ''}` },
      h(Icon, { name: 'check', size: 12 }), item.enabled ? '已启用' : '已安装 · 未启用');
    const field = (label, key, placeholder, required = false) => h('label', { className: 'tps-field' }, label,
      h('input', { value: editor[key], placeholder, required, disabled: busy, maxLength: key === 'name' ? 80 : 2048,
        onChange: (event) => setEditor({ ...editor, [key]: event.target.value }) }));

    function renderCatalog() {
      return h(R.Fragment, null,
        h('div', { className: 'tps-toolbar' },
          h('label', { className: 'tps-search' }, h(Icon, { name: 'search', size: 17 }), h('input', {
            type: 'search', value: query, placeholder: '搜索插件名称、描述或作者', 'aria-label': '搜索插件',
            onChange: (event) => setQuery(event.target.value) })),
          h('label', { className: 'tps-checkbox' }, h('input', { type: 'checkbox', checked: compatibleOnly,
            onChange: (event) => setCompatibleOnly(event.target.checked) }), '仅兼容当前平台')),
        sources.length === 0 ? empty('git', '连接你的第一个插件仓库',
          '添加仓库源并同步目录，开始发现和下载插件。', button('配置仓库源', () => { setTab('sources'); addSource(); }, { className: 'tps-primary' })) :
        entries.length === 0 ? empty('package', onlyStoreEntries ? '索引中只有插件商店自身' : syncedSources.length ? '仓库索引中没有插件' : '还没有插件',
          onlyStoreEntries ? '商店更新在右上角检查。其他插件需要加入并提交到 texura-store.json 后才会显示。' :
            syncedSources.length ? '同步已完成，但已提交的索引中没有可展示的插件。' : '启用仓库源并同步目录后，插件会显示在这里。',
          button('管理仓库源', () => setTab('sources'))) :
        visible.length === 0 && browser && compatibleOnly && !entries.some(item=>item.compatible) ?
          empty('package', '暂无浏览器插件', '已同步的目录中没有 browser 安装包。可查看其他平台的条目，或添加提供浏览器版本的仓库。',
            button('查看全部平台',()=>setCompatibleOnly(false))) :
        visible.length === 0 ? empty('search', '没有符合条件的插件', '试试其他关键词，或取消平台筛选。') :
        h('div', { className: 'tps-grid' }, visible.map((item) => {
          const current = installedById.get(item.id);
          const alreadyInstalled = item.action === 'installed' || current?.version === item.version;
          const actionLabel = alreadyInstalled ? '已安装' : { update: '更新', rollback: '回退', download: '下载' }[item.action] ?? '下载';
          return h('article', { className: 'tps-card', key: item.id },
            h('div', { className: 'tps-card-top' }, h('span', { className: 'tps-plugin-icon' }, h(Icon, { name: 'package', size: 23 })),
              h('div', { className: 'tps-card-heading' }, h('h3', null, item.name),
                item.author ? h('span', { className: 'tps-muted' }, item.author) : null),
              installedTag(current)),
            item.description ? h('p', { className: 'tps-description' }, item.description) : null,
            h('code', { className: 'tps-plugin-id' }, item.id),
            h('div', { className: 'tps-card-meta' }, h('span', null, `v${item.version}`),
              current && current.version !== item.version ? h('span', null, `已安装 v${current.version}`) : null),
            h('div', { className: 'tps-card-footer' },
              !item.compatible ? h('span', { className: 'tps-muted' }, browser ? '未提供浏览器版本' : '暂无适用版本，请同步仓库') : null,
              button(actionLabel, alreadyInstalled ? undefined : () => start('download', { id: item.id, version: item.version }),
                { disabled: alreadyInstalled || locked || !item.compatible, className: alreadyInstalled ? 'tps-installed' : 'tps-primary' })));
        })));
    }

    function renderInstalled() {
      if (snapshot?.installedError) return empty('package', '无法读取已安装插件', snapshot.installedError,
        button('重新读取', () => act(refresh), { disabled: busy }));
      const items = installed.filter(matches);
      return h(R.Fragment, null,
        h('div', { className: 'tps-section-heading' }, h('div', null, h('h2', null, '已安装插件'),
          h('p', null, '管理插件的启用状态、版本和本地数据。')),
          button('刷新状态', () => act(refresh), { disabled: busy })),
        h('label', { className: 'tps-search tps-search-wide' }, h(Icon, { name: 'search', size: 17 }), h('input', {
          type: 'search', value: query, placeholder: '搜索已安装插件', 'aria-label': '搜索已安装插件', onChange: (event) => setQuery(event.target.value) })),
        items.length === 0 ? empty('package', '没有符合条件的已安装插件', '安装后点击“刷新状态”查看。') :
        h('div', { className: 'tps-list' }, items.map((item) => h('article', { key: item.id, className: 'tps-list-item' },
          h('span', { className: 'tps-plugin-icon' }, h(Icon, { name: 'package' })),
          h('div', { className: 'tps-item-content' }, h('h3', null, item.name, ' ', h('span', { className: 'tps-muted' }, `v${item.version}`)),
            h('code', { className: 'tps-plugin-id' }, item.id), item.error ? h('p', { className: 'tps-inline-error' }, item.error) : null,
            h('span', { className: 'tps-muted' }, `${item.tools?.length ?? 0} 个工具 · ${item.views?.length ?? 0} 个页面`)),
          installedTag(item), (ctx.client?.platform === 'mobile' && ctx.client.secureConnection && item.id === 'ai.texura.secure-connect')
            ? button('管理指引', () => setGuide({ plugin: item })) :
            h('div', { className: 'tps-actions' },
              updates.has(item.id) ? button('更新', () => start('download',{id:item.id,version:updates.get(item.id).version}),
                { disabled:locked, className:'tps-primary' }) : null,
              button(item.enabled ? '停用' : '启用', () => toggle(item), { disabled: locked || !canManage }),
              button('卸载', () => { setKeepData(item.id === 'ai.texura.secure-connect'); setError('');
                setConfirmation({ kind: 'uninstall', item }); }, { disabled: locked || !canManage, className: 'tps-danger-text' }))))));
    }

    function renderDownloads() {
      return h(R.Fragment, null,
        h('div', { className: 'tps-section-heading' }, h('div', null, h('h2', null, '下载记录'),
          h('p', null, browser ? '下载包保存在当前浏览器，可用于安装、更新或回退。' : '下载包保存在宿主电脑，可用于安装、升级或重新安装。'))),
        downloads.length === 0 ? empty('download', '还没有下载记录', '从“发现插件”下载后，安装包会保存在这里。',
          button('发现插件', () => setTab('catalog'))) :
        h('div', { className: 'tps-list' }, downloads.map((item) => h('article', { key: item.key, className: 'tps-download-item' },
          h('div', { className: 'tps-section-heading' }, h('div', null, h('h3', null, item.name, ' ',
            h('span', { className: 'tps-muted' }, `v${item.version}`)),
            h('p', null, `${bytes(item.size)} · ${date(item.downloadedAt)}`)),
            h('div', { className: 'tps-actions' }, button('安装', () => act(async () => {
              const verified=await invoke('verifyDownload',{key:item.key});
              await previewInstall(verified.path,item);
            }), { disabled: locked || !item.exists || !canManage }),
              button('删除下载', () => setConfirmation({ kind: 'download', item }), { disabled: locked, className: 'tps-danger-text' }))),
          !item.exists ? h('p', { className: 'tps-inline-error' }, '安装包已被移动或删除，可删除此记录后重新下载。') : null,
          item.transport === 'http-range' ? h('p', { className: 'tps-muted' },
            `HTTP 实际读取 ${bytes(item.transferredBytes)} / 原包 ${bytes(item.sourceSize)} · 已验证所选文件 SHA-256，并生成当前平台安装包`) : null,
          browser ? null : h('input', { className: 'tps-path', value: item.path, readOnly: true, 'aria-label': '宿主电脑上的安装包路径',
            onFocus: (event) => event.target.select() }),
          h('details', { className: 'tps-integrity' }, h('summary', null, '校验信息'),
            h('p', null, '本地安装包 SHA-256：', h('code', null, item.sha256)),
            item.verification === 'files-sha256' ? h('p', null, '校验方式：逐文件 SHA-256；未下载部分不参与校验。') : null,
            h('p', null, item.catalogType==='http' ? '目录 SHA-256：' : 'Git 提交：', h('code', null, item.commit)))))));
    }

    function renderSources() {
      return h(R.Fragment, null,
        h('div', { className: 'tps-section-heading' }, h('div', null, h('h2', null, '仓库源'),
          h('p', null, browser ? '按列表顺序选择同版本下载渠道。索引和安装包需要允许当前站点跨域读取。' : '支持 Git 和 HTTP/HTTPS 目录。更改源后需重新同步目录。')),
          button(h(R.Fragment, null, h(Icon, { name: 'plus', size: 16 }), '添加仓库'), addSource, { className: 'tps-primary', disabled: locked })),
        sources.length === 0 ? empty('git', '尚未配置仓库源', '添加一个包含插件目录和安装包的仓库。') :
        h('div', { className: 'tps-list' }, sources.map((source, index) => {
          const catalog = snapshot?.catalogs?.[source.id];
          const pluginCount = catalog?.plugins?.filter((item) => item.id !== ID).length ?? 0;
          const containsStore = !browser && catalog?.plugins?.some((item) => item.id === ID);
          return h('article', { key: source.id, className: 'tps-source-item' },
            h('div', { className: 'tps-section-heading' }, h('div', null,
              h('h3', null, h('span', { className: 'tps-source-position', 'aria-label': `仓库优先级 ${index + 1}` }, index + 1),
                source.name, ' ', h('span', { className: `tps-tag ${source.enabled ? 'tps-tag-good' : ''}` }, source.enabled ? '已启用' : '已停用')),
              h('p', { className: 'tps-source-url' }, source.url)),
              h('div', { className: 'tps-actions' },
                button('上移', () => moveSource(source, 'up'), { disabled: locked || index === 0, 'aria-label': `上移仓库 ${source.name}` }),
                button('下移', () => moveSource(source, 'down'), { disabled: locked || index === sources.length - 1, 'aria-label': `下移仓库 ${source.name}` }),
                button('同步', () => start('sync', { sourceId: source.id }), { disabled: locked || !source.enabled }),
                button(source.enabled ? '停用' : '启用', () => toggleSource(source), { disabled: locked,
                  className: source.enabled ? '' : 'tps-primary', 'aria-label': `${source.enabled ? '停用' : '启用'}仓库 ${source.name}` }),
                button('编辑', () => { setError(''); setEditor({ ...source, savedAuth:source.authType, savedUrl:source.url, savedHeader:source.headerName }); }, { disabled: locked }),
                button('移除', () => setConfirmation({ kind: 'source', item: source }), { disabled: locked, className: 'tps-danger-text' }))),
            h('div', { className: 'tps-card-meta' }, source.type==='http'
                ? h('span', {className:'tps-tag'}, 'HTTP 索引 · ' + ({basic:'Basic',bearer:'Bearer',header:source.headerName}[source.authType] ?? '公开'))
                : h(R.Fragment,null,h('code', null, source.ref), h('span', null, source.indexPath)),
              h('span', null, `${pluginCount} 个插件`), containsStore ? h('span', null, '含商店更新') : null,
              source.type==='http' ? null : h('span', null, catalog?.transfer === 'partial-clone' ? 'Partial Clone' : catalog?.transfer === 'local' ? '本地直接读取' : '需重新同步以启用按需下载'),
              h('span', null, date(catalog?.updatedAt))),
            source.enabled && catalog?.error ? h('p', { className: 'tps-inline-error' }, `同步失败：${catalog.error}${catalog.commit ? '（上次成功的缓存已保留）' : ''}`) : null);
        })));
    }

    const tabs = [['catalog', '发现插件', entries.length], ['installed', '已安装', snapshot?.installedError ? '!' : installed.length],
      ['downloads', '下载记录', downloads.length], ['sources', '仓库源', sources.length]];
    return h('section', { className: 'tps-root' },
      h('header', { className: 'tps-header' }, h('div', { className: 'tps-brand' },
        h('span', { className: 'tps-brand-icon' }, h(Icon, { size: 28 })),
        h('div', null, h('h1', null, 'Texura插件商店'))),
        h('div', { className: 'tps-actions' },
          button(!browser && hasStoreUpdate ? '更新商店' : '检查更新', openStoreUpdate, { disabled: locked || !sources.some(s=>s.enabled), title: browser ? '同步仓库并检查已安装插件的更新' : '检查插件商店自身的更新' }),
          button('刷新', () => act(refresh), { disabled: busy, title: '刷新目录缓存和安装状态' }),
          button(h(R.Fragment, null, h(Icon, { name: 'sync', size: 16 }), '同步仓库'), () => start('sync'),
            { className: 'tps-primary', disabled: locked || !sources.some((source) => source.enabled) }))),
      h('nav', { className: 'tps-tabs', 'aria-label': '商店页面' }, tabs.map(([key, title, count]) => button(
        h(R.Fragment, null, title, h('span', { className: 'tps-count' }, count)), () => { setTab(key); setQuery(''); },
        { key, className: tab === key ? 'tps-tab-active' : '', 'aria-current': tab === key ? 'page' : undefined }))),
      h('main', { className: 'tps-body' },
        error ? h('div', { className: 'tps-banner tps-error', role: 'alert' }, h('span', null, error), button('关闭', () => setError(''))) : null,
        notice ? h('div', { className: 'tps-banner tps-success', role: 'status' }, h('span', null, notice), button('关闭', () => setNotice(''))) : null,
        running ? h('div', { className: 'tps-progress', role: 'status' }, h('span', { className: 'tps-spinner' }),
          h('div', { className: 'tps-progress-main' },
            h('div', { className: 'tps-progress-heading' }, job.pluginName ? h('strong', null, job.pluginName) : null,
              h('span', null, job.phase), job.kind === 'download' && percent !== null ? h('strong', { className: 'tps-progress-percent' }, `${Math.floor(percent)}%`) : null),
            job.kind === 'download' ? h(R.Fragment, null,
              h('div', { className: `tps-progress-track${percent === null ? ' tps-indeterminate' : ''}`, role: 'progressbar',
                'aria-label': '插件下载进度', 'aria-valuemin': 0, 'aria-valuemax': 100,
                'aria-valuenow': percent === null ? undefined : Math.floor(percent), 'aria-valuetext': progressLabel },
                h('div', { className: 'tps-progress-fill', style: { width: percent === null ? '35%' : `${percent}%` } })),
              h('div', { className: 'tps-progress-details' }, h('span', null, progressLabel),
                progress?.totalFiles ? h('span', null, `${progress.completedFiles} / ${progress.totalFiles} 个文件`) : null,
                progress?.kind !== 'prepare' && progress?.bytesPerSecond > 0 ? h('span', null, `平均 ${bytes(progress.bytesPerSecond)}/s`) : null)) : null),
          button('取消', () => act(async () => { await invoke('cancel', { id: job.id }); }), { disabled: busy })) : null,
        sources.some((source) => source.enabled && snapshot?.catalogs?.[source.id]?.error) &&
          sources.some((source) => source.enabled && snapshot?.catalogs?.[source.id]?.commit && !snapshot.catalogs[source.id].error) && tab === 'catalog' ?
          h('div', { className: 'tps-hint' }, '部分仓库同步失败，其他仓库仍可正常使用。详情见“仓库源”。') : null,
        loading ? empty('store', '正在加载商店…', '') : !snapshot ? empty('store', '商店暂时不可用', '点击刷新重试。') :
          tab === 'catalog' ? renderCatalog() : tab === 'installed' ? renderInstalled() : tab === 'downloads' ? renderDownloads() : renderSources(),
        h('footer', { className: 'tps-footer' }, browser ? '插件下载到当前浏览器。请核对来源、权限和版本后启用。' : '下载完成后可直接安装、更新或回退；支持在“已安装”中管理插件。')),
      editor ? h(ctx.dialogs.Modal, { open: true, title: editor.id ? '编辑仓库源' : '添加仓库源', width: 590,
        className: 'tps-modal', mobilePresentation: 'page', onClose: () => { if (!busy) setEditor(null); } },
      h('form', { onSubmit: (event) => { event.preventDefault(); void act(async () => {
        await invoke('saveSource', editor); setEditor(null); await refresh(); setNotice('仓库源已保存，点击“同步”加载插件目录。');
      }); } },
        field('仓库名称', 'name', '例如：团队插件库', true),
        !browser && h('label',{className:'tps-field'},'仓库类型',
          h('select',{value:editor.type ?? 'git', disabled:busy, onChange:e=>setEditor({
            id:editor.id, name:editor.name, enabled:editor.enabled, type:e.target.value,
            url:'',ref:'HEAD',indexPath:'texura-store.json',authType:'none' })},
            h('option',{value:'git'},'Git 仓库'),h('option',{value:'http'},'HTTP/HTTPS 索引'))),
        editor.type==='http' ? h(HttpSourceFields,{editor,setEditor,busy}) : h(R.Fragment,null,
          field('Git 仓库地址', 'url', 'https://example.com/team/plugins.git', true),
          field('分支、标签或提交 ID', 'ref', 'HEAD'), field('目录索引路径', 'indexPath', 'texura-store.json'),
          h('p', { className: 'tps-muted' }, '本地仓库只读取已提交内容。私有仓库请在宿主电脑配置 Git 凭据。')),
        h('label', { className: 'tps-checkbox' }, h('input', { type: 'checkbox', checked: editor.enabled, disabled: busy,
          onChange: (event) => setEditor({ ...editor, enabled: event.target.checked }) }), '启用此仓库源'),
        error ? h('p', { className: 'tps-inline-error', role: 'alert' }, error) : null,
        h('div', { className: 'tps-modal-actions' }, button('取消', () => setEditor(null), { disabled: busy }),
          h('button', { type: 'submit', disabled: locked, className: 'tps-primary' }, busy ? '保存中…' : '保存仓库源')))) : null,
      confirmation ? h(ctx.dialogs.Modal, { open: true, title: confirmation.kind === 'source' ? '移除仓库源' : confirmation.kind === 'uninstall' ? '卸载插件' : '删除下载包',
        width: 460, className: 'tps-modal', onClose: () => { if (!busy) setConfirmation(null); } },
        h('p', null, confirmation.kind === 'source' ? `移除“${confirmation.item.name}”及其目录缓存？已下载的安装包和已安装插件会保留。` :
          confirmation.kind === 'uninstall' ? `卸载“${confirmation.item.name}” v${confirmation.item.version}？` :
            `删除“${confirmation.item.name}”的本地安装包及下载记录？已安装插件会保留。`),
        confirmation.kind === 'uninstall' ? h('label', { className: 'tps-checkbox' }, h('input', { type: 'checkbox',
          checked: keepData, disabled: busy, onChange: (event) => setKeepData(event.target.checked) }), '保留插件文件数据（身份与文件）') : null,
        error ? h('p', { className: 'tps-inline-error', role: 'alert' }, error) : null,
        h('div', { className: 'tps-modal-actions' }, button('取消', () => setConfirmation(null), { disabled: busy }),
          button(confirmation.kind === 'uninstall' ? '确认卸载' : '确认删除', () => act(async () => {
            let pending = false;
            if (confirmation.kind === 'uninstall') {
              try {
                const result = await ctx.plugins.uninstall(confirmation.item.id, { expectedVersion: confirmation.item.version, preserveData: keepData });
                pending = result.cleanupPending;
              } finally { await refresh(); }
            } else await invoke(confirmation.kind === 'source' ? 'removeSource' : 'deleteDownload',
              confirmation.kind === 'source' ? { id: confirmation.item.id } : { key: confirmation.item.key });
            setConfirmation(null); await refresh(); setNotice(confirmation.kind === 'uninstall'
              ? `插件已卸载${keepData ? '，文件数据已保留' : ''}。${pending ? '剩余程序文件将在后续启动时清理。' : ''}` : '已删除。');
          }), { disabled: locked, className: 'tps-danger' }))) : null,
      installation ? h(ctx.dialogs.Modal, { open: true, title: `${installLabels[installation.preview.action]}插件`,
        width: 590, className: 'tps-modal', mobilePresentation: 'page', onClose: () => { if (!busy) setInstallation(null); } },
        h('h3', null, installation.preview.name),
        h('p', null, `目标版本：v${installation.preview.version}`),
        installation.preview.installedVersion ? h('p', null, `当前版本：v${installation.preview.installedVersion}`) : null,
        installation.preview.skills?.length ? h('p',null,'附带技能 · '+installation.preview.skills.map(skill=>skill.name).join('、')) : null,
        installation.preview.browserOverlay && h('p',{className:'tps-muted'},'将覆盖同名预装插件，卸载后可从插件管理页恢复预装版本。'),
        installation.preview.id === ID ? h('p', { className: 'tps-muted' },
          installation.preview.action !== 'upgrade' ? '此安装包不是更高版本，商店无需更新。' :
          canSelfUpdate ? '确认后由宿主更新并重新加载插件商店，仓库配置和下载记录会保留。' : '请先升级主程序，以使用商店自更新。') :
          installation.preview.action === 'same' ? h('p', null, '此版本已安装，可在“已安装”中启用或管理。') :
          h('label', { className: 'tps-checkbox' }, h('input', { type: 'checkbox', checked: enableAfterInstall,
            disabled: busy, onChange: (event) => setEnableAfterInstall(event.target.checked) }), '安装完成后启用插件'),
        error ? h('p', { className: 'tps-inline-error', role: 'alert' }, error) : null,
        h('div', { className: 'tps-modal-actions' },
          button('关闭', () => setInstallation(null), { disabled: busy }),
          error ? button('重新预览', () => act(() => previewInstall(installation.path, installation.preview)), { disabled: locked }) : null,
          installation.preview.id === ID ? button(busy ? '更新中…' : '更新商店', install,
            { disabled: locked || !canSelfUpdate || installation.preview.action !== 'upgrade', className: 'tps-primary' }) :
          installation.preview.action !== 'same' ? button(busy ? '处理中…' : installLabels[installation.preview.action], install,
            { disabled: locked, className: 'tps-primary' }) : null)) : null,
      selfUpdate ? h(ctx.dialogs.Modal, { open: true, title: '插件商店更新', width: 540, className: 'tps-modal',
        onClose: () => { if (!busy) setSelfUpdate(null); } },
        h('p', null, selfUpdate.installedError || !selfUpdate.currentVersion ? '无法读取商店当前版本，请刷新后重试。' :
          !selfCandidate ? '仓库中未找到插件商店。' : !selfCandidate.compatible ? '仓库中暂无适用于当前平台的商店版本。' :
          selfCanUpdate ? '发现插件商店新版本。' : selfUpdate.partial ? '可用仓库中暂未发现更新。' : '当前插件商店无需更新。'),
        selfUpdate.currentVersion ? h('p', null, `当前版本：v${selfUpdate.currentVersion}`) : null,
        selfCandidate ? h('p', null, `${selfCanUpdate ? '可更新版本' : '仓库版本'}：v${selfCandidate.version}`) : null,
        selfUpdate.partial ? h('p', { className: 'tps-muted' }, '部分仓库未完成检查，可在仓库源中查看详情。') : null,
        selfCanUpdate && !canSelfUpdate ? h('p', { className: 'tps-inline-error' }, '请先升级主程序，以使用商店自更新。') : null,
        h('div', { className: 'tps-modal-actions' }, button('关闭', () => setSelfUpdate(null), { disabled: busy }),
          button('重新检查', () => { setSelfUpdate(null); void start('checkUpdate'); }, { disabled: locked }),
          selfCanUpdate ? button('下载更新', downloadStoreUpdate, { disabled: locked || !canSelfUpdate, className: 'tps-primary' }) : null)) : null,
      guide ? h(ctx.dialogs.Modal, { open: true, title: '管理连接插件',
        width: 610, className: 'tps-modal', mobilePresentation: 'page', onClose: () => setGuide(null) },
          h(R.Fragment, null, h('p', null, `“${guide.plugin.name}”当前${guide.plugin.enabled ? '已启用' : '未启用'}，版本 v${guide.plugin.version}。`),
            h('p', null, '此插件维持当前连接，请在宿主电脑的插件设置中管理。'),
            h('ol', { className: 'tps-steps' }, h('li', null, '打开“设置 → 插件”，找到对应插件。'),
              h('li', null, '使用启用开关更改状态，或点击卸载并确认。'), h('li', null, '返回商店，点击“刷新状态”查看最新结果。'))),
        h('div', { className: 'tps-modal-actions' }, button('完成', () => { setGuide(null); void act(refresh); }))) : null);
  }

  ctx.views.register({ id: `${ID}.view`, title: 'Texura插件商店', container: 'settings-nav',
    scopes: ['global', 'workspace', 'session'], component: Store });
  ctx.commands.register({ id: `${ID}.open`, title: '打开Texura插件商店', run: () => ctx.workbench.openView(`${ID}.view`) });
  return () => releaseStyles?.();
}
