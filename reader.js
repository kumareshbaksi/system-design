import { createServer } from 'node:http';
import { host, readerPort, readerOrigin } from './config.js';
import { connectLinks } from './database.js';

const { links } = await connectLinks('reader');

createServer(async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method === 'GET' && req.url.split('?')[0] === '/health') {
    res.writeHead(200);
    return res.end('OK');
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Use GET or HEAD to open a link.');
  }
  const match = /^\/([A-Za-z0-9_-]{8})$/.exec(req.url.split('?')[0]);
  try {
    const link = match && await links.findOne({ _id: match[1] });
    if (!link) {
      res.writeHead(404);
      return res.end('Short link not found.');
    }
    res.writeHead(302, { Location: link.destination });
    res.end();
  } catch (error) {
    console.error(error.message);
    res.writeHead(500);
    res.end('Could not open the link.');
  }
}).listen(readerPort, host, () => console.log(`Reader: ${readerOrigin}/`));
