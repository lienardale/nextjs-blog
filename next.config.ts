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
};

export default withNextIntl(config);
