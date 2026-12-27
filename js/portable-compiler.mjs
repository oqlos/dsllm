// Portable JS ESM mirror of oqlos/dsllm deterministic compiler & decision contract (DSL-001, DSL-002).
export const COMPILER_SCHEMA = 'oqlos.dsllm.portable-plan/v1';
export const DECISION_SCHEMA = 'oqlos.dsllm.decision/v1';

function sortKeysDeep(v) {
  if (Array.isArray(v)) return v.map(sortKeysDeep);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v).sort()) out[k] = sortKeysDeep(v[k]);
    return out;
  }
  return v;
}

export async function canonicalSha256(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(sortKeysDeep(obj)));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

export async function compilePlan(actions, registrySnapshot) {
  if (!Array.isArray(actions) || actions.length < 1 || actions.length > 32) {
    throw new Error('actions must contain 1..32 entries');
  }
  const caps = registrySnapshot?.capabilities;
  if (!Array.isArray(caps) || caps.length === 0) {
    throw new Error('registrySnapshot.capabilities must be non-empty');
  }
  const byUri = new Map(caps.map(c => [String(c.uri), c]));
  const sortedCaps = Array.from(byUri.values()).sort((a, b) => String(a.uri).localeCompare(String(b.uri)));
  const registrySha256 = await canonicalSha256(sortedCaps);

  const steps = [];
  for (const item of actions) {
    const uri = String(item?.uri || '').trim();
    if (!byUri.has(uri)) throw new Error(`URI not in capability registry allowlist: ${uri}`);
    const cap = byUri.get(uri);
    const op = String(item?.op || '').trim();
    if (!Array.isArray(cap.ops) || !cap.ops.includes(op)) {
      throw new Error(`Operation ${op} not allowed for ${uri}`);
    }
    const bounds = cap.bounds || {};
    const cleanParams = {};
    for (const [k, v] of Object.entries(item.params || {}).sort(([a], [b]) => a.localeCompare(b))) {
      if (!(k in bounds)) throw new Error(`Undeclared parameter ${k} for ${uri}`);
      const rule = bounds[k];
      if (rule && typeof rule === 'object' && 'min' in rule && 'max' in rule) {
        if (typeof v !== 'number' || v < rule.min || v > rule.max) {
          throw new Error(`Parameter ${k}=${v} out of bounds [${rule.min}, ${rule.max}]`);
        }
      }
      cleanParams[k] = v;
    }
    steps.push({ uri, op, params: cleanParams });
  }

  const body = { schema: COMPILER_SCHEMA, registry_sha256: registrySha256, count: steps.length, steps };
  return { ...body, plan_sha256: await canonicalSha256(body) };
}

const isUnit = v => typeof v === 'number' && v >= 0 && v <= 1; // false for NaN

function validateRequest(request) {
  const { prompt, choice_ids: ids, registry_sha256: digest, min_confidence: min = 0.5 } = request ?? {};
  if (typeof prompt !== 'string' || !prompt.trim()) throw new TypeError('prompt must be non-empty');
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 64 || new Set(ids).size !== ids.length ||
      !ids.every(id => typeof id === 'string' && id)) {
    throw new TypeError('choice_ids must contain 1..64 unique opaque IDs');
  }
  if (typeof digest !== 'string' || !/^[0-9a-fA-F]{64}$/.test(digest)) {
    throw new TypeError('registry_sha256 must be a 64-hex SHA-256 digest');
  }
  if (!isUnit(min)) throw new RangeError('min_confidence must be in [0, 1]');
  return { ids, digest, min };
}

export function decideWithAllowlist(request, rawResult) {
  const { ids, digest, min } = validateRequest(request);
  const raw = rawResult && typeof rawResult === 'object' ? rawResult : {};
  const valid = isUnit(raw.score);
  const score = valid ? raw.score : 0;
  const answer = (kind, choice_id, reason) => (
    { schema: DECISION_SCHEMA, kind, choice_id, score, registry_sha256: digest, ...(reason && { reason }) });
  if (typeof raw.choice_id !== 'string' || !ids.includes(raw.choice_id)) return answer('noul', null, 'choice_not_in_allowlist');
  if ('registry_sha256' in raw && raw.registry_sha256 !== digest) return answer('noul', null, 'stale_registry');
  if (!valid) return answer('noul', null, 'invalid_score');
  if (score < min) return answer('noul', null, 'below_min_confidence');
  return answer('choice', raw.choice_id);
}
