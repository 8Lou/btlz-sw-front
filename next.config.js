/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: ['system10x.btlz-api.ru', 'localhost'],
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'system10x.btlz-api.ru',
                pathname: '/uploads/**',
            },
            {
                protocol: 'http',
                hostname: 'localhost',
                pathname: '/uploads/**',
            }
        ],
    },
}

module.exports = nextConfig 