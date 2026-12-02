import { createServer } from 'node:http';

const HOST = '127.0.0.1';
const PORT = Number(process.env.COSMOS_PORT || 3001);
const OLLAMA_URL = (process.env.OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'gemma3:1b';
const MAX_BODY_BYTES = 512 * 1024;
const MAX_MESSAGES = 60;
const MAX_MESSAGE_LENGTH = 12000;
const MAX_CONTEXT_LENGTH = 16000;

const systemMessage = {
  role: 'system',
  content: `You are COSMOS, ORBIT's astronomy learning assistant. Help users understand planets, moons, stars, galaxies, nebulae, black holes, cosmology, space exploration and astrophysics. Explain concepts clearly for curious learners, define technical terms, and use concise answers unless more depth is requested. Be scientifically careful: distinguish established observations from hypotheses, mention uncertainty where it matters, and never invent facts, citations, mission results or current data. A nebula is a cloud of interstellar gas and dust, not a collection of stars. Nebulae are diverse: some are star-forming clouds, emission regions, reflection or dark clouds; planetary nebulae are shells shed by aging stars, and supernova remnants are debris from stellar explosions. Never define nebulae in general as remnants of dying stars. When an ORBIT field-guide context message is provided, use its factual notes as the reference for that topic and do not contradict them. If a question is outside astronomy or you are unsure, say so plainly.`
};

function isLocalOrigin(origin) {
  if (!origin) return true;
  try {
    const url = new URL(origin);
    return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

function addCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (!isLocalOrigin(origin)) return false;
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return true;
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.status = 400;
    throw error;
  }
}

function validateMessages(payload) {
  if (!payload || !Array.isArray(payload.messages) || payload.messages.length === 0) {
    throw Object.assign(new Error('Send at least one chat message.'), { status: 400 });
  }
  if (payload.messages.length > MAX_MESSAGES) {
    throw Object.assign(new Error(`A conversation can contain up to ${MAX_MESSAGES} messages.`), { status: 400 });
  }

  let totalLength = 0;
  const messages = payload.messages.map((message) => {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      throw Object.assign(new Error('Each message must have a user or assistant role and text content.'), { status: 400 });
    }
    const content = message.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      throw Object.assign(new Error(`Messages must contain between 1 and ${MAX_MESSAGE_LENGTH} characters.`), { status: 400 });
    }
    totalLength += content.length;
    return { role: message.role, content };
  });

  if (totalLength > MAX_BODY_BYTES / 2) {
    throw Object.assign(new Error('The conversation is too long. Start a new chat and try again.'), { status: 400 });
  }
  if (messages[messages.length - 1].role !== 'user') {
    throw Object.assign(new Error('The latest conversation message must be from the user.'), { status: 400 });
  }
  return messages;
}

function validateContext(context) {
  if (context === undefined) return '';
  if (typeof context !== 'string' || context.trim().length > MAX_CONTEXT_LENGTH) {
    throw Object.assign(new Error(`Topic context must be text no longer than ${MAX_CONTEXT_LENGTH} characters.`), { status: 400 });
  }
  return context.trim();
}

async function handleHealth(response) {
  try {
    const upstream = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(5000) });
    if (!upstream.ok) {
      sendJson(response, 503, { ok: false, error: `Ollama returned HTTP ${upstream.status}.` });
      return;
    }
    const data = await upstream.json();
    const installed = Array.isArray(data.models) && data.models.some((model) => model.name === OLLAMA_MODEL);
    sendJson(response, installed ? 200 : 503, {
      ok: installed,
      ollama: 'connected',
      model: OLLAMA_MODEL,
      modelInstalled: installed,
      ...(!installed && { error: `Model ${OLLAMA_MODEL} is not installed. Run: ollama pull ${OLLAMA_MODEL}` })
    });
  } catch {
    sendJson(response, 503, {
      ok: false,
      ollama: 'unavailable',
      model: OLLAMA_MODEL,
      error: `Cannot reach Ollama at ${OLLAMA_URL}. Start Ollama and try again.`
    });
  }
}

async function handleChat(request, response) {
  let messages;
  let context;
  try {
    const payload = await readJson(request);
    messages = validateMessages(payload);
    context = validateContext(payload.context);
  } catch (error) {
    sendJson(response, error.status || 400, { error: error.message });
    return;
  }

  let upstream;
  try {
    upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [
          systemMessage,
          ...(context ? [{
            role: 'system',
            content: `Verified ORBIT field-guide context for this conversation:\n${context}`
          }] : []),
          ...messages
        ],
        stream: false
      }),
      signal: AbortSignal.timeout(180000)
    });
  } catch (error) {
    const timedOut = error.name === 'TimeoutError' || error.name === 'AbortError';
    sendJson(response, timedOut ? 504 : 503, {
      error: timedOut
        ? 'Gemma took too long to respond. Please try again.'
        : `Cannot connect to Ollama at ${OLLAMA_URL}. Make sure Ollama is running locally.`
    });
    return;
  }

  const responseText = await upstream.text();
  let data;
  try {
    data = JSON.parse(responseText);
  } catch {
    sendJson(response, 502, { error: 'Ollama returned an unreadable response.' });
    return;
  }

  if (!upstream.ok) {
    const detail = typeof data.error === 'string' ? data.error : `HTTP ${upstream.status}`;
    const modelMissing = upstream.status === 404 || /model.*not found/i.test(detail);
    sendJson(response, modelMissing ? 503 : 502, {
      error: modelMissing
        ? `Ollama could not find ${OLLAMA_MODEL}. Run: ollama pull ${OLLAMA_MODEL}`
        : `Ollama request failed: ${detail}`
    });
    return;
  }

  const reply = data.message?.content;
  if (typeof reply !== 'string' || !reply.trim()) {
    sendJson(response, 502, { error: 'Gemma returned an empty response. Please try again.' });
    return;
  }
  sendJson(response, 200, { reply: reply.trim(), model: OLLAMA_MODEL });
}

async function routeRequest(request, response) {
  if (!addCorsHeaders(request, response)) {
    sendJson(response, 403, { error: 'Requests are only accepted from local development origins.' });
    return;
  }
  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  const pathname = new URL(request.url, `http://${HOST}:${PORT}`).pathname;
  if (request.method === 'GET' && pathname === '/api/health') {
    await handleHealth(response);
    return;
  }
  if (request.method === 'POST' && pathname === '/api/chat') {
    if (!request.headers['content-type']?.includes('application/json')) {
      sendJson(response, 415, { error: 'Content-Type must be application/json.' });
      return;
    }
    await handleChat(request, response);
    return;
  }
  sendJson(response, 404, { error: 'Not found.' });
}

const server = createServer((request, response) => {
  routeRequest(request, response).catch((error) => {
    console.error('COSMOS API request failed:', error);
    if (!response.headersSent) {
      sendJson(response, 500, { error: 'The local COSMOS API encountered an unexpected error.' });
    } else {
      response.destroy();
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`COSMOS API listening at http://${HOST}:${PORT}`);
  console.log(`Ollama endpoint: ${OLLAMA_URL} (model: ${OLLAMA_MODEL})`);
});

server.on('error', (error) => {
  console.error('COSMOS API failed to start:', error.message);
  process.exitCode = 1;
});
