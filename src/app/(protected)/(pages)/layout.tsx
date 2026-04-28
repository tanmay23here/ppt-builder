import { getRecentProjects } from "@/actions/project";
import AppSidebar from "@/components/global/app-sidebar";
import UpperInfoBar from "@/components/global/upper-info-bar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { onAuthenticateUser } from "@/actions/user";
import React from "react";

type Props = {
  children: React.ReactNode;
};

const Layout = async ({ children }: Props) => {
  const [recentProjects, checkUser] = await Promise.all([
    getRecentProjects(),
    onAuthenticateUser(),
  ]);

  // Build a mock user object that matches what AppSidebar/NavFooter expect
  const authenticatedUser = checkUser.status === 200 && checkUser.user
    ? checkUser.user
    : null;

  return (
    <SidebarProvider>
      <AppSidebar
        user={authenticatedUser as any}
        recentProjects={recentProjects.data || []}
      />
      <SidebarInset>
        <UpperInfoBar user={authenticatedUser as any} />
        <div className="p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout;
