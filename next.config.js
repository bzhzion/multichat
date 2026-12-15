/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Site 100 % statique, servi par Cloudflare Pages : aucun serveur Node.
  output: 'export',
};
