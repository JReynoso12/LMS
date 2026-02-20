import app from './app.js';
import { env } from './config/env.js';
import db from './db/index.js';

async function main() {
  const dataDir = new URL('../../data', import.meta.url);
  try {
    await import('fs').then((fs) => fs.promises.mkdir(dataDir, { recursive: true }));
  } catch {
    // ignore
  }

  const port = env.PORT;
  app.listen(port, () => {
    console.log(`LMS API listening on http://localhost:${port}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
