import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { Pool, neonConfig } from '@neondatabase/serverless';
import dns from 'dns';
import ws from 'ws';
import { logger } from '../utils/logger.js';

const fallbackResolver = new dns.Resolver();
fallbackResolver.setServers(['8.8.8.8', '1.1.1.1']);

/**
 * Custom DNS lookup that tries the OS resolver first and falls back to
 * public DNS (8.8.8.8 / 1.1.1.1) when the local/ISP resolver returns ENOTFOUND.
 */
function lookupWithDnsFallback(hostname, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  dns.lookup(hostname, options, (err, address, family) => {
    if (!err || err.code !== 'ENOTFOUND') {
      return callback(err, address, family);
    }
    fallbackResolver.resolve4(hostname, (resolveErr, addresses) => {
      if (resolveErr || !addresses?.length) {
        return callback(err);
      }
      if (options?.all) {
        return callback(
          null,
          addresses.map((addr) => ({ address: addr, family: 4 }))
        );
      }
      return callback(null, addresses[0], 4);
    });
  });
}

class NeonWebSocket extends ws {
  constructor(address, protocols, options) {
    super(address, protocols, { ...options, lookup: lookupWithDnsFallback });
  }
}

const connectionString = process.env.DATABASE_URL;

let prisma;

if (connectionString && connectionString.includes('neon.tech')) {
  // Use Neon WebSocket adapter over Port 443 (bypasses port 5432 ISP/firewall blocks)
  neonConfig.webSocketConstructor = NeonWebSocket;
  const pool = new Pool({ connectionString });
  const adapter = new PrismaNeon(pool);

  prisma = new PrismaClient({
    adapter,
    log: [
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
      ...(process.env.PRISMA_LOG_QUERIES === 'true' ? [{ emit: 'event', level: 'query' }] : []),
    ],
  });
} else {
  prisma = new PrismaClient({
    log: [
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
      ...(process.env.PRISMA_LOG_QUERIES === 'true' ? [{ emit: 'event', level: 'query' }] : []),
    ],
  });
}

// Suppress low-level serverless TCP disconnect logs from terminal output
prisma.$on('error', (e) => {
  if (e.message && e.message.includes('kind: Closed')) {
    logger.debug('Neon idle connection closed by serverless pooler', 'PRISMA');
    return;
  }
  logger.error(e.message, e, 'PRISMA');
});

prisma.$on('warn', (e) => {
  logger.warn(e.message, 'PRISMA');
});

if (process.env.PRISMA_LOG_QUERIES === 'true') {
  prisma.$on('query', (e) => {
    logger.debug(`[${e.duration}ms] ${e.query}`, 'PRISMA_QUERY');
  });
}

export default prisma;
