import { getDocument, GlobalWorkerOptions } from './vendor/pdfjs/build/pdf.min.mjs';

const vendor = new URL('./vendor/pdfjs/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('build/pdf.worker.min.mjs', vendor).href;

const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const canvas = document.querySelector('#page');
const viewport = document.querySelector('#viewport');
const status = document.querySelector('#status');
let pdf;
let number = 1;
let renderTask;
let requestId = 0;

async function render() {
  const id = ++requestId;
  renderTask?.cancel();
  previous.disabled = number <= 1;
  next.disabled = number >= pdf.numPages;
  status.textContent = `第 ${number} / ${pdf.numPages} 页`;
  try {
    const page = await pdf.getPage(number);
    if (id !== requestId) return;
    const original = page.getViewport({ scale: 1 });
    const width = Math.max(1, viewport.clientWidth - 16);
    const scale = Math.min(width / original.width, 2);
    const display = page.getViewport({ scale });
    const pixels = page.getViewport({ scale: scale * Math.min(devicePixelRatio || 1, 2) });
    const nextCanvas = document.createElement('canvas');
    nextCanvas.width = Math.ceil(pixels.width);
    nextCanvas.height = Math.ceil(pixels.height);
    renderTask = page.render({ canvas: nextCanvas, canvasContext: nextCanvas.getContext('2d'), viewport: pixels });
    await renderTask.promise;
    if (id !== requestId) return;
    canvas.width = nextCanvas.width;
    canvas.height = nextCanvas.height;
    canvas.style.width = `${Math.floor(display.width)}px`;
    canvas.style.height = `${Math.floor(display.height)}px`;
    canvas.getContext('2d').drawImage(nextCanvas, 0, 0);
    canvas.hidden = false;
  } catch {
    if (id !== requestId) return;
    canvas.hidden = true;
    status.textContent = '本页加载失败，请换页或下载原试卷。';
  }
}

try {
  const file = new URL(new URLSearchParams(location.search).get('file') || '/', location.origin);
  if (file.origin !== location.origin ||
      !/^\/files\/attachments\/[\w-]+\/[\w-]+\/[^/]+\.pdf$/i.test(file.pathname)) {
    throw new Error('Invalid attachment URL');
  }
  pdf = await getDocument({
    url: file.href,
    cMapUrl: new URL('cmaps/', vendor).href,
    standardFontDataUrl: new URL('standard_fonts/', vendor).href,
    useWasm: false,
    isEvalSupported: false,
    maxImageSize: 12_000_000,
  }).promise;
  previous.addEventListener('click', () => { number--; void render(); });
  next.addEventListener('click', () => { number++; void render(); });
  window.addEventListener('resize', () => void render());
  await render();
} catch {
  status.textContent = 'PDF 预览加载失败，可以下载原试卷查看。';
}
