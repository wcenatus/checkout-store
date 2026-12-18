/** @type {import('next').NextConfig} */
module.exports = {
  // The root ESLint config targets the Node services (no browser globals / React rules).
  eslint: { ignoreDuringBuilds: true },
};
