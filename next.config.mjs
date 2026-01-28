/** @type {import('next').NextConfig} */
const nextConfig = {
    allowedDevOrigins: [
        "local-origin.dev",
        "*.local-origin.dev",
        "http://localhost:8000",
        "http://localhost:3000",
        "http://127.0.0.1:8000",
        "http://127.0.0.1:3000",
    ],
    images: {
        remotePatterns: [
            new URL("http://localhost:8000/images/*"),
            new URL("http://127.0.0.1:8000/images/*"),
        ],
    },
};

export default nextConfig;
