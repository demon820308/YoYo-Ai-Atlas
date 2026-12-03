import { AdminShell } from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/AdminUI";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AdminShell>{children}</AdminShell>
    </ToastProvider>
  );
}
