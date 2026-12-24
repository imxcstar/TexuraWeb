import { formatBytes as bytesLabel } from './format.js';

const errorText = error => error instanceof Error ? error.message : String(error);
// Make invisible/directional characters inspectable instead of letting them reorder a warning.
const visibleText = value => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,
  ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0'));

export function createPackagePreview(ctx, { React, h, Markdown, Icon }) {
  function ScopeSelector({ scope, workspace, disabled, onChange, canInstallToWorkspace = Boolean(workspace) }) {
    const name = React.useId();
    return h('fieldset', { className: 'skills-scope-field skills-preview-scope', disabled },
      h('legend', null, '安装范围'),
      h('div', { className: 'skills-scope-options' }, [
        ['workspace', '当前工作区', '仅在当前工作区中使用', 'folder'],
        ['global', '全局', '当前用户的所有工作区均可使用', 'globe']
      ].map(([value, title, description, icon]) => h('label', { key: value, className: 'skills-scope-option',
        'data-selected': scope === value, 'data-disabled': value === 'workspace' && !canInstallToWorkspace },
        h('input', { type: 'radio', name, value, checked: scope === value, 'aria-label': title,
          disabled: disabled || value === 'workspace' && !canInstallToWorkspace, onChange: () => onChange(value) }),
        h(Icon, { name: icon, size: 20 }),
        h('span', { className: 'skills-scope-copy' }, h('strong', null, title), h('small', null, description)),
        h('span', { className: 'skills-scope-check' }, scope === value ? '✓' : '')))),
      !canInstallToWorkspace ? h('p', { className: 'skills-field-hint' }, '当前没有可用工作区，请切换到工作区会话后安装；也可直接安装到全局。') : null);
  }

  function PackagePreview({ preview, scope, workspace, busy, scopeLoading = false, onScopeChange, readResource }) {
    const [tab, setTab] = React.useState('overview');
    const [selected, setSelected] = React.useState('');
    const [filter, setFilter] = React.useState('');
    const [resource, setResource] = React.useState(null);
    const [resourceError, setResourceError] = React.useState('');
    const [reading, setReading] = React.useState(false);
    const [safetyLimit, setSafetyLimit] = React.useState(20);
    const reader = React.useRef(readResource);
    reader.current = readResource;
    const resources = preview.resources ?? [];
    const safety = preview.safety;
    const findings = safety?.findings ?? [];
    const levels = { high: '重点关注', medium: '请留意', low: '参考信息' };
    React.useEffect(() => {
      setTab('overview'); setFilter(''); setSafetyLimit(20);
      setSelected(resources.find(file => file.path !== 'SKILL.md')?.path ?? resources[0]?.path ?? '');
      setResource(null); setResourceError('');
    }, [preview.packageHash]);
    React.useEffect(() => {
      let alive = true;
      if (tab !== 'resources' || !selected || busy) return () => { alive = false; };
      setReading(true); setResource(null); setResourceError('');
      Promise.resolve().then(() => reader.current(selected)).then(result => { if (alive) setResource(result); })
        .catch(error => { if (alive) setResourceError(errorText(error)); })
        .finally(() => { if (alive) setReading(false); });
      return () => { alive = false; };
    }, [preview.packageHash, selected, tab, busy]);
    const openFinding = finding => {
      if (finding.section === '技能描述' || finding.section.startsWith('技能指令')) { setTab('overview'); return; }
      setFilter(''); setSelected(finding.path); setTab('resources');
    };
    const visibleResources = resources.filter(file => !filter.trim() || file.path.toLowerCase().includes(filter.trim().toLowerCase()) ||
      visibleText(file.path).toLowerCase().includes(filter.trim().toLowerCase()));
    return h('div', { className: 'skills-package-preview' },
      h('section', { className: 'skills-package-heading', 'aria-label': '技能包信息' },
        h('strong', null, preview.name),
        h('span', null, [preview.sourceName, preview.revision, preview.fileCount + ' 个文件', bytesLabel(preview.bytes)].filter(Boolean).join(' · '))),
      h(ScopeSelector, { scope, workspace, disabled: busy || scopeLoading, onChange: onScopeChange,
        canInstallToWorkspace: Boolean(workspace) && preview.canInstallToWorkspace !== false }),
      h('div', { className: 'skills-install-path', 'aria-live': 'polite' }, h(Icon, { name: 'folder' }),
        h('div', null, h('span', null, scope === 'workspace' ? '工作区安装位置' : '全局安装位置'),
          h('code', null, scopeLoading ? '正在更新安装位置…' : preview.scope !== scope ? '安装范围尚未更新，请重新选择。' : preview.path))),
      h('div', { className: 'skills-package-tabs', role: 'tablist', 'aria-label': '技能包内容' },
        [['overview', '说明'], ['resources', '资源', resources.length], ['safety', '安全提示', findings.length]].map(([value, label, count]) =>
          h('button', { key: value, type: 'button', role: 'tab', disabled: busy, 'aria-selected': tab === value,
            onClick: () => setTab(value) }, label, count !== undefined ? h('span', { className: findings.length && value === 'safety' ? 'skills-keyword-count' : '' }, count) : null))),
      h('section', { className: 'skills-package-panel', role: 'tabpanel',
        'aria-label': tab === 'overview' ? '技能说明' : tab === 'resources' ? '技能资源' : '静态规则安全提示' },
        tab === 'overview' ? h('div', { className: 'skills-package-overview' },
          h('section', null, h('h4', null, '用途说明'), h(Markdown, { text: preview.description })),
          preview.compatibility ? h('p', null, '兼容性：' + preview.compatibility) : null,
          preview.license ? h('p', null, '许可证：' + preview.license) : null,
          preview.verification ? h('details', { className: 'skills-package-verification' },
            h('summary', null, h(Icon, { name: 'shield' }), 'Ed25519 签名与内容指纹已通过'),
            h('div', null,
              h('p', null, preview.verification.canonicalName + ' · ' + preview.verification.version),
              h('p', null, '签发方：' + preview.verification.issuer + ' · 密钥：' + preview.verification.keyId),
              h('code', null, 'SHA-256: ' + preview.verification.contentHash),
              h('p', null, '签名确认来源与完整性，不代表技能没有风险。'))) : null,
          h('section', null, h('h4', null, '完整技能指令'), preview.body ? h(Markdown, { text: preview.body }) :
            h('p', { className: 'skills-muted' }, '没有额外指令正文。'))) :
        tab === 'resources' ? h('div', { className: 'skills-package-resources' },
          h('div', { className: 'skills-package-resource-list' },
            h('input', { type: 'search', placeholder: '筛选资源文件', 'aria-label': '筛选资源文件',
              value: filter, onChange: event => setFilter(event.target.value) }),
            h('div', { className: 'skills-package-files' }, visibleResources.map(file =>
              h('button', { key: file.path, type: 'button', className: selected === file.path ? 'selected' : '',
                title: visibleText(file.path), onClick: () => setSelected(file.path) },
                h('span', null, visibleText(file.path)), h('small', null, bytesLabel(file.bytes)))),
              !visibleResources.length ? h('p', { className: 'skills-empty' }, '没有匹配的资源文件。') : null)),
          h('div', { className: 'skills-package-resource-view' },
            h('div', { className: 'skills-package-resource-title' }, h('strong', null, visibleText(selected) || '选择资源'),
              resource ? h('small', null, bytesLabel(resource.bytes) + (resource.encoding ? ' · ' + resource.encoding : '')) : null),
            reading ? h('p', { className: 'skills-resource-message', role: 'status' }, '正在读取资源…') : null,
            resourceError ? h('p', { className: 'skills-resource-message skills-source-error', role: 'alert' }, resourceError) : null,
            resource?.binary ? h('p', { className: 'skills-resource-message' }, '二进制或未识别编码的资源，仅显示文件信息，不执行文件。') : null,
            resource?.truncated ? h('p', { className: 'skills-resource-message' }, '内容较大，预览仅显示开头 256 KiB。') : null,
            resource?.content !== null && resource?.content !== undefined ? h('pre', { className: 'skills-package-resource-code' }, resource.content || '（空文件）') : null,
            !selected ? h('p', { className: 'skills-resource-message' }, '此技能没有可预览的资源。') : null)) :
          h('div', { className: 'skills-keyword-report' },
            h('div', { className: 'skills-keyword-notice' }, h(Icon, { name: 'shield' }),
              h('p', null, '按代码调用、参数、配置和行为组合提供静态提示，可能误报或漏报。不执行代码、不影响安装，无需额外勾选确认。')),
            h('div', { className: 'skills-keyword-summary' },
              h('strong', null, (safety?.totalFindings ?? findings.length) > findings.length ?
                '检测到 ' + safety.totalFindings + ' 条提示，优先展示 ' + findings.length + ' 条' :
                findings.length ? '发现 ' + findings.length + ' 条规则提示' : '未发现静态规则命中'),
              h('span', null, '描述、指令、代码资源和资源路径 · ' + (safety?.scannedFiles ?? 0) + ' 个文本文件 · ' +
                (safety?.ruleCount ?? 0) + ' 条行为规则 · 规则集 ' + (safety?.libraryVersion ?? '未知'))),
            !safety || safety.status !== 'completed' ? h('p', { className: 'skills-keyword-coverage' }, '本次检测未完整覆盖全部内容，仍可继续安装。') : null,
            (safety?.notes ?? []).length ? h('ul', { className: 'skills-keyword-notes' }, safety.notes.map((note, index) => h('li', { key: index }, note))) : null,
            findings.slice(0, safetyLimit).map((finding, index) => {
              const excerpt = visibleText(finding.excerpt);
              const keyword = visibleText(finding.matchedText ?? finding.keyword);
              const offset = excerpt.toLowerCase().indexOf(keyword.toLowerCase());
              return h('article', { className: 'skills-keyword-finding', key: finding.ruleId + finding.path + index, 'data-level': finding.level },
                h('div', { className: 'skills-keyword-title' }, h('strong', null, finding.title),
                  h('span', null, levels[finding.level] ?? '请留意')),
                h('p', null, finding.description),
                h('button', { type: 'button', onClick: () => openFinding(finding) },
                  finding.section + ' · ' + visibleText(finding.path) + ':' + finding.line),
                h('small', null, '依据：' + (finding.evidence ? visibleText(finding.evidence) :
                  (finding.keywords ?? [finding.keyword]).map(visibleText).join('、'))),
                h('pre', null, offset >= 0 ? h(React.Fragment, null, excerpt.slice(0, offset),
                  h('mark', null, excerpt.slice(offset, offset + keyword.length)), excerpt.slice(offset + keyword.length)) : excerpt));
            }),
            findings.length > safetyLimit ? h('button', { type: 'button', className: 'skills-show-more-findings',
              onClick: () => setSafetyLimit(findings.length) }, '展开全部 ' + findings.length + ' 条提示') : null,
            !findings.length ? h('p', { className: 'skills-muted' }, '未命中不等于安全，请结合完整指令和资源自行判断。') : null)));
  }
  return { PackagePreview, ScopeSelector };
}
