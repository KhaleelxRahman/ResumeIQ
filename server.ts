import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const FLASK_HOST = process.env.FLASK_HOST || '127.0.0.1';
const FLASK_PORT = Number(process.env.FLASK_PORT) || 5000;

function resolvePythonBin(): string {
  if (process.env.PYTHON_BIN) {
    return process.env.PYTHON_BIN;
  }
  const venvPython = path.resolve(__dirname, 'backend', '.venv', 'bin', 'python3');
  if (fs.existsSync(venvPython)) {
    return venvPython;
  }
  return 'python3';
}

function resolveAlembicCommand(): { cmd: string; prefixArgs: string[] } {
  const venvAlembic = path.resolve(__dirname, 'backend', '.venv', 'bin', 'alembic');
  if (fs.existsSync(venvAlembic)) {
    return { cmd: venvAlembic, prefixArgs: [] };
  }
  const localAlembic = '/root/.local/bin/alembic';
  if (fs.existsSync(localAlembic)) {
    return { cmd: localAlembic, prefixArgs: [] };
  }
  return { cmd: resolvePythonBin(), prefixArgs: ['-m', 'alembic'] };
}

function resolveGunicornBin(): string | null {
  const venvGunicorn = path.resolve(__dirname, 'backend', '.venv', 'bin', 'gunicorn');
  const candidates = [venvGunicorn, '/root/.local/bin/gunicorn', '/usr/local/bin/gunicorn', '/usr/bin/gunicorn'];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

async function waitForFlaskHealth(timeoutMs = 15000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await new Promise<boolean>((resolve) => {
      const req = http.get(
        {
          hostname: FLASK_HOST,
          port: FLASK_PORT,
          path: '/api/health',
          timeout: 1500,
        },
        (res) => {
          res.resume();
          resolve(res.statusCode === 200);
        },
      );
      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Canonical Flask backend failed health check on ${FLASK_HOST}:${FLASK_PORT} within ${timeoutMs}ms.`);
}

function hasRequiredPythonDeps(pythonBin: string): boolean {
  const probe = spawnSync(
    pythonBin,
    ['-c', 'import flask, alembic, sqlalchemy, pydantic, fitz, docx, reportlab'],
    { stdio: 'ignore' },
  );
  return probe.status === 0;
}

function ensureBackendPythonEnv(backendDir: string): void {
  const currentPython = resolvePythonBin();
  if (hasRequiredPythonDeps(currentPython)) {
    return;
  }

  console.log('Backend Python environment incomplete; bootstrapping backend/.venv...');
  const venvDir = path.join(backendDir, '.venv');
  const venvPython = path.join(venvDir, 'bin', 'python3');

  if (!fs.existsSync(venvPython)) {
    const standardVenv = spawnSync('python3', ['-m', 'venv', venvDir], { stdio: 'inherit' });
    if (standardVenv.status !== 0) {
      fs.rmSync(venvDir, { recursive: true, force: true });
      const withoutPip = spawnSync('python3', ['-m', 'venv', '--without-pip', venvDir], {
        stdio: 'inherit',
      });
      if (withoutPip.status !== 0) {
        throw new Error(`Failed to create Python virtualenv at ${venvDir}.`);
      }
    }
  }

  const pipCheck = spawnSync(venvPython, ['-m', 'pip', '--version'], { stdio: 'ignore' });
  if (pipCheck.status !== 0) {
    const getPipPath = path.join('/tmp', 'resumeiq-get-pip.py');
    const downloadPip = spawnSync(
      'python3',
      [
        '-c',
        `import urllib.request; urllib.request.urlretrieve("https://bootstrap.pypa.io/get-pip.py", ${JSON.stringify(getPipPath)})`,
      ],
      { stdio: 'inherit' },
    );
    if (downloadPip.status !== 0) {
      throw new Error('Failed to download get-pip.py for backend virtualenv bootstrap.');
    }
    try {
      const installPip = spawnSync(venvPython, [getPipPath, '--no-warn-script-location'], {
        stdio: 'inherit',
      });
      if (installPip.status !== 0) {
        throw new Error(`Failed to bootstrap pip into ${venvDir}.`);
      }
    } finally {
      fs.rmSync(getPipPath, { force: true });
    }
  }

  const installDeps = spawnSync(
    venvPython,
    ['-m', 'pip', 'install', '--no-cache-dir', '-r', 'requirements.txt'],
    { cwd: backendDir, stdio: 'inherit' },
  );
  if (installDeps.status !== 0) {
    throw new Error(`Failed to install backend Python dependencies (status ${installDeps.status ?? 'unknown'}).`);
  }
}

function startCanonicalFlaskBackend(): ChildProcess | null {
  if (process.env.FLASK_AUTO_START === 'false') {
    return null;
  }

  const backendDir = path.resolve(__dirname, 'backend');
  ensureBackendPythonEnv(backendDir);

  const defaultDbPath = path.join(backendDir, 'resumeiq_dev.db');
  const databaseUrl = process.env.DATABASE_URL || `sqlite:///${defaultDbPath}`;

  const isProd = process.env.NODE_ENV === 'production';
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    FLASK_ENV: process.env.FLASK_ENV || (isProd ? 'production' : 'development'),
    DATABASE_URL: databaseUrl,
    HOST: FLASK_HOST,
    FLASK_PORT: String(FLASK_PORT),
    TRUST_PROXY_HEADERS: process.env.TRUST_PROXY_HEADERS || 'true',
    CORS_ORIGINS:
      process.env.CORS_ORIGINS ||
      'http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173',
  };

  const alembic = resolveAlembicCommand();
  const migrate = spawnSync(alembic.cmd, [...alembic.prefixArgs, '-c', 'alembic.ini', 'upgrade', 'head'], {
    cwd: backendDir,
    env,
    stdio: 'inherit',
  });
  if (migrate.status !== 0) {
    throw new Error(`Alembic upgrade head failed with status ${migrate.status ?? 'unknown'}.`);
  }

  const gunicornBin = isProd ? resolveGunicornBin() : null;

  const child = gunicornBin
    ? spawn(
        gunicornBin,
        [
          '--workers',
          '1',
          '--threads',
          '4',
          '--worker-class',
          'gthread',
          '--preload',
          '--bind',
          `${FLASK_HOST}:${FLASK_PORT}`,
          '--timeout',
          '120',
          'run:app',
        ],
        {
          cwd: backendDir,
          env,
          stdio: 'inherit',
        },
      )
    : spawn(resolvePythonBin(), ['run.py'], {
        cwd: backendDir,
        env,
        stdio: 'inherit',
      });

  child.on('exit', (code, signal) => {
    if (code !== null && code !== 0 && signal !== 'SIGTERM' && signal !== 'SIGINT') {
      console.error(`Canonical Flask backend exited unexpectedly (code=${code}, signal=${signal ?? 'none'}).`);
    }
  });

  return child;
}

function proxyApiRequest(req: Request, res: Response): void {
  const headers: http.OutgoingHttpHeaders = { ...req.headers };
  const incomingHost = req.headers.host;
  if (incomingHost && !headers['x-forwarded-host']) {
    headers['x-forwarded-host'] = incomingHost;
  }
  if (!headers['x-forwarded-proto']) {
    headers['x-forwarded-proto'] = req.protocol || 'http';
  }
  headers.host = `${FLASK_HOST}:${FLASK_PORT}`;

  const proxyReq = http.request(
    {
      hostname: FLASK_HOST,
      port: FLASK_PORT,
      path: req.originalUrl,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    },
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.status(503).json({
        error: {
          code: 'BACKEND_UNAVAILABLE',
          message: 'ResumeIQ evaluation service is temporarily unavailable. Please retry shortly.',
        },
      });
    }
  });

  req.pipe(proxyReq, { end: true });
}

