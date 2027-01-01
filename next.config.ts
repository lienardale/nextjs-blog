import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts');

const config: NextConfig = {
  reactStrictMode: true,
  // The Docker image runs .next/standalone.
  output: 'standalone',
  // Next 16.5 writes an AGENTS.md at the root during `next dev`; CLAUDE.md is the one we keep.
  agentRules: false,
  experimental: {agentUpgrade: false},
  // Addresses people and bots try for the legal notice.
  async redirects() {
    return ['/legal', '/legal-notice'].flatMap((source) => [
      {source, destination: '/mentions-legales', permanent: true},
      {
        source: `/:locale(en|fr|de|es)${source}`,
        destination: '/:locale/mentions-legales',
        permanent: true,
      },
    ]);
  },
};

export default withNextIntl(config);
