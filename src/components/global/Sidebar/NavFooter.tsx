/* eslint-disable @typescript-eslint/no-unused-vars */
import { Button } from '@/components/ui/button';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { SignedIn, UserButton, useUser } from '@clerk/nextjs'
import { User } from '@prisma/client';
import { useRouter } from 'next/navigation';
import React from 'react'

const NavFooter = ({ prismaUser }: { prismaUser: User | null }) => {
    const router = useRouter();

    const { isLoaded, isSignedIn, user } = useUser();
    const [loading, setLoading] = React.useState(false);

    if (!isLoaded || !isSignedIn) {
        return null;
    }

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <div className='flex flex-col gap-y-6 items-start group-data-[collapsible=icon]:hidden'>
                    {/* BILLING_BYPASS: Upgrade prompt hidden for launch. Uncomment to re-enable.
                    {!prismaUser?.subscription && (
                        <div className="flex flex-col items-start p-2 pb-3 gap-4 bg-background-80 rounded-xl">
                            ... upgrade UI ...
                        </div>
                    )}
                    */}
                    {/* ACCESS GRANTED BADGE - shown to all users during launch */}
                    <div className="flex flex-col items-start p-2 pb-3 gap-4 bg-background-80 rounded-xl">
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
                                ✓ Access Granted
                            </div>
                        </div>
                    </div>

                    <SignedIn>
                        <SidebarMenuButton size={'lg'}
                            className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'>
                            <UserButton />
                            <div className='grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden'>
                                <span className="truncate font-semibold">{user?.fullName}</span>
                                <span className="truncate text-secondary">{user?.emailAddresses[0]?.emailAddress}</span>
                            </div>
                        </SidebarMenuButton>
                    </SignedIn>
                </div>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}

export default NavFooter