import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CorePlumb CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#F4F7FB] text-[#071312]">{children}</div>;
}
