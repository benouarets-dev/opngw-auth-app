#!/usr/bin/env node
// A mock opngw console for development, until the control plane has the connect and sign-in
// confirmation endpoints (docs/sign-in-confirmation.md). It serves the public configuration, trades
// one-time connect codes for app sessions and holds sign-in requests the app can approve or deny.
// Plain HTTP on the local network: only development builds of the app accept that.
//
//   node scripts/mock-console.mjs              # port 8795, or PORT=…
//
// Stage 1c: a new session is pending until the app sends the number the console shows
// (printed here, or GET localhost:8795/mock/pairings).
//
// Same device: POST localhost:8795/mock/handoff (add ?other for a 409) prints the app link.
//
// Keys in the terminal: Enter = new sign-in request, c = new connect code, q = quit. Without a
// terminal: curl -X POST localhost:8795/mock/challenge (or /mock/code), from this machine only.
// No push: open the app (or pull the codes list) and it asks for open requests.

import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';

const PORT = Number(process.env.PORT ?? 8795);
const HOST =
  Object.values(networkInterfaces())
    .flat()
    .find((i) => i && i.family === 'IPv4' && !i.internal)?.address ?? '127.0.0.1';
const ORIGIN = `http://${HOST}:${PORT}`;
const EMAIL = 'person@example.test';

const id = () => randomBytes(12).toString('base64url');
const codes = new Map(); // code -> expires (ms)
// token -> { status: 'pending' | 'active', number, numbers, expires }
const sessions = new Map();

/** A pairing waiting for the app: the number "the console shows" and the three choices. */
function newPairing() {
  const number = randomInt(10, 100);
  const choices = new Set([number]);
  while (choices.size < 3) choices.add(randomInt(10, 100));
  return {
    id: randomUUID(),
    status: 'pending',
    number,
    numbers: [...choices].sort(() => Math.random() - 0.5),
    expires: Date.now() + 10 * 60_000,
  };
}
const challenges = new Map();

function newCode() {
  const code = id();
  codes.set(code, Date.now() + 5 * 60_000);
  const link = `${ORIGIN}/authenticator/connect?code=${code}`;
  console.log(`\nConnect link (5 min): ${link}`);
  // A QR code in the terminal when qrencode is installed (brew install qrencode).
  const qr = spawnSync('qrencode', ['-t', 'ansiutf8', link], { encoding: 'utf8' });
  if (qr.status === 0) console.log(qr.stdout);
  else console.log('(brew install qrencode for a QR code here; or scan the link as a QR code)');
  return { link };
}

function newChallenge() {
  const number = randomInt(10, 100);
  const others = new Set([number]);
  while (others.size < 3) others.add(randomInt(10, 100));
  const challenge = {
    id: randomUUID(),
    status: 'pending',
    surface: 'console',
    account: EMAIL,
    client: { browser: 'Safari 27', os: 'macOS', ip: '198.51.100.7', location: 'Berlin, DE' },
    numbers: [...others].sort(() => Math.random() - 0.5),
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 2 * 60_000).toISOString(),
    number,
  };
  challenges.set(challenge.id, challenge);
  console.log(`\nSign-in request ${challenge.id}: the browser shows ${number}`);
  return { id: challenge.id, number };
}

/**
 * A sign-in in the browser on the phone itself: the challenge gets a handoff code and the link the
 * console's sign-in page would open. `otherDevice` makes the approval come "from elsewhere" (409).
 */
function newHandoff(otherDevice) {
  const { id } = newChallenge();
  const challenge = challenges.get(id);
  challenge.handoff = randomBytes(12).toString('base64url');
  challenge.otherDevice = otherDevice;
  const link = `opngw-auth://approve?${new URLSearchParams({
    origin: ORIGIN,
    challenge: id,
    handoff: challenge.handoff,
  })}`;
  console.log(`Same-device link${otherDevice ? ' (other device: 409)' : ''}: ${link}`);
  return { id, link };
}

const view = ({ number: _number, handoff: _handoff, otherDevice: _other, ...challenge }) => {
  if (challenge.status === 'pending' && Date.parse(challenge.expires_at) < Date.now()) {
    challenge.status = 'expired';
  }
  return challenge;
};

function send(res, status, body) {
  res.writeHead(status, body === undefined ? {} : { 'content-type': 'application/json' });
  res.end(body === undefined ? undefined : JSON.stringify(body));
}

