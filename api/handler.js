import app from '../backend/index.js';

export default function handler(req, res) {
  const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const routePath = requestUrl.searchParams.get('path');

  if (routePath !== null) {
    requestUrl.searchParams.delete('path');
    requestUrl.pathname = `/api/${routePath.replace(/^\/+/, '')}`;
    req.url = `${requestUrl.pathname}${requestUrl.search}`;
  }

  return app(req, res);
}
