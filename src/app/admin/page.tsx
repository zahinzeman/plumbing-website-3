import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin, getDraftCmsBundle } from "@/lib/cms";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminDashboardLoader() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  const bundle = await getDraftCmsBundle();
  return <AdminDashboardClient initialBundle={bundle} currentAdmin={admin} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#5E6870]">
          Loading CorePlumb CMS…
        </div>
      }
    >
      <AdminDashboardLoader />
    </Suspense>
  );
}
