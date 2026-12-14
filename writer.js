import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { MongoServerError } from 'mongodb';
import { host, readerOrigin, writerPort } from './config.js';
import { connectLinks } from './database.js';

const { links } = await connectLinks('writer');
const form = readFileSync(new URL('./index.html', import.meta.url));

async function saveLink(destination) {
  for (;;) {
    const code = randomBytes(6).toString('base64url');
    try {
      await links.insertOne({ _id: code, destination });
      return code;
    } catch (error) {
      // MongoDB enforces unique short codes through its built-in _id index.
      if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
    }
  }
}

function send(res, status, body, type = 'text/plain') {
  res.writeHead(status, { 'Content-Type': type + '; charset=utf-8' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  try {
    const path = req.url.split('?')[0];
    if (path === '/' && req.method === 'GET') return send(res, 200, form, 'text/html');
    if (path !== '/links') return send(res, 404, 'Page not found.');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(res, 405, 'Use POST to create a link.');
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') {
      return send(res, 415, 'Submit a URL-encoded form.');
    }

    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 32 * 1024) return send(res, 413, 'The submitted URL is too long.');
      chunks.push(chunk);
    }
    const input = new URLSearchParams(Buffer.concat(chunks).toString()).get('url')?.trim();
    if (!input || !/^https?:\/\//i.test(input) || !URL.canParse(input)) {
      return send(res, 400, 'Enter a valid URL starting with http:// or https://.');
    }
    const code = await saveLink(new URL(input).href);
    const shortUrl = `${readerOrigin}/${code}`;
    res.setHeader('Location', shortUrl);
    send(res, 201, `<!doctype html><html lang="en"><meta charset="utf-8">
      <title>Short link</title><h1>Your short link</h1>
      <p><a href="${shortUrl}">${shortUrl}</a></p><a href="/">Create another link</a></html>`, 'text/html');
  } catch (error) {
    console.error(error.message);
    if (!res.headersSent) send(res, 500, 'Could not create the link.');
  }
});
server.listen(writerPort, host, () => console.log(`Writer: http://${host}:${writerPort}/`));
