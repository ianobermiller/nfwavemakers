import { createServer as createSmtpServer } from 'node:net';
import { createServer as createHttpServer } from 'node:http';

// Local-only SMTP capture for the real PocketBase mail client in e2e tests.
const messages = [];
const failures = new Set();
const smtp = createSmtpServer((socket) => {
  socket.setEncoding('utf8');
  let buffer = '';
  let data;
  let to = [];
  socket.write('220 localhost ESMTP test capture\r\n');
  socket.on('data', (chunk) => {
    buffer += chunk;
    while (buffer.includes('\r\n')) {
      const end = buffer.indexOf('\r\n');
      const line = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      if (data !== undefined) {
        if (line !== '.') {
          data += `${line.replace(/^\.\./, '.')}\r\n`;
          continue;
        }
        messages.push({ to, data });
        data = undefined;
        to = [];
        socket.write('250 Accepted\r\n');
      } else if (/^(EHLO|HELO)/i.test(line)) {
        socket.write('250 localhost\r\n');
      } else if (/^RCPT TO:/i.test(line)) {
        const address = line.match(/<([^>]+)>/)?.[1] ?? '';
        if (failures.delete(address)) socket.write('451 Try again later\r\n');
        else {
          to.push(address);
          socket.write('250 OK\r\n');
        }
      } else if (/^DATA$/i.test(line)) {
        data = '';
        socket.write('354 End with a dot\r\n');
      } else if (/^QUIT$/i.test(line)) {
        socket.end('221 Bye\r\n');
      } else {
        if (/^(RSET|MAIL FROM:)/i.test(line)) to = [];
        socket.write('250 OK\r\n');
      }
    }
  });
  socket.on('error', () => socket.destroy());
});

const http = createHttpServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  response.setHeader('Content-Type', 'application/json');
  if (request.method === 'POST' && url.pathname === '/fail-next') {
    failures.add(url.searchParams.get('to'));
    response.end('{}');
    return;
  }
  response.end(
    JSON.stringify(
      messages.filter(
        (message) => !url.searchParams.has('to') || message.to.includes(url.searchParams.get('to')),
      ),
    ),
  );
});
smtp.listen(Number(process.env.SMTP_TEST_PORT), '127.0.0.1');
http.listen(Number(process.env.MAIL_TEST_PORT), '127.0.0.1');
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    smtp.close();
    http.close();
    process.exit(0);
  });
}
