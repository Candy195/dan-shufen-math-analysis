import { isDeepStrictEqual } from 'node:util';

const attachmentDefaults = {
  max_file_mb: 20,
  max_total_mb: 25,
  max_chars_per_doc: 200_000,
  max_chars_total: 150_000,
};

// The launcher supplies the actual local ports, API address and CORS origin.
const networkDefaults = { backend_port: 8001, frontend_port: 3782, public_api_base: '', cors_origins: [] };

// Fresh-workspace values from the bundled DeepTutor 1.7.5 settings. Some
// seeded values differ from the fallbacks for workspaces missing their YAML.
const capabilityDefaults = {
  chat: { temperature: 0.2, max_rounds: 8, stage_budgets: { exploring: 1600, responding: 8000 } },
  solve: { temperature: 0.3, max_tokens: 8192, max_rounds: 12, max_replans: 2 },
  research: { temperature: 0.5, max_tokens: 12000, researching: {
    note_agent_mode: 'auto', tool_timeout: 60, tool_max_retries: 2, paper_search_years_limit: 3,
  } },
  question: { temperature: 0.7, max_tokens: 4096, exploring: {
    max_iterations: 8, tool_summarizer: { enabled: true, max_tokens: 800 },
  } },
  visualize: { temperature: 0.15, max_tokens: 32768 },
  co_writer: { temperature: 0.7, max_tokens: 4096 },
  vision_solver: { temperature: 0.3, max_tokens: 12000 },
  math_animator: { temperature: 0.4, max_tokens: 12000 },
};

// The native WebSocket size limit is calculated before the settings API starts.
export const tutorDefaultEnvironment = {
  ...Object.fromEntries(Object.entries(attachmentDefaults).map(([key, value]) => [`CHAT_ATTACHMENT_${key.toUpperCase()}`, String(value)])),
  DEEPTUTOR_VERSION_CHECK_ENABLED: 'true',
};

export async function applyTutorLearningDefaults(backendURL) {
  async function settings(path, body) {
    const response = await fetch(new URL(`/api/${path}`, backendURL), {
      ...(body === undefined ? {} : {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      }),
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
    return response.json();
  }

  const videoPath = 'settings/video-learning';
  const capabilitiesPath = 'capabilities/settings';
  const jobs = [
    settings('settings/network').then(({ settings: current }) => {
      if (!isDeepStrictEqual(current, networkDefaults)) return settings('settings/network', networkDefaults);
    }),
    settings('settings/chat-starters', { trace_count: 20, ask_hint_enabled: true }),
    settings('settings/chat-attachments', attachmentDefaults),
    // The native memory API fills omitted fields from its own defaults.
    settings('memory/settings', {}),
    settings(videoPath).then(current => settings(videoPath, {
      ...current,
      default_provider: 'youtube',
      youtube: { transcript_provider: 'youtube_transcript_api' },
    })),
    settings('tools').then(({ tools, enabled_optional_tools }) => {
      const defaults = tools.filter(tool => tool.toggleable).map(tool => tool.name).sort();
      if (!isDeepStrictEqual(defaults, [...enabled_optional_tools].sort())) {
        return settings('settings/enabled-tools', { enabled_tools: defaults });
      }
    }),
    settings(capabilitiesPath).then(current => {
      const defaults = { ...capabilityDefaults };
      if (Object.hasOwn(current.math_animator, 'repair_timeout')) {
        defaults.math_animator = { ...defaults.math_animator, repair_timeout: 180 };
      }
      const edits = Object.fromEntries(Object.entries(defaults).filter(([key, value]) => !isDeepStrictEqual(value, current[key])));
      if (Object.keys(edits).length) return settings(capabilitiesPath, edits);
    }),
  ];
  const failures = (await Promise.allSettled(jobs)).filter(result => result.status === 'rejected');
  if (failures.length) throw new AggregateError(failures.map(result => result.reason), '学习设置默认值未全部应用。');
}
