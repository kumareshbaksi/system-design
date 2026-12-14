// Runs in mongosh the first time the Compose volume is initialized.
const shortener = db.getSiblingDB('shortener');
shortener.createUser({
  user: 'writer',
  pwd: 'local-writer',
  roles: [{ role: 'readWrite', db: 'shortener' }]
});
shortener.createUser({
  user: 'reader',
  pwd: 'local-reader',
  roles: [{ role: 'read', db: 'shortener' }]
});
