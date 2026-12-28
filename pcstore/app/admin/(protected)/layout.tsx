import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";

export const metadata: Metadata = {
  title: "Admin — CAPIE GROUP",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  return (
    <div className="grid lg:grid-cols-[230px_1fr] min-h-screen">
      <AdminSidebar user={user} />
      <main className="px-[5%] lg:px-10 py-8 pb-14 min-w-0">{children}</main>
    </div>
  );
}
