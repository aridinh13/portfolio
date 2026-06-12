const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname);
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]', 'utf8');
}

function loadUsers() {
  ensureDataDir();
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error('Failed to load users:', err);
    return [];
  }
}

function saveUsers(users) {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function sendJSON(res, statusCode, payload) {
  var body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body, 'utf8')
  });
  res.end(body);
}

function parseJSONBody(req, callback) {
  var body = '';
  req.on('data', function(chunk) { body += chunk; });
  req.on('end', function() {
    try {
      var data = JSON.parse(body || '{}');
      callback(null, data);
    } catch (err) {
      callback(err);
    }
  });
}

function serveStaticFile(req, res) {
  var requestPath = decodeURIComponent(req.url.split('?')[0]);
  if (requestPath === '/') requestPath = '/index.html';
  var filePath = path.normalize(path.join(PUBLIC_DIR, requestPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }

  fs.stat(filePath, function(err, stats) {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not found');
    }

    var ext = path.extname(filePath).toLowerCase();
    var contentTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif'
    };
    var contentType = contentTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
}

function handleRegister(req, res) {
  parseJSONBody(req, function(err, data) {
    if (err) {
      return sendJSON(res, 400, { success: false, message: 'Invalid JSON body.' });
    }

    var name = (data.name || '').trim();
    var username = (data.username || '').trim().toLowerCase();
    var email = (data.email || '').trim().toLowerCase();
    var password = data.password || '';

    if (!name || !username || !email || !password) {
      return sendJSON(res, 400, { success: false, message: 'All fields are required.' });
    }

    var users = loadUsers();
    var existing = users.find(function(user) {
      return user.username === username || user.email === email;
    });
    if (existing) {
      return sendJSON(res, 409, { success: false, message: 'Username or email already exists.' });
    }

    users.push({
      name: name,
      username: username,
      email: email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString()
    });
    saveUsers(users);

    return sendJSON(res, 201, { success: true, message: 'Account created successfully.', user: { name: name, username: username, email: email } });
  });
}

function handleLogin(req, res) {
  parseJSONBody(req, function(err, data) {
    if (err) {
      return sendJSON(res, 400, { success: false, message: 'Invalid JSON body.' });
    }

    var loginId = (data.loginId || '').trim().toLowerCase();
    var password = data.password || '';

    if (!loginId || !password) {
      return sendJSON(res, 400, { success: false, message: 'Username/email and password are required.' });
    }

    var users = loadUsers();
    var user = users.find(function(user) {
      return user.username === loginId || user.email === loginId;
    });
    if (!user) {
      return sendJSON(res, 401, { success: false, message: 'Login failed. Check your username/email and password.' });
    }

    if (user.passwordHash !== hashPassword(password)) {
      return sendJSON(res, 401, { success: false, message: 'Login failed. Check your username/email and password.' });
    }

    return sendJSON(res, 200, { success: true, message: 'Login successful.', user: { name: user.name, username: user.username, email: user.email } });
  });
}

var server = http.createServer(function(req, res) {
  if (req.method === 'POST' && req.url === '/api/register') {
    return handleRegister(req, res);
  }

  if (req.method === 'POST' && req.url === '/api/login') {
    return handleLogin(req, res);
  }

  if (req.method === 'GET' && req.url === '/api/ping') {
    return sendJSON(res, 200, { success: true, message: 'Auth backend is alive.' });
  }

  serveStaticFile(req, res);
});

function startServer(port) {
  server.listen(port, HOST, function() {
    var host = HOST === '0.0.0.0' ? 'localhost' : HOST;
    console.log('Server started at http://' + host + ':' + port);
    console.log('Server is listening on all network interfaces at 0.0.0.0:' + port);
    console.log('POST /api/register and POST /api/login are available for auth.');
  });
}

server.on('error', function(err) {
  if (err.code === 'EADDRINUSE') {
    var usedPort = err.address ? err.port : PORT;
    console.warn('Port ' + usedPort + ' is already in use, trying the next port...');
    startServer((usedPort || PORT) + 1);
  } else {
    console.error('Server failed to start:', err);
    process.exit(1);
  }
});

startServer(PORT);
