export const dynamic = "force-dynamic";

import React from "react";

type Props = {
  children: React.ReactNode;
};

const Layout = async ({ children }: Props) => {
  // Clerk authentication disabled
  // const auth = await onAuthenticateUser();
  // if (!auth.user) redirect("/sign-in");

  return <div className="w-full min-h-screen">{children}</div>;
};

export default Layout;
