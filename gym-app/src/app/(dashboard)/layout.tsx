import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1 min-h-screen">
        <div className="flex items-center gap-2 p-4 border-b bg-white sticky top-0 z-10">
          <SidebarTrigger />
        </div>
        <div className="p-6">{children}</div>
      </main>
      <Toaster richColors />
    </SidebarProvider>
  );
}
