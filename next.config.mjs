/** @type {import('next').NextConfig} */
const nextConfig = {
  // Addresses from the earlier version, so old links keep working.
  async redirects() {
    return [
      { source: '/splash', destination: '/signup', permanent: true },
      { source: '/dashboard/explore', destination: '/explore', permanent: true },
      { source: '/dashboard/hospital/:id', destination: '/explore/:id', permanent: true },
    ]
  },
}

export default nextConfig
