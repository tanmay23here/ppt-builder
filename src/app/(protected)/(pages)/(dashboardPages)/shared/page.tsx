import React from "react";
import NotFound from "@/components/global/not-found";
import Projects from "@/components/global/Projects";
import { Project } from "@prisma/client";

const SharedPage = async () => {
  try {
    // Clerk authentication disabled - using mock client
    // Get shared/purchased projects
    // For now, return empty array since auth is disabled
    const sharedProjects: Project[] = [];

    // When auth is enabled, uncomment this:
    // const checkUser = await onAuthenticateUser();
    // if (checkUser.status === 200 && checkUser.user) {
    //   const user = await client.user.findUnique({
    //     where: { id: checkUser.user.id },
    //     include: { PurchasedProjects: true },
    //   });
    //   sharedProjects = user?.PurchasedProjects || [];
    // }

    return (
      <div className="flex flex-col gap-6 relative">
        <div className="flex justify-between items-center">
          <div className="flex flex-col items-start">
            <h1 className="text-2xl font-semibold dark:text-primary backdrop-blur-lg">
              Shared
            </h1>
            <p className="text-base font-normal dark:text-secondary">
              Presentations shared with you
            </p>
          </div>
        </div>
        {sharedProjects.length > 0 ? (
          <Projects projects={sharedProjects} />
        ) : (
          <NotFound />
        )}
      </div>
    );
  } catch {
    return (
      <div className="flex flex-col gap-6 relative">
        <div className="flex justify-between items-center">
          <div className="flex flex-col items-start">
            <h1 className="text-2xl font-semibold dark:text-primary backdrop-blur-lg">
              Shared
            </h1>
            <p className="text-base font-normal dark:text-secondary">
              Presentations shared with you
            </p>
          </div>
        </div>
        <NotFound />
      </div>
    );
  }
};

export default SharedPage;
