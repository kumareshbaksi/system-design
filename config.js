export const host = '127.0.0.1';
export const writerPort = Number(process.env.WRITER_PORT || 3000);
export const readerPort = Number(process.env.READER_PORT || 3001);
export const readerOrigin = `http://${host}:${readerPort}`;