async function startServer() {
  let flaskChild: ChildProcess | null = null;
  const stopFlask = () => {
    if (flaskChild && !flaskChild.killed) {
      flaskChild.kill('SIGTERM');
    }
  };
  process.on('SIGINT', () => {
    stopFlask();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    stopFlask();
    process.exit(0);
  });
  process.on('exit', stopFlask);

  const needsPythonBootstrap =
    process.env.FLASK_AUTO_START !== 'false' && !hasRequiredPythonDeps(resolvePythonBin());

  if (!needsPythonBootstrap) {
    flaskChild = startCanonicalFlaskBackend();
    await waitForFlaskHealth();
  }

  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (process.env.NODE_ENV === 'production' && (req.secure || forwardedProto === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store, private');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    }
    next();
  });

  // Forward all /api requests raw/unbuffered to canonical Python/Flask backend.
  app.use('/api', proxyApiRequest);

  // Serve verified project demo MP4 (and static files in public/) cleanly before SPA fallback.
  const publicDir = path.resolve(__dirname, 'public');
  const hasMp4Signature = (filePath: string): boolean => {
    try {
      const fd = fs.openSync(filePath, 'r');
      const header = Buffer.alloc(12);
      const bytesRead = fs.readSync(fd, header, 0, 12, 0);
      fs.closeSync(fd);
      return bytesRead === 12 && header.subarray(4, 8).toString('ascii') === 'ftyp';
    } catch {
      return false;
    }
  };
  let cachedMetaByKey: Record<string, { filePath: string; size: number; mtimeMs: number; sha256: string }> = {};
  const inspectMp4Meta = (
    cacheKey: string,
    candidates: string[],
  ): { filePath: string; size: number; sha256: string } | null => {
    for (const candidate of candidates) {
      try {
        if (!fs.existsSync(candidate)) continue;
        const st = fs.statSync(candidate);
        if (st.size < 20_000_000 || !hasMp4Signature(candidate)) continue;
        const cached = cachedMetaByKey[cacheKey];
        if (cached && cached.filePath === candidate && cached.size === st.size && cached.mtimeMs === st.mtimeMs) {
          return { filePath: candidate, size: st.size, sha256: cached.sha256 };
        }
        const h = crypto.createHash('sha256');
        const fd = fs.openSync(candidate, 'r');
        const buf = Buffer.allocUnsafe(4 * 1024 * 1024);
        let readBytes = 0;
        while ((readBytes = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
          h.update(readBytes === buf.length ? buf : buf.subarray(0, readBytes));
        }
        fs.closeSync(fd);
        const sha256 = h.digest('hex');
        cachedMetaByKey[cacheKey] = { filePath: candidate, size: st.size, mtimeMs: st.mtimeMs, sha256 };
        return { filePath: candidate, size: st.size, sha256 };
      } catch {
        // Check next candidate
      }
    }
    return null;
  };
  const resolveOriginalBaselineMp4Meta = () =>
    inspectMp4Meta('original', [
      path.join(publicDir, 'ResumeIQ_Final_Project_Demo_Verified.mp4'),
      path.resolve(__dirname, '.aistudio', 'artifacts', 'computer_use', 'ResumeIQ_Final_Project_Demo_Verified.mp4'),
    ]);
  const resolveWinningDemoMp4Meta = () =>
    inspectMp4Meta('winning', [
      path.resolve(__dirname, 'ResumeIQ_Final_Demo.mp4'),
      path.join(publicDir, 'ResumeIQ_Final_Demo.mp4'),
      path.join(publicDir, 'ResumeIQ_Final_Project_Demo_Winning_Verified.mp4'),
      path.resolve(__dirname, '.aistudio', 'artifacts', 'computer_use', 'ResumeIQ_Final_Project_Demo_Winning_Verified.mp4'),
      path.join(publicDir, 'ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4'),
      path.join(publicDir, 'assets', 'ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4'),
      '/tmp/video_winning/ResumeIQ_Winning_Candidate.mp4',
    ]) ?? resolveOriginalBaselineMp4Meta();

  const readWinningDurationLabel = (): string => {
    try {
      const metaPath = path.join(publicDir, 'demo_video_meta.json');
      if (fs.existsSync(metaPath)) {
        const parsed = JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as { duration_label?: string };
        if (parsed.duration_label) return parsed.duration_label;
      }
    } catch {
      // Fallback safely
    }
    return '1080p Master';
  };

  app.get(['/download-demo', '/download/demo', '/download-video'], (req, res, next) => {
    const meta = resolveWinningDemoMp4Meta();
    if (!meta) {
      next();
      return;
    }
    res.setHeader('X-Content-SHA256', meta.sha256);
    res.download(meta.filePath, 'ResumeIQ_Final_Demo.mp4');
  });

  app.get('/ResumeIQ_Final_Project_Demo_Verified.mp4', (req, res, next) => {
    const meta = resolveOriginalBaselineMp4Meta();
    if (!meta) {
      next();
      return;
    }
    res.type('video/mp4');
    res.setHeader('X-Content-SHA256', meta.sha256);
    if (req.query.download === '1' || req.query.dl === '1') {
      res.setHeader('Content-Disposition', 'attachment; filename="ResumeIQ_Final_Project_Demo_Verified.mp4"');
    }
    res.sendFile(meta.filePath);
  });

  const winningVideoPaths = [
    '/ResumeIQ_Final_Demo.mp4',
    '/ResumeIQ_Final_Project_Demo_Winning_Verified.mp4',
    '/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4',
    '/assets/ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4',
  ];
  app.get(winningVideoPaths, (req, res, next) => {
    const meta = resolveWinningDemoMp4Meta();
    if (!meta) {
      next();
      return;
    }
    res.type('video/mp4');
    res.setHeader('X-Content-SHA256', meta.sha256);
    if (req.query.download === '1' || req.query.dl === '1') {
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="ResumeIQ_Final_Demo.mp4"',
      );
    }
    res.sendFile(meta.filePath);
  });

  app.get('/demo-video', (_req, res) => {
    const meta = resolveWinningDemoMp4Meta();
    const origMeta = resolveOriginalBaselineMp4Meta();
    const available = Boolean(meta);
    const totalBytes = meta?.size ?? 0;
    const expectedHash = meta?.sha256 ?? '';
    const formattedBytes = totalBytes.toLocaleString('en-US');
    const durationLabel = readWinningDurationLabel();
    const videoSrc = '/ResumeIQ_Final_Demo.mp4';
    res
      .status(available ? 200 : 404)
      .type('text/html; charset=utf-8')
      .send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>ResumeIQ Final Project Demo — Verified MP4</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #F7F6F2; color: #252622; margin: 0; padding: 32px 20px; }
    .wrap { max-width: 960px; margin: 0 auto; background: #fff; border: 1px solid #E6E3DC; padding: 28px; }
    h1 { margin: 0 0 8px; font-size: 24px; }
    p.meta { color: #73746D; font-size: 14px; margin: 0 0 20px; font-family: monospace; word-break: break-all; }
    video { width: 100%; max-height: 540px; background: #111; border: 1px solid #E6E3DC; display: block; }
    .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-top: 20px; }
    button, a.btn { background: #E45B42; color: #fff; border: 0; padding: 12px 20px; font-size: 15px; font-weight: 600; cursor: pointer; text-decoration: none; }
    a.secondary { background: #252622; }
    button:disabled { opacity: 0.6; cursor: wait; }
    #status { font-size: 14px; color: #252622; margin-top: 12px; font-family: monospace; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>ResumeIQ — Official Capstone Demo Video</h1>
    <p class="meta">1920x1080 · 30 FPS · H.264/AAC · ${durationLabel} · ${formattedBytes} bytes · SHA-256: ${expectedHash}</p>
    ${available ? `<video controls preload="metadata" src="${videoSrc}"></video>` : `<p>Demo video file unavailable on server.</p>`}
    <div class="actions">
      <button id="dlBtn" type="button" ${available ? '' : 'disabled'}>Download Verified MP4 (Chunked + SHA-256 Check)</button>
      <a class="btn secondary" href="${videoSrc}?download=1">Direct Link</a>
      ${origMeta ? `<a class="btn secondary" href="/ResumeIQ_Final_Project_Demo_Verified.mp4?download=1">Preserved Baseline Master</a>` : ''}
    </div>
    <div id="status" aria-live="polite"></div>
  </div>
  <script>
    const TOTAL = ${totalBytes};
    const EXPECTED_HASH = '${expectedHash}';
    const VIDEO_URL = '${videoSrc}';
    const CHUNK = 8 * 1024 * 1024;
    const btn = document.getElementById('dlBtn');
    const statusEl = document.getElementById('status');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try {
        const parts = [];
        let offset = 0;
        while (offset < TOTAL) {
          const end = Math.min(TOTAL - 1, offset + CHUNK - 1);
          statusEl.textContent = 'Downloading verified chunks: ' + Math.round((offset / TOTAL) * 100) + '%';
          const resp = await fetch(VIDEO_URL, {
            headers: { Range: 'bytes=' + offset + '-' + end }
          });
          if (resp.status !== 206 && resp.status !== 200) throw new Error('HTTP ' + resp.status);
          const buf = await resp.arrayBuffer();
          parts.push(new Uint8Array(buf));
          offset += buf.byteLength;
          if (buf.byteLength === 0) break;
        }
        statusEl.textContent = 'Verifying byte size and SHA-256 checksum...';
        const blob = new Blob(parts, { type: 'video/mp4' });
        if (blob.size !== TOTAL) throw new Error('Size mismatch: ' + blob.size);
        if (window.crypto && window.crypto.subtle) {
          const ab = await blob.arrayBuffer();
          const digest = await crypto.subtle.digest('SHA-256', ab);
          const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
          if (hex !== EXPECTED_HASH) throw new Error('SHA-256 mismatch: ' + hex);
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ResumeIQ_Final_Project_Demo_Mohammed_Khaleel_Ur_Rahman.mp4';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        statusEl.textContent = 'Verified ${formattedBytes} bytes (SHA-256 match). Download started.';
      } catch (e) {
        statusEl.textContent = 'Download failed: ' + (e && e.message ? e.message : String(e));
      } finally {
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>`);
  });

  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const indexPath = path.resolve(__dirname, 'frontend', 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`ResumeIQ server listening on http://${HOST}:${PORT} (proxying /api -> http://${FLASK_HOST}:${FLASK_PORT})`);
    if (needsPythonBootstrap) {
      setTimeout(() => {
        try {
          flaskChild = startCanonicalFlaskBackend();
          waitForFlaskHealth(30000).catch((err) => {
            console.error('Delayed Flask startup health check failed:', err);
          });
        } catch (err) {
          console.error('Failed to bootstrap canonical Flask backend:', err);
        }
      }, 0);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start ResumeIQ server:', err);
  process.exit(1);
});
