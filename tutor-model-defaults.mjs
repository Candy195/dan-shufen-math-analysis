import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const embeddingModel = { id: 'bge-m3', model: 'bge-m3', name: 'BGE-M3', dimension: 1024 };
const embeddingProfile = {
  id: 'shufendan-local-embedding', name: 'Ollama', binding: 'ollama',
  base_url: 'http://127.0.0.1:11434/api/embed', models: [embeddingModel],
};
const searchEndpoints = new Map([
  ['deepseek', 'https://api.deepseek.com/v1/tools/search'],
  ['zhipu', 'https://open.bigmodel.cn/api/paas/v4/web_search'],
  ['perplexity', 'https://api.perplexity.ai'],
]);

function followingSearch(catalog) {
  const llm = catalog.services.llm;
  const profile = llm?.profiles.find(item => item.id === llm.active_profile_id);
  const connection = catalog.connections?.find(item => item.id === profile?.connection_id);
  const provider = profile?.binding?.toLowerCase();
  const endpoint = searchEndpoints.get(provider);
  const apiKey = profile?.api_key || connection?.api_key;
  const modelUrl = profile?.base_url || connection?.base_url;
  if (endpoint && apiKey && URL.canParse(modelUrl) && new URL(modelUrl).origin === new URL(endpoint).origin) {
    return { provider, api_key: apiKey, base_url: endpoint };
  }
  return { provider: 'duckduckgo', api_key: '', base_url: '' };
}

function withProfile(bucket, profile) {
  return [...(bucket?.profiles ?? []).filter(item => item.id !== profile.id), profile];
}

export async function applyTutorModelDefaults(runtimeHome, backendURL, headers = {}) {
  const catalog = JSON.parse(await readFile(join(runtimeHome, 'data/user/settings/model_catalog.json'), 'utf8'));
  const { task, embedding, search } = catalog.services;
  const configuredEmbedding = embedding?.profiles.find(item => item.id === embeddingProfile.id);
  const searchProfile = { id: 'shufendan-language-search', name: '跟随语言模型', ...followingSearch(catalog) };
  const configuredSearch = search?.profiles.find(item => item.id === searchProfile.id);
  const edits = [];

  if (task?.mode !== 'inherit' || task.selection || Object.keys(task.overrides ?? {}).length) {
    edits.push(['task', { ...task, mode: 'inherit', selection: null, overrides: {} }]);
  }
  if (embedding?.active_profile_id !== embeddingProfile.id || embedding.active_model_id !== embeddingModel.id ||
      configuredEmbedding?.binding !== embeddingProfile.binding || configuredEmbedding.base_url !== embeddingProfile.base_url ||
      !configuredEmbedding.models.some(item => item.id === embeddingModel.id && item.model === embeddingModel.model && item.dimension === embeddingModel.dimension)) {
    edits.push(['embedding', { ...embedding, active_profile_id: embeddingProfile.id, active_model_id: embeddingModel.id,
      profiles: withProfile(embedding, embeddingProfile) }]);
  }
  if (search?.active_profile_id !== searchProfile.id || configuredSearch?.provider !== searchProfile.provider ||
      (configuredSearch.api_key || '') !== searchProfile.api_key || (configuredSearch.base_url || '') !== searchProfile.base_url) {
    edits.push(['search', { ...search, active_profile_id: searchProfile.id, profiles: withProfile(search, searchProfile) }]);
  }

  for (const [service, config] of edits) {
    const result = await fetch(new URL('/api/settings/apply/service', backendURL), {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ service, config }), signal: AbortSignal.timeout(7000),
    });
    if (!result.ok) throw new Error(`Default ${service} settings returned HTTP ${result.status}.`);
  }
}
