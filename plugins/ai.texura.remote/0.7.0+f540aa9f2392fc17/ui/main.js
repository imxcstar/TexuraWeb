export const uiApiVersion = 2;

const PROVIDER = 'ai.texura.remote.connection';
function directConfiguration(form) {
  const url = form.url.trim(), token = form.token.trim();
  let address;
  try { address = new URL(url); } catch { }
  if (!address || !/^https?:\/\//i.test(url) || address.username || address.password || /[?#\\]/.test(url))
    throw new Error('请输入 HTTP 或 HTTPS 服务地址，地址中不能包含凭据、查询参数或片段。');
  if (token.length < 32 || /[\x00-\x1f\x7f]/.test(token))
    throw new Error('请填写至少 32 个字符的有效访问令牌。');
  return { transport: 'http', url, token, name: form.name.trim() };
}

const emptyForm = () => ({ name: '', url: '', token: '' });
const statusText = value => ({ connected: '已连接', connecting: '连接中', disconnected: '已断开', authenticationRequired: '需要登录', providerUnavailable: '连接功能不可用' }[value] ?? value);

export function activate(ctx) {
  const React = ctx.react, h = React.createElement;
  const web = ctx.client?.runtime === 'browser';
  const mountHint = web ? '点击侧栏工作区旁的 +，选择“远程设备”并浏览目录。' : '点击侧栏的 +，在“添加挂载工作区”中选择此设备。';
  const releaseStyles = ctx.ui.styles.register({ path: 'ui/style.css' });
  function RemoteSettings() {
    const [form, setForm] = React.useState(emptyForm);
    const [editorOpen, setEditorOpen] = React.useState(false), [menu, setMenu] = React.useState(null);
    const [loaded, setLoaded] = React.useState(false);
    const [connections, setConnections] = React.useState([]);
    const [environments, setEnvironments] = React.useState([]);
    const [editing, setEditing] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const inFlight = React.useRef(false);
    const [message, setMessage] = React.useState('');
    const [error, setError] = React.useState('');
    const [removing, setRemoving] = React.useState(null);
    const [stopping, setStopping] = React.useState(null);
    const refresh = async () => {
      const [records, environments] = await Promise.all([ctx.environments.connections(), ctx.environments.list()]);
      setConnections(records.filter(c => c.providerId === PROVIDER));
      setEnvironments(environments);
      setLoaded(true);
    };
    React.useEffect(() => {
      const listener = () => { void refresh().catch(failure => setError(failure.message)); };
      listener();
      window.addEventListener('texura:connections-changed', listener);
      const timer = window.setInterval(listener, 5000);
      return () => { window.removeEventListener('texura:connections-changed', listener); clearInterval(timer); };
    }, []);
    const field = (key, label, type = 'text', placeholder = '') => h('label', { key, className: 'remote-field' }, h('span', null, label),
      h('input', { className: 'input', type, placeholder, value: form[key], maxLength: key === 'name' ? 128 : undefined,
        autoComplete: type === 'password' ? 'new-password' : 'off', autoCapitalize: 'none', spellCheck: false, required: key !== 'name', disabled: busy,
        onChange: e => setForm(current => ({ ...current, [key]: e.target.value })) }));
    const button = (label, action, primary = false, disabled = false, props = {}) => h('button', { type: 'button', ...props, className: `btn btn-${primary ? 'primary' : 'secondary'} ${props.className || ''}`, disabled: busy || disabled, onClick: action }, label);
    const perform = async action => {
      if (inFlight.current) return;
      inFlight.current = true; setBusy(true); setMessage(''); setError('');
      try { await action(); await refresh(); }
      catch (failure) { setError(failure?.message ?? String(failure)); }
      finally { inFlight.current = false; setBusy(false); }
    };
    const editRecord = connection => perform(async () => {
      const { configuration } = await ctx.core.invoke('ai.texura.remote.profile', { operation: 'get', connectionId: connection.id });
      const next = { ...emptyForm(), name: connection.name };
      if (!configuration?.transport || configuration.transport === 'http') next.url = configuration?.url ?? '';
      setEditing(connection.id); setForm(next); setMenu(null); setEditorOpen(true);
    });
    const stopService = async (connection, confirmed = false) => {
      const environment = (await ctx.environments.list()).find(env => env.connectionIds.includes(connection.id));
      if (!environment?.capabilities.includes('server.manage')) throw new Error('远端 CLI 不支持停止服务，请先更新。');
      const result = await ctx.environments.request(environment.id, 'server.shutdown', { confirmRunning: confirmed }, crypto.randomUUID());
      if (result.requiresConfirmation) { setStopping({ connection, activity: result.activity }); return; }
      if (!result.stopping) throw new Error('远端未确认停止服务，请检查连接状态。');
      setStopping(null); window.dispatchEvent(new CustomEvent('texura:connections-changed'));
      setMessage('远端服务已停止，会话数据和连接记录已保留。请在远端重新启动服务后再连接。');
    };
    const connectRecord = async id => {
      await ctx.environments.connect(id);
      setMessage('连接成功。' + mountHint);
    };
    const save = () => perform(async () => {
      const configuration = directConfiguration(form);
      const name = configuration.name || configuration.url;
      let id = editing;
      if (id) await ctx.environments.updateConnection(id, configuration, name);
      else ({ id } = await ctx.environments.createConnection(PROVIDER, name, configuration));
      // Keep this record selected even if connecting fails, so retry never creates a duplicate.
      setEditing(id); setForm(current => ({ ...current, token: '' }));
      await connectRecord(id);
      setEditorOpen(false); setForm(emptyForm()); setEditing('');
    });
    const add = () => { setEditing(''); setForm(emptyForm()); setError(''); setMessage(''); setEditorOpen(true); };
    const menuConnection = connections.find(connection => connection.id === menu);
    const menuAction = action => { setMenu(null); setError(''); return action(); };
    return h('section', { className: 'remote-settings', 'aria-label': '远程工作区设置' },
      h('div', { className: 'remote-hero' }, h('div', { className: 'remote-mark', 'aria-hidden': true }, '↗'),
        h('div', { className: 'remote-hero-copy' }, h('h2', null, '连接远程工作区'), h('p', null, '连接开发设备，在 Texura 中挂载目录并继续远端任务。')),
        button('添加设备', add, true, !loaded)),
      !editorOpen && error && h('div', { className: 'remote-notice remote-error', role: 'alert' }, error),
      message && h('div', { className: 'remote-notice', role: 'status' }, message),
      h('section', { className: 'remote-section' },
        h('div', { className: 'remote-card-heading' }, h('div', null, h('h3', null, '远程设备'), h('p', { className: 'remote-hint', role: 'status' }, loaded ? `${connections.filter(item => item.status === 'connected').length} / ${connections.length} 台设备已连接` : '正在读取设备…'))),
        connections.length ? h('div', { className: 'remote-devices' }, ...connections.map(connection => h('article', { key: connection.id, className: 'remote-device' },
          h('div', { className: 'remote-device-top' }, h('strong', null, connection.name), button('⋯', () => { setError(''); setMenu(connection.id); }, false, false, { className: 'remote-more', 'aria-label': `${connection.name} 更多操作` })),
          h('div', { className: `remote-status remote-status-${connection.status}` }, h('span', { className: 'remote-dot', 'data-online': connection.status === 'connected' }), statusText(connection.status)),
          connection.error && h('p', { className: 'remote-error' }, connection.error),
          h('div', { className: 'remote-actions' }, button(connection.status === 'connected' ? '断开' : connection.status === 'connecting' ? '正在连接…' : '连接', () => perform(async () => {
            if (connection.status === 'connected') await ctx.environments.disconnect(connection.id);
            else await connectRecord(connection.id);
          }), connection.status !== 'connected', ['providerUnavailable', 'connecting'].includes(connection.status))))))
          : h('div', { className: 'remote-empty', role: 'status' }, loaded ? h(React.Fragment, null, h('strong', null, '还没有远程设备'), h('p', null, '填写 Texura 服务地址和访问令牌，连接后即可挂载工作目录。'), button('添加第一台设备', add, true)) : '正在读取设备…')),
      h(ctx.dialogs.Modal, { open: !!menuConnection, title: menuConnection?.name || '设备操作', className: 'remote-dialog', width: 380, mobilePresentation: 'sheet', onClose: () => !busy && setMenu(null) },
        menuConnection && h('div', { className: 'remote-menu' },
          button('编辑', () => editRecord(menuConnection)),
          button('停止远端服务', () => menuAction(() => perform(() => stopService(menuConnection))), false, menuConnection.status !== 'connected' || !environments.some(env => env.connectionIds.includes(menuConnection.id) && env.capabilities.includes('server.manage'))),
          button('删除', () => menuAction(() => setRemoving(menuConnection)), false, false, { className: 'remote-danger' })),
        error && h('div', { className: 'remote-notice remote-error', role: 'alert' }, error)),
      h(ctx.dialogs.Modal, { open: editorOpen, title: editing ? '编辑连接' : '添加远程设备', className: 'remote-dialog', width: 600, mobilePresentation: 'page', onClose: () => { if (!busy) { setEditorOpen(false); setForm(emptyForm()); setError(''); } } },
        error && h('div', { className: 'remote-notice remote-error', role: 'alert' }, error),
      h('div', { className: 'remote-editor' },
        editing && h('p', { className: 'remote-hint' }, '保存修改时请重新填写访问令牌。'),
        h('form', { className: 'remote-form', onSubmit: e => { e.preventDefault(); save(); } },
          field('name', '设备名称', 'text', '例如：开发服务器'),
          field('url', '服务地址', 'url', 'http://192.168.1.10:8731 或 https://server.example.com'),
          field('token', '访问令牌', 'password', '填写服务端生成的令牌'),
          web && h('p', { className: 'remote-hint' }, '连接桌面端时，在该电脑的“设置 → 远程连接”中将“允许的 Web 来源”填为 ', h('code', null, window.location.origin), '。连接独立 CLI 时使用 ', h('code', null, '--allow-origin ' + window.location.origin), '。'),
          h('p', { className: 'remote-hint' }, '连接已启动的 Texura 服务。HTTP 会明文传输令牌和会话内容，请仅在可信网络中使用。'),
          h('div', { className: 'remote-actions' },
            h('button', { type: 'submit', className: 'btn btn-primary', disabled: busy || !form.url.trim() || !form.token.trim() },
              busy ? '正在连接…' : editing ? '更新并连接' : '保存并连接'),
            button('取消', () => { setEditorOpen(false); setForm(emptyForm()); setError(''); }))))),
      h('details', { className: 'remote-details' }, h('summary', null, '工作区与模型说明'), h('p', { className: 'remote-hint' }, mountHint),
      h('p', { className: 'remote-hint' }, '远程会话默认使用当前应用的模型，无需配置远端模型。在聊天框选择模型；断线后远端任务保留，等待当前应用重连继续推理。')),
      h(ctx.dialogs.Modal, { open: !!stopping, className: 'remote-dialog', mobilePresentation: 'sheet', width: 520, title: '停止远端服务？', onClose: () => { if (!busy) setStopping(null); } },
        error && h('div', { className: 'remote-notice remote-error', role: 'alert' }, error),
        h('p', { className: 'remote-hint' }, stopping?.activity?.unknown ? '旧版 CLI 无法可靠确认全部运行状态。继续操作会停止此服务上所有会话、后台任务和终端，包括其他客户端的任务。' : `“${stopping?.connection.name ?? ''}”当前有 ${stopping?.activity?.runs ?? 0} 个活动回合、${stopping?.activity?.tasks ?? 0} 个后台任务和 ${stopping?.activity?.terminals ?? 0} 个终端。继续操作会中断此服务上的全部任务，包括等待模型、审批的回合及其他客户端的任务。`),
        h('p', { className: 'remote-hint' }, '会话历史和连接记录会保留。请在远端重新启动服务后再连接。'),
        h('div', { className: 'modal-actions' }, button('取消', () => setStopping(null)), button('仍然停止服务', () => perform(() => stopService(stopping.connection, true))))),
      h(ctx.dialogs.Modal, { open: !!removing, className: 'remote-dialog', mobilePresentation: 'sheet', width: 520, title: '删除连接记录？', onClose: () => { if (!busy) setRemoving(null); } },
        error && h('div', { className: 'remote-notice remote-error', role: 'alert' }, error),
        h('p', { className: 'remote-hint' }, `将从此设备移除“${removing?.name ?? ''}”的连接记录和关联挂载。远端数据和运行中的任务会保留。`),
        h('div', { className: 'modal-actions' }, button('取消', () => setRemoving(null)), button('删除记录', () => perform(async () => { await ctx.environments.removeConnection(removing.id); await ctx.core.invoke('ai.texura.remote.profile', { operation: 'forget', connectionId: removing.id }); if (editing === removing.id) { setEditing(''); setForm(emptyForm()); } setRemoving(null); }), false, false, { className: 'remote-danger' }))));
  }
  const unregister = ctx.ui.pages.register({ scopes: ['global'], id: 'ai.texura.remote.connections', layout: { host: 'settings.categories' }, title: '远程工作区', component: RemoteSettings });
  return () => { unregister?.(); releaseStyles?.(); };
}
