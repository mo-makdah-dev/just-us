import { expect, it } from 'vitest';
import { io } from 'socket.io-client';
import { createApplication } from '../../apps/server/src/app.js';
import { sqliteStorage } from '../../apps/server/src/storage.js';
import { ROOM_PROTOCOL_VERSION } from '../../packages/protocol/src/index.js';

for (const production of [false, true]) it(`keeps the ${production ? 'production' : 'shared-IP test'} handshake budget`, async () => {
  const origin = 'https://just-us.test';
  const app = await createApplication(sqliteStorage(':memory:'), { origin, production, testHandshakeIpLimit: 120 });
  await new Promise<void>(resolve => app.http.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${(app.http.address() as { port: number }).port}`;
  try {
    const response = await fetch(`${base}/api/session`);
    const cookie = response.headers.get('set-cookie')!.split(';')[0];
    const session = (await response.json()).data;
    for (let attempt = 0; attempt < 61; attempt++) {
      const socket = io(base, { forceNew: true, transports: ['websocket'], extraHeaders: { Cookie: cookie, Origin: origin }, auth: { csrf: session.csrf, protocolVersion: ROOM_PROTOCOL_VERSION }, reconnection: false });
      try {
        const result = await new Promise<string>(resolve => {
          socket.once('session', () => resolve('accepted'));
          socket.once('connect_error', error => resolve(error.message));
          socket.once('sessionError', resolve);
        });
        if (!production || attempt < 60) expect(result).toBe('accepted');
        else expect(result).toMatch(/too fast/);
      } finally { socket.disconnect(); }
    }
  } finally { await app.close(); }
});
