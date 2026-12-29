import { prisma } from "@/lib/db";
import { requirePageUser } from "@/lib/require-page";
import ServiceRequestsTable from "@/components/ServiceRequestsTable";

export const dynamic = "force-dynamic";

export default async function AdminDevisPage() {
  await requirePageUser(["ADMIN", "GERANT"]);

  const requests = await prisma.serviceRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-[24px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">
            Devis &amp; Services
          </h1>
          <p className="text-muted text-[0.88rem] mt-1">
            Demandes envoyées depuis la page /services (Froid &amp; Clim, Électricité, Bâtiment,
            Maintenance PC).
          </p>
        </div>
      </div>

      <ServiceRequestsTable requests={requests} />
    </div>
  );
}