async function json(req) {
  let text = '';
  for await (const chunk of req) text += chunk;
  try {
    return JSON.parse(text || '{}');
  } catch {
    return {};
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, ORIGIN);
  const path = url.pathname;
  console.log(`${req.method} ${path}`);

  if (path === '/.well-known/opngw-configuration') {
    return send(res, 200, {
      version: 1,
      console: ORIGIN,
      platform: null,
      api: ORIGIN,
      registry: null,
      push: { provider: 'none', relay_url: null },
    });
  }
  if (req.method === 'POST' && path === '/api/v1/app/connect') {
    const { code, device_name, client } = await json(req);
    if (!client) return send(res, 400, { error: 'invalid_request', message: 'client is missing' });
    const expires = codes.get(code);
    if (!expires || expires < Date.now()) {
      codes.delete(code);
      return send(res, 400, { error: 'invalid_grant', message: 'The code is unknown or expired.' });
    }
    // A code for the other app is refused without using it up.
    if (client !== 'authenticator') {
      return send(res, 409, { error: 'client_mismatch', message: 'This code is for another app.' });
    }
    codes.delete(code);
    const token = `mock_${id()}`;
    const pairing = newPairing();
    sessions.set(token, pairing);
    console.log(`Connected: ${device_name} (pending). The console shows ${pairing.number}`);
    return send(res, 200, {
      token,
      id: randomUUID(),
      expires_at: new Date(Date.now() + 90 * 86_400_000).toISOString(),
    });
  }

  // Control without a terminal (only from this machine): a new code or sign-in request.
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  if (req.method === 'POST' && local && path === '/mock/code') return send(res, 200, newCode());
  if (req.method === 'POST' && local && path === '/mock/handoff') {
    return send(res, 200, newHandoff(url.searchParams.has('other')));
  }
  if (req.method === 'POST' && local && path === '/mock/challenge') {
    return send(res, 200, newChallenge());
  }
  if (local && path === '/mock/pairings') {
    return send(
      res,
      200,
      [...sessions.values()].filter((p) => p.status === 'pending').map((p) => p.number)
    );
  }

  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  const session = sessions.get(token);
  if (session?.status === 'pending' && session.expires < Date.now()) sessions.delete(token);
  if (!sessions.has(token))
    return send(res, 401, { error: 'unauthenticated', message: 'No session' });

  // A pending session reaches only /me and the pairing (stage 1c).
  if (req.method === 'GET' && path === '/api/v1/app/pairing') {
    const pending = session.status === 'pending';
    return send(res, 200, {
      id: session.id,
      status: session.status,
      client: 'authenticator',
      surface: 'console',
      account: EMAIL,
      numbers: pending ? session.numbers : [],
      expires_at: pending ? new Date(session.expires).toISOString() : null,
    });
  }
  if (req.method === 'DELETE' && path === '/api/v1/app/pairing') {
    if (session.status !== 'pending') {
      return send(res, 409, { error: 'pairing_active', message: 'This device is already active.' });
    }
    sessions.delete(token);
    console.log('Pairing cancelled in the app');
    return send(res, 204);
  }
  if (req.method === 'POST' && path === '/api/v1/app/pairing/confirm') {
    // An already confirmed device gets 'active' again.
    if (session.status !== 'pending') return send(res, 200, { status: session.status });
    const { number } = await json(req);
    if (!Number.isInteger(number)) {
      return send(res, 400, { error: 'bad_request', message: 'number must be an integer' });
    }
    if (number === session.number) {
      session.status = 'active';
      console.log('Pairing confirmed: active');
      return send(res, 200, { status: 'active' });
    }
    // A wrong number ends the pairing and the session.
    sessions.delete(token);
    console.log(`Pairing rejected (answered ${number})`);
    return send(res, 200, { status: 'rejected' });
  }
  if (session.status === 'pending' && path !== '/api/v1/me') {
    return send(res, 403, { error: 'pairing_pending', message: 'Confirm this device first.' });
  }

  if (path === '/api/v1/me') return send(res, 200, { user: { email: EMAIL } });
  if (path === '/api/v1/app/push/config') {
    return send(res, 200, { provider: 'none', relay_url: null, bundle_id: '', events: [] });
  }
  if (path === '/api/v1/app/push') return send(res, 204);
  if (path === '/api/v1/app/session' && req.method === 'DELETE') {
    sessions.delete(token);
    return send(res, 204);
  }
  if (path === '/api/v1/app/mfa/challenges') {
    return send(res, 200, { challenges: [...challenges.values()].reverse().map(view) });
  }
  const match = /^\/api\/v1\/app\/mfa\/challenges\/([0-9a-f-]{36})(\/approve|\/deny)?$/.exec(path);
  const challenge = match && challenges.get(match[1]);
  if (!challenge) return send(res, 404, { error: 'not_found', message: 'Not found' });
  const current = view(challenge);
  if (!match[2]) return send(res, 200, current);
  if (current.status !== 'pending') return send(res, 200, { status: current.status });
  const body = await json(req);
  if (match[2] === '/deny') {
    challenge.status = 'denied';
    console.log(`Denied${body.report ? ' and reported' : ''}`);
    return send(res, 204);
  }
  if (body.handoff !== undefined) {
    // Same device: the handoff code instead of the number; from another network it is refused
    // without denying, and the app asks for the number.
    if (challenge.otherDevice) {
      return send(res, 409, {
        error: 'handoff_not_same_device',
        message: 'This approval does not come from the browser’s device.',
      });
    }
    challenge.status = body.handoff === challenge.handoff ? 'approved' : 'denied';
    console.log(`Answered by handoff: ${challenge.status}`);
    return send(res, 200, { status: challenge.status });
  }
  challenge.status = body.number === challenge.number ? 'approved' : 'denied';
  console.log(`Answered with ${body.number}: ${challenge.status}`);
  return send(res, 200, { status: challenge.status });
}).listen(PORT, '0.0.0.0', () => {
  console.log(`Mock console on ${ORIGIN}`);
  newCode();
  console.log('Enter = new sign-in request, c = new connect code, q = quit');
});

process.stdin.setEncoding('utf8');
process.stdin.on('data', (input) => {
  const key = input.trim();
  if (key === 'q') process.exit(0);
  if (key === 'c') newCode();
  else newChallenge();
});
