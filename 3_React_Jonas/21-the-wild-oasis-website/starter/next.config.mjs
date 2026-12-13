/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [new URL('https://bmdndtipxfjorgmthrql.supabase.co/**')],
    },
};

export default nextConfig;
