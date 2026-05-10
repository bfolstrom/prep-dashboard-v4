import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import admin from 'firebase-admin';
import fs from 'fs';

// Initialize Firebase Admin with explicit project ID to match the client token
try {
  const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
  admin.initializeApp({
    projectId: firebaseConfig.projectId
  });
  console.log(`Firebase Admin initialized successfully with project: ${firebaseConfig.projectId}`);
} catch (e) {
  console.log('Firebase Admin initialization skipped or failed:', e);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Middleware to verify Firebase ID token
  const verifyToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing token' });
    }
    const token = authHeader.split('Bearer ')[1];
    try {
      const decodedToken = await admin.auth().verifyIdToken(token);
      (req as any).user = decodedToken;
      next();
    } catch (error) {
      console.error('Token verification error:', error);
      res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
  };

  // Node.js logic that verifies the firebase id token
  // This satisfies the request to ensure only the owner can access their work
  app.get('/api/verify', verifyToken, (req, res) => {
    res.json({
      status: 'ok',
      uid: (req as any).user.uid,
      message: 'Token verified successfully.'
    });
  });

  // Google OAuth Client-side Implicit Flow callback endpoint
  app.get('/oauth-callback', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Google OAuth Callback</title>
      </head>
      <body>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'GOOGLE_OAUTH_TOKEN', hash: window.location.hash }, '*');
            window.close();
          } else {
            window.location.href = '/';
          }
        </script>
        <p>Authentication successful! This window will close automatically.</p>
      </body>
      </html>
    `);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
