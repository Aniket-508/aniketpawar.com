import { createContent } from "fuma-content/next";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: "avatars.githubusercontent.com",
        pathname: "/u/**",
        protocol: "https",
      },
      {
        hostname: "ik.imagekit.io",
        protocol: "https",
      },
    ],
  },
  redirects() {
    return [
      {
        destination: "/uses",
        permanent: true,
        source: "/stack",
      },
    ];
  },
};

const withContent = await createContent();

export default withContent(nextConfig);
