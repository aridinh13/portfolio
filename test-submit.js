const http = require('http');
const querystring = require('querystring');

const postData = querystring.stringify({
  name: 'Local Test User',
  email: 'localtest@example.com',
  message: 'This is a test submission from the local test script.',
  _gotcha: ''
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/test-form',
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => { console.log('Server response:', body); });
});

req.on('error', (e) => { console.error('Problem with request:', e.message); });
req.write(postData);
req.end();

