/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

  // Empty by default, so every page keeps the address it had in the old app
  // (/login-check, /user, /admin ...) and existing portal links go on working.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",

  // The browser only talks to this app's own origin; /ehs/* is forwarded to the Spring
  // backend (server.servlet.context-path=/ehs/). basePath: false keeps the API outside
  // the app's mount point if one is ever set.
  //
  // BACKEND_URL is read at BUILD time. Moving the backend means rebuilding.
  async rewrites() {
    return [
      {
        source: "/ehs/:path*",
        destination: `${process.env.BACKEND_URL || "http://localhost:8085"}/ehs/:path*`,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;
