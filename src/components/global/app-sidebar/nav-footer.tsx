"use client";

import { createCheckoutSession } from "@/actions/stripe";
import { Button } from "@/components/ui/button";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { SignedIn, UserButton, useUser } from "@clerk/nextjs";
import { User } from "@prisma/client";
import { Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";

const NavFooter = ({ prismaUser }: { prismaUser: User | null }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isLoaded || !isSignedIn) {
    return null;
  }

  const handleUpgrading = async () => {
    setLoading(true);
    try {
      if (!prismaUser?.id) {
        toast.error("User not found. Please try again.");
        return;
      }
      const res = await createCheckoutSession(prismaUser.id);
      if (res.status !== 200 || !res.url) {
        throw new Error(res.error || "Failed to create checkout session");
      }
      router.push(res.url);
    } catch (error: any) {
      console.error(error);
      toast.error("Error", {
        description: error.message || "Something went wrong. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex flex-col gap-y-6 items-start group-data-[collapsible=icon]:hidden">
          {!prismaUser?.subscription ? (
            <div className="flex flex-col items-start p-2 pb-3 gap-4 bg-background-80 rounded-xl w-full">
              <div className="flex flex-col items-start gap-1">
                <p className="text-base font-bold">
                  Upgrade to <span className="text-Preslider">Pro</span>
                </p>
                <span className="text-sm dark:text-secondary">
                  Unlock unlimited presentations & AI features
                </span>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-bold py-2 px-4 text-sm"
                onClick={handleUpgrading}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                {loading ? "Redirecting..." : "Upgrade with Stripe"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-start p-2 pb-3 gap-4 bg-background-80 rounded-xl w-full">
              <div className="flex flex-col items-start gap-1">
                <p className="text-base font-bold">
                  <span className="text-Preslider">Creative AI</span> Active
                </p>
                <span className="text-sm dark:text-secondary">
                  All Pro features unlocked
                </span>
              </div>
              <div className="w-full bg-Preslider-gradient p-[1px] rounded-full">
                <div className="w-full border-Preslider bg-background-80 text-primary rounded-full font-bold flex items-center justify-center py-2 px-4 text-sm">
                  ✓ Pro Active
                </div>
              </div>
            </div>
          )}
          <SignedIn>
            <SidebarMenuButton
              size={"lg"}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <UserButton />
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{user?.fullName}</span>
                <span className="truncate text-secondary">
                  {user?.emailAddresses[0].emailAddress}
                </span>
              </div>
            </SidebarMenuButton>
          </SignedIn>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

export default NavFooter;
