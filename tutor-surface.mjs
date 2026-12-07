import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, readFile, writeFile } from 'node:fs/promises';
import { createServer, request } from 'node:http';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brotliDecompress, gunzip, inflate } from 'node:zlib';
import { applyTutorLearningDefaults, tutorDefaultEnvironment } from './tutor-learning-defaults.mjs';
import { applyTutorModelDefaults } from './tutor-model-defaults.mjs';

const bundle = fileURLToPath(new URL('./.local-runtime/deeptutor/', import.meta.url));
const mineruDirectory = fileURLToPath(new URL('./.local-runtime/mineru/', import.meta.url));
const ollamaDirectory = fileURLToPath(new URL('./.local-runtime/ollama/', import.meta.url));
const ollamaOrigin = 'http://127.0.0.1:11434';
const runtimeId = '1.7.5-a3bbcc70b-x64';
const release = join(bundle, 'runtimes', runtimeId);
// The bundled workspace uses this shared trace component for every mode.
const traceChunk = '/_next/static/chunks/8794-970c20bbde0cfc18.js';
const skinPrefix = '/__shufendan/';
const removedLearningPage = /^(?:\/learning\/?$|\/learning\/(?:new|books|mastery|practice|reading)(?:\/|$)|\/space\/questions(?:\/|$))/;
const removedResourcePage = /^(?:\/space\/?$|\/space\/journal(?:\/|$))/;
const skinAssets = {
  'theme.css': ['dist/dan-shufen-theme.css', 'text/css; charset=utf-8'],
  'surface.js': ['dist/dan-shufen-surface.js', 'text/javascript; charset=utf-8'],
  'mascot.svg': ['dist/dan-shufen-mascot.svg', 'image/svg+xml'],
  'attachment-preview.html': ['dist/pdf-attachment-preview.html', 'text/html; charset=utf-8'],
  'attachment-preview.mjs': ['dist/pdf-attachment-preview.mjs', 'text/javascript; charset=utf-8'],
  'attachment-preview.css': ['dist/pdf-attachment-preview.css', 'text/css; charset=utf-8'],
};
const previewPdfAsset = /^vendor\/pdfjs\/(?:build\/pdf(?:\.worker)?\.min\.mjs|cmaps\/[\w-]+\.bcmap|standard_fonts\/[\w-]+\.(?:pfb|ttf))$/;

async function loadBrandedTrace() {
  const script = await readFile(join(release, 'web', '.next', traceChunk.slice('/_next/'.length)), 'utf8');
  return script
    .replace('f?.trim()||"DeepTutor"', '"蛋淑芬"')
    .replace('className:"dt-answerer-name",children:x.name', 'className:"dt-answerer-name",children:"蛋淑芬"')
    .replace('orbSpeed:u[k]??1,label:A,duration:C', 'orbSpeed:u[k]??1,label:A.startsWith("蛋淑芬")?A:"蛋淑芬 "+A.replace(/^(?:Open[ \\t-]+)?Deep[ \\t-]*Tutor\\s*/i,""),duration:C');
}

function reply(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function forwardHeaders(req, upstream, browserOrigin) {
  const headers = {
    ...req.headers,
    host: upstream.host,
    'x-forwarded-host': browserOrigin.host,
    'x-forwarded-proto': 'http',
    'x-forwarded-port': browserOrigin.port,
    'accept-encoding': 'identity',
  };
  delete headers.forwarded;
  delete headers['x-forwarded-for'];
  delete headers['proxy-authorization'];
  if (headers['sec-fetch-mode'] === 'navigate' || headers.accept?.includes('text/html')) {
    delete headers['if-none-match'];
    delete headers['if-modified-since'];
  }
  if (headers.cookie) {
    headers.cookie = headers.cookie.split(';').filter(part => !part.trim().startsWith('shufendan_tutor=')).join(';');
  }
  return headers;
}

function requestOptions(req, upstream, browserOrigin) {
  return { hostname: upstream.hostname, port: upstream.port, method: req.method,
    path: req.url, headers: forwardHeaders(req, upstream, browserOrigin) };
}

async function applyInitialAppearance(runtimeHome, backendURL) {
  const marker = join(runtimeHome, '.shufendan-appearance-v1');
  try {
    await access(marker);
    return;
  } catch (error) {
    if (error.code !== 'ENOENT') return;
  }
  try {
    const response = await fetch(new URL('/api/settings/ui', backendURL), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'zh', response_language: 'zh', theme: 'light' }),
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) await writeFile(marker, '\n', { flag: 'wx' });
  } catch {}
}

