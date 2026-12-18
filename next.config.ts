import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
  },
  // L'onglet « Cours » est devenu « Catalogue de formation ».
  async redirects() {
    return [{ source: "/cours", destination: "/catalogue", permanent: false }];
  },
  // Autorise l'ouverture du serveur de dev depuis d'autres appareils du réseau
  // local (téléphones des participants) via l'adresse IP du PC.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;
