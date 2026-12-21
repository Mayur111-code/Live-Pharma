import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/cms/auth";
import { ToastProvider } from "@/components/admin/AdminUI";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return (
    <ToastProvider>
      <AdminShell user={{ id: user.id, name: user.name, email: user.email, role: user.role }}>{children}</AdminShell>
    </ToastProvider>
  );
}
