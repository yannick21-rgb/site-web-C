/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "**.res.cloudinary.com" },
    ],
  },
  async redirects() {
    return [
      {
        source: "/recommandation",
        destination: "/catalogue",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