export async function applyTutorDocumentDefault(runtimeHome, backendURL) {
  const marker = join(runtimeHome, '.shufendan-mineru-v1');
  try {
    await access(marker);
    return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const settings = new URL('/api/settings/document-parsing', backendURL);
  const headers = { 'Content-Type': 'application/json' };
  await Promise.all([
    access(join(mineruDirectory, 'mineru.exe')),
    access(join(mineruDirectory, 'models', 'OpenDataLab', 'MinerU-4_models_onnx', 'manifest.json')),
  ]);

  const updated = await fetch(settings, {
    method: 'PUT', headers, body: JSON.stringify({
      engine: 'mineru', engines: { mineru: {
        mode: 'local', local_cli_path: '', model_version: 'pipeline', enable_formula: true, enable_table: true,
        allow_local_model_download: false,
      } },
    }), signal: AbortSignal.timeout(10000),
  });
  const result = updated.ok && await updated.json();
  if (result?.engine !== 'mineru' || !result.readiness?.mineru?.ready) {
    throw new Error('配套 MinerU 尚未就绪。');
  }
  await writeFile(marker, '\n', { flag: 'wx' }).catch(error => {
    if (error.code !== 'EEXIST') throw error;
  });
}

async function documentSkin(appOrigin) {
  const [script, theme, mascot] = await Promise.all(['surface.js', 'theme.css', 'mascot.svg']
    .map(name => readFile(new URL(skinAssets[name][0], import.meta.url), 'utf8')));
  const icon = `data:image/svg+xml;base64,${Buffer.from(mascot).toString('base64')}`;
  const style = theme.replaceAll(`${skinPrefix}mascot.svg`, icon);
  if (/<\/script[\s/>]/i.test(script) || /<\/style[\s/>]/i.test(style)) throw new Error('蛋淑芬界面资源无效。');
  return `<meta name="shufendan-parent" content="${appOrigin}"><meta name="shufendan-removed-learning" content="${removedLearningPage.source}"><meta name="shufendan-removed-resources" content="${removedResourcePage.source}"><link rel="icon" href="${icon}"><style data-sfd-theme>${style}</style><script>${script}</script>`;
}

const decompressors = { br: brotliDecompress, gzip: gunzip, deflate: inflate };

function relay(req, res, upstream, browserOrigin, appOrigin, skin) {
  const upstreamRequest = request(requestOptions(req, upstream, browserOrigin), response => {
    const headers = { ...response.headers };
    if (headers.location?.startsWith(upstream.origin + '/')) {
      headers.location = headers.location.slice(upstream.origin.length);
    }
    const isDocument = String(headers['content-type']).startsWith('text/html') && response.statusCode === 200;
    if (!isDocument) {
      res.writeHead(response.statusCode, headers);
      response.pipe(res);
      return;
    }

    const chunks = [];
    response.on('data', chunk => chunks.push(chunk));
    response.once('end', () => {
      if (res.destroyed) return;
      const body = Buffer.concat(chunks);
      if (req.method === 'HEAD') {
        delete headers['content-length'];
        delete headers.etag;
        headers['cache-control'] = 'no-store';
        res.writeHead(200, headers).end();
        return;
      }
      const writeDocument = (error, decoded) => {
        if (res.destroyed) return;
        const markup = error ? '' : decoded.toString('utf8');
        const head = /<head\b[^>]*>/i;
        if (!head.test(markup)) return reply(res, 502, '蛋淑芬的界面暂时无法加载，请重试。');
        const customized = markup.replaceAll(traceChunk, traceChunk + '?sfd=2').replace(head, tag => tag + skin);
        delete headers['content-encoding'];
        delete headers['transfer-encoding'];
        delete headers.etag;
        headers['content-length'] = Buffer.byteLength(customized);
        headers['cache-control'] = 'no-store';
        headers['content-security-policy'] = [headers['content-security-policy'], "frame-ancestors 'self' " + appOrigin].filter(Boolean);
        res.writeHead(200, headers).end(customized);
      };
      const encoding = headers['content-encoding'];
      if (!encoding || encoding === 'identity') writeDocument(null, body);
      else if (Object.hasOwn(decompressors, encoding)) decompressors[encoding](body, writeDocument);
      else writeDocument(new Error('Unsupported document encoding'));
    });
    response.on('error', () => res.destroy());
  });
  res.on('close', () => upstreamRequest.destroy());
  upstreamRequest.on('error', () => {
    if (res.headersSent) res.destroy();
    else if (!res.destroyed) reply(res, 502, '蛋淑芬的本地服务暂时无法连接。');
  });
  req.pipe(upstreamRequest);
}

export function createTutorSurface(appOrigin, { dataRoot = process.env.SHUFENDAN_TUTOR_DATA_DIR } = {}) {
  const app = new URL(appOrigin);
  const port = Number(process.env.SHUFENDAN_TUTOR_PORT || Number(app.port) + 1);
  const browserOrigin = new URL(`http://127.0.0.1:${port}`);
  const runtimeHome = dataRoot ? resolve(dataRoot) : join(bundle, 'workspace');
  let server;
  let runtime;
  let startup;
  let skin;
  let brandedTrace;
  let ollama;
  let settingsUpdate = Promise.resolve();
  let shuttingDown = false;
  const sockets = new Set();

  function state() {
    if (runtime?.state.phase === 'ready') return { phase: 'ready', url: browserOrigin.origin };
    if (runtime?.state.phase === 'error') return { phase: 'error', message: '蛋淑芬本地服务未能启动。请重试或重新打开启动窗口。' };
    return { phase: 'starting', step: runtime?.state.step };
  }

  async function handle(req, res) {
    const crossSite = req.headers['sec-fetch-site'] === 'cross-site' &&
      (req.method !== 'GET' || req.headers['sec-fetch-mode'] !== 'navigate');
    if (req.headers.host !== browserOrigin.host || crossSite || !req.url?.startsWith('/') || req.url.startsWith('//')) {
      reply(res, 403, '请从淑芬旦本机页面打开蛋淑芬。');
      return;
    }
    const route = new URL(req.url, browserOrigin).pathname;
    const destination = removedResourcePage.test(route) ? '/space/chat-history' : removedLearningPage.test(route) ? '/chat' : '';
    if (destination && ['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(302, { Location: destination, 'Cache-Control': 'no-store' }).end();
      return;
    }
    if (route === `${skinPrefix}model-defaults`) {
      if (req.method !== 'POST' || req.headers.origin !== browserOrigin.origin) return reply(res, 403, '请从蛋淑芬更新模型。');
      if (runtime?.state.phase !== 'ready') return reply(res, 503, '蛋淑芬正在启动。');
      const headers = req.headers.cookie ? { Cookie: req.headers.cookie } : {};
      settingsUpdate = settingsUpdate.catch(() => {}).then(() => applyTutorModelDefaults(runtimeHome, runtime.state.backendURL, headers));
      await settingsUpdate;
      return reply(res, 204, '');
    }
    if (route.startsWith(skinPrefix)) {
      const name = route.slice(skinPrefix.length);
      const asset = Object.hasOwn(skinAssets, name) ? skinAssets[name] : previewPdfAsset.test(name) && [
        'dist/' + name, name.endsWith('.mjs') ? 'text/javascript; charset=utf-8' : 'application/octet-stream',
      ];
      if (!asset || !['GET', 'HEAD'].includes(req.method)) return reply(res, 404, '页面不存在。');
      const [filename, type] = asset;
      const data = await readFile(new URL(filename, import.meta.url));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (name === 'attachment-preview.html') {
        res.setHeader('Content-Security-Policy', `default-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self' ${appOrigin}`);
      }
      reply(res, 200, req.method === 'HEAD' ? undefined : data, type);
      return;
    }
    if (runtime?.state.phase !== 'ready') return reply(res, 503, '蛋淑芬正在启动。');
    if (route === traceChunk && ['GET', 'HEAD'].includes(req.method)) {
      brandedTrace ??= loadBrandedTrace();
      const content = await brandedTrace.catch(() => null);
      if (content) return reply(res, 200, req.method === 'HEAD' ? undefined : content, 'text/javascript; charset=utf-8');
    }
    relay(req, res, new URL(runtime.state.url), browserOrigin, appOrigin, skin);
  }

  function bindSurface() {
    if (server?.listening) return;
    server = createServer((req, res) => {
      handle(req, res).catch(() => {
        if (!res.headersSent && !res.destroyed) reply(res, 500, '蛋淑芬界面加载失败。');
        else res.destroy();
      });
    });
    server.on('connection', socket => {
      sockets.add(socket);
      socket.once('close', () => sockets.delete(socket));
    });
    server.on('upgrade', (req, socket, initial) => {
      if (req.headers.host !== browserOrigin.host || req.headers.origin !== browserOrigin.origin ||
          !req.url?.startsWith('/') || req.url.startsWith('//') || runtime?.state.phase !== 'ready') return socket.destroy();
      const proxy = request(requestOptions(req, new URL(runtime.state.url), browserOrigin));
      proxy.on('upgrade', (response, upstream, readAhead) => {
        socket.write(`HTTP/1.1 ${response.statusCode} ${response.statusMessage}\r\n`);
        for (let index = 0; index < response.rawHeaders.length; index += 2) {
          socket.write(`${response.rawHeaders[index]}: ${response.rawHeaders[index + 1]}\r\n`);
        }
        socket.write('\r\n');
        if (readAhead.length) socket.write(readAhead);
        if (initial.length) upstream.write(initial);
        socket.pipe(upstream).pipe(socket);
        upstream.on('error', () => socket.destroy());
        socket.once('close', () => upstream.destroy());
      });
      proxy.on('response', response => { response.resume(); socket.destroy(); });
      proxy.on('error', () => socket.destroy());
      socket.once('error', () => proxy.destroy());
      proxy.end();
    });
    server.listen(port, '127.0.0.1');
    return once(server, 'listening');
  }

  async function start() {
    await access(join(release, 'installed.json'));
    skin = await documentSkin(appOrigin);
    const { SourceRuntime } = await import(pathToFileURL(join(bundle, 'package/app/src/runtime.mjs')));
    if (shuttingDown) return;
    await bindSurface();
    if (shuttingDown) return;
    if (!ollama) {
      const executable = join(ollamaDirectory, 'ollama.exe');
      const bundled = await access(executable).then(() => true, () => false);
      if (bundled) {
        const running = await fetch(`${ollamaOrigin}/api/version`, { signal: AbortSignal.timeout(1000) })
          .then(response => response.ok, () => false);
        if (!running && !shuttingDown) {
          const child = spawn(executable, ['serve'], {
            windowsHide: true, stdio: 'ignore',
            env: { ...process.env, OLLAMA_HOST: '127.0.0.1:11434', OLLAMA_MODELS: join(ollamaDirectory, 'models') },
          });
          ollama = child;
          child.once('close', () => { if (ollama === child) ollama = undefined; });
          child.once('error', () => console.error('蛋淑芬未能启动本地 Ollama。'));
        }
      }
    }
    if (shuttingDown) return;
    runtime = new SourceRuntime();
    if (process.platform === 'win32') {
      // Load NumPy before the backend starts serving requests. Its first load
      // through MarkItDown's format discovery can stall the Windows server.
      const spawnRuntime = runtime.group.spawn.bind(runtime.group);
      const bootstrap = fileURLToPath(new URL('./packaging/deeptutor-bootstrap.py', import.meta.url));
      runtime.group.spawn = (command, args, options) => {
        const servesCore = args[0] === '-m' && args[1] === 'deeptutor_cli.main' && args[2] === 'serve';
        return spawnRuntime(command, servesCore ? [bootstrap, ...args.slice(2)] : args, options);
      };
    }
    const existingOrigins = process.env.CORS_ORIGINS;
    const fileKey = process.env.DEEPTUTOR_DESKTOP_FILE_KEY;
    const noProxy = process.env.NO_PROXY;
    const previousPath = process.env.PATH;
    const previousModelscopeCache = process.env.MODELSCOPE_CACHE;
    const previousDefaultEnvironment = Object.keys(tutorDefaultEnvironment).map(key => [key, process.env[key]]);
    process.env.CORS_ORIGINS = [existingOrigins, browserOrigin.origin].filter(Boolean).join(',');
    process.env.DEEPTUTOR_DESKTOP_FILE_KEY ||= randomBytes(32).toString('hex');
    process.env.NO_PROXY = [noProxy, 'localhost', '127.0.0.1', '::1'].filter(Boolean).join(',');
    const bundledMineru = await access(join(mineruDirectory, 'mineru.exe')).then(() => true, () => false);
    if (bundledMineru) {
      process.env.PATH = [mineruDirectory, previousPath].filter(Boolean).join(process.platform === 'win32' ? ';' : ':');
      process.env.MODELSCOPE_CACHE = join(mineruDirectory, 'models');
    }
    Object.assign(process.env, tutorDefaultEnvironment);
    try {
      await runtime.start({
        schemaVersion: 1, mode: 'bundled', runtimeId, runtimeHome,
        sourcePath: join(release, 'core'), webPath: join(release, 'web'),
        pythonPath: join(release, 'python', 'python.exe'), nodePath: join(release, 'node', 'node.exe'),
      }, join(runtimeHome, 'cache'));
    } finally {
      for (const [key, value] of [['CORS_ORIGINS', existingOrigins], ['DEEPTUTOR_DESKTOP_FILE_KEY', fileKey], ['NO_PROXY', noProxy],
        ['PATH', previousPath], ['MODELSCOPE_CACHE', previousModelscopeCache],
        ...previousDefaultEnvironment]) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
    if (runtime.state.phase === 'ready') {
      await Promise.all([
        applyInitialAppearance(runtimeHome, runtime.state.backendURL),
        applyTutorDocumentDefault(runtimeHome, runtime.state.backendURL).catch(error => {
          console.error('蛋淑芬未能启用默认文档解析引擎。', error.message);
        }),
        applyTutorLearningDefaults(runtime.state.backendURL).catch(error => {
          console.error('蛋淑芬未能应用全部学习默认设置。', error.errors?.map(item => item.message).join('；') || error.message);
        }),
        applyTutorModelDefaults(runtimeHome, runtime.state.backendURL).catch(() => {
          console.error('蛋淑芬未能应用默认模型设置。');
        }),
      ]);
    }
    if (runtime.state.phase === 'error') console.error('蛋淑芬运行包启动失败，请检查本地端口和运行环境。');
  }

  return {
    status({ activate = false, retry = false } = {}) {
      if (!startup && activate && !shuttingDown && (!runtime || (runtime.state.phase === 'error' && retry))) {
        startup = start().catch(error => {
          const message = error.code === 'ENOENT' ? '请检查本机是否已安装配套的蛋淑芬运行包。'
            : error.code === 'EADDRINUSE' ? '蛋淑芬的本地端口已被占用，请关闭重复打开的启动窗口后重试。'
              : '蛋淑芬本地服务未能启动。';
          runtime = { state: { phase: 'error', message } };
          console.error(message);
        }).finally(() => { startup = undefined; });
      }
      const result = state();
      if (result.phase === 'error' && runtime.state.message && !runtime.stop) result.message = runtime.state.message;
      return startup ? { phase: 'starting', step: result.step } : result;
    },
    async backend() {
      this.status({ activate: true, retry: true });
      await startup;
      return runtime?.state.phase === 'ready' ? runtime.state.backendURL : null;
    },
    async stop() {
      shuttingDown = true;
      for (const socket of sockets) socket.destroy();
      if (server?.listening) server.close();
      if (runtime?.stop) await runtime.stop();
      await startup;
      ollama?.kill();
    },
  };
}
