import React, { Suspense } from "react";
import { getCurrentAdmin } from "@/lib/cms";
import type { CmsSectionsMap } from "@/lib/cms-types";
import { VisualEditProvider } from "./VisualEditContext";

async function AdminAwareWrapper({
  initialSections,
  children,
}: {
  initialSections: CmsSectionsMap;
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  return (
    <VisualEditProvider
      initialSections={initialSections}
      isAdmin={Boolean(admin)}
    >
      {children}
    </VisualEditProvider>
  );
}

export function PublicPageShell({
  initialSections,
  children,
}: {
  initialSections: CmsSectionsMap;
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <VisualEditProvider initialSections={initialSections} isAdmin={false}>
          {children}
        </VisualEditProvider>
      }
    >
      <AdminAwareWrapper initialSections={initialSections}>
        {children}
      </AdminAwareWrapper>
    </Suspense>
  );
}
