import { requireAdmin } from "@/lib/auth/require-admin";
import { Sidebar } from "@/components/admin/sidebar";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen bg-ink-50/50">
      <Sidebar />
      <main className="flex-1 overflow-x-hidden p-6 sm:p-8">{children}</main>
    </div>
  );
}
