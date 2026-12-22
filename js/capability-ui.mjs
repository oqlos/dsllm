// Capability-schema driven UI model and safe HTML form generator (DSL-004 / PLF-004).
export const UI_SCHEMA = 'oqlos.dsllm.capability-ui/v1';
const SAFE_URI_RE = /^[a-z][a-z0-9+.-]{1,15}:\/\/[a-zA-Z0-9._\/-]+$/;
const FORBIDDEN_SCHEMES = ['javascript:', 'data:', 'vbscript:'];

function escHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildCapabilityUiModel(registrySnapshot) {
  const caps = registrySnapshot?.capabilities;
  if (!Array.isArray(caps) || caps.length === 0) {
    throw new Error('registrySnapshot.capabilities must be non-empty');
  }
  const panels = [];
  for (const cap of [...caps].sort((a, b) => String(a.uri).localeCompare(String(b.uri)))) {
    const uri = String(cap?.uri || '').trim();
    const lower = uri.toLowerCase();
    if (FORBIDDEN_SCHEMES.some(p => lower.startsWith(p)) || !SAFE_URI_RE.test(uri)) {
      throw new Error(`Unsafe or invalid capability URI: ${uri}`);
    }
    const ops = Array.isArray(cap.ops) ? [...new Set(cap.ops.map(String))].sort() : [];
    const bounds = cap.bounds && typeof cap.bounds === 'object' ? cap.bounds : {};
    const fields = Object.entries(bounds)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, rule]) => ({
        name,
        type: rule && typeof rule === 'object' && 'min' in rule && 'max' in rule ? 'number' : 'text',
        min: rule?.min ?? null,
        max: rule?.max ?? null,
      }));
    panels.push({
      uri,
      label: String(cap.label || uri),
      ops,
      fields,
      readonly: ops.length === 0,
    });
  }
  return { schema: UI_SCHEMA, count: panels.length, panels };
}

export function renderCapabilityFormHtml(uiModel) {
  if (!uiModel || uiModel.schema !== UI_SCHEMA || !Array.isArray(uiModel.panels)) {
    throw new Error('Invalid capability UI model');
  }
  return uiModel.panels
    .map(p => {
      const inputs = p.fields
        .map(f => {
          const attrs = f.type === 'number'
            ? `type="number" min="${escHtml(f.min)}" max="${escHtml(f.max)}"`
            : 'type="text"';
          return `<label>${escHtml(f.name)}<input name="${escHtml(f.name)}" ${attrs}></label>`;
        })
        .join('');
      const buttons = p.ops
        .map(op => `<button type="button" data-uri="${escHtml(p.uri)}" data-op="${escHtml(op)}">${escHtml(op)}</button>`)
        .join('');
      return `<section class="dsllm-cap-panel" data-uri="${escHtml(p.uri)}"><h3>${escHtml(p.label)}</h3>${inputs}<div class="dsllm-cap-ops">${buttons}</div></section>`;
    })
    .join('\n');
}
