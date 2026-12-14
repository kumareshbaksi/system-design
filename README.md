# URL shortener

Two Node.js processes share one MongoDB collection. The writer serves an HTML form and stores each destination under an eight-character short code. The reader looks up the code and redirects the browser. The local MongoDB reader account has the read role.

## Run locally

Use Node.js 22.13 or later and Docker with Compose. Run these commands from the project folder.

```sh
npm ci
docker compose up -d --wait
npm run writer
```

In a second terminal, open the same folder and run:

```sh
npm run reader
```

Open [the form](http://127.0.0.1:3000/), enter an HTTP or HTTPS URL, and click **Create short link**. Open the resulting link on port 3001 to visit the destination.

## Try the services separately

1. Create a link and copy its short URL. Stop the writer with Ctrl+C.
2. Open the short URL again. The reader can still redirect because it fetches the destination directly from MongoDB.
3. Stop the reader. Run `docker compose down`, then start the database and both services again. The same short URL still works because Compose keeps the database in a named volume. The `-v` option deletes that volume, including its links.

## Use another MongoDB

Set `MONGODB_URI` in each service's terminal before starting it. Include the database name in the URI, or set `MONGODB_DB` to select a database explicitly. Give the writer a database user with the readWrite role and the reader a user with the read role. The local Compose setup supplies both users and publishes MongoDB on loopback port 27018. Its example passwords are for this local demo.

The web services listen on 127.0.0.1. To change their ports, set `WRITER_PORT` and `READER_PORT` in both terminals. Keep the reader address stable so previously issued URLs continue to work.
