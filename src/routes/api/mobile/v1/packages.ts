import { createFileRoute } from "@tanstack/react-router";

import { getPublishedPackagesForMobile } from "@/lib/content.functions";

export const Route = createFileRoute("/api/mobile/v1/packages")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const packages = await getPublishedPackagesForMobile();
          return Response.json(
            {
              apiVersion: 1,
              generatedAt: new Date().toISOString(),
              count: packages.length,
              packages,
            },
            {
              headers: {
                "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
                "X-Mobile-API-Version": "1",
              },
            },
          );
        } catch {
          return Response.json(
            {
              apiVersion: 1,
              error: "PACKAGES_UNAVAILABLE",
              message: "Daftar paket umrah sementara tidak tersedia.",
            },
            {
              status: 503,
              headers: {
                "Cache-Control": "no-store",
                "X-Mobile-API-Version": "1",
              },
            },
          );
        }
      },
    },
  },
});
