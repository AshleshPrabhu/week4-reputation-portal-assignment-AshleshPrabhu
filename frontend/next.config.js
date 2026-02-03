/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["wagmi", "@wagmi/connectors"],

  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      encoding: require.resolve("encoding"),
    }

    return config
  },
}

module.exports = nextConfig
