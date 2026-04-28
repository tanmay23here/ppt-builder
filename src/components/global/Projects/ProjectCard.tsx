/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { JsonValue } from '@prisma/client/runtime/library'
import React from 'react'
import { motion } from 'framer-motion'
import { itemVariants, themes } from '@/lib/constants'
import { useRouter } from 'next/navigation'
import { useSlideStore } from '@/store/useSlideStore'
import ThumbnailPreview from './ThumbnailPreview'
import { timeAgo } from '@/lib/utils';
import AlertDialogBox from '../Alert/AlertDialogBox';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { deleteProject, recoverProject } from '@/actions/project';

type Props = {
    projectId: string
    title: string
    createdAt: string
    themeName: string
    isDelete?: boolean
    slideData: JsonValue
}

const ProjectCard = ({
    projectId,
    title,
    createdAt,
    isDelete,
    slideData,
    themeName
}: Props) => {
    const router = useRouter();
    const { setSlides } = useSlideStore();

    const [loading, setLoading] = React.useState(false)
    const [open, setOpen] = React.useState(false)

    const handleNavigation = () => {
        setSlides(JSON.parse(JSON.stringify(slideData)));
        router.push(`/presentation/${projectId}`);
    }

    const handleRecover = async () => {
        setLoading(true)

        if (!projectId) {
            setLoading(false)
            toast.error('Error', {
                description: "Project not found."
            })
            return
        }

        try {
            const res = await recoverProject(projectId)
            if (res.status !== 200) {
                toast.error("Oppse!", {
                    description: res.error || 'Failed to recover the project'
                })
                return
            }

            setOpen(false)
            router.refresh()
            toast.success("Success", {
                description: "Project recovered successfully."
            })
        } catch (error) {
            toast.error("Oppse!", {
                description: 'Something went wrong! Please contact support.'
            })
        }
    }

    const handleDelete = async () => {
        setLoading(true)


        if (!projectId) {
            setLoading(false)
            toast.error('Error', {
                description: "Project not found."
            })
            return
        }

        try {
            const res = await deleteProject(projectId)
            if (res.status !== 200) {
                toast.error("Oppse!", {
                    description: res.error || 'Failed to delete the project'
                })
                return
            }

            setOpen(false)
            router.refresh()
            toast.success("Success", {
                description: "Project deleted successfully."
            })
        } catch (error) {
            toast.error("Oppse!", {
                description: 'Something went wrong! Please contact support.'
            })
        }
    }

    const theme = themes.find((theme) => theme.name === themeName) || themes[0];

    return (
        <motion.div
            variants={itemVariants}
            className={`group w-full flex flex-col gap-y-3 rounded-xl p-4 transition-all duration-300 ${
                !isDelete 
                    ? 'glass-card hover-lift glow-border border-purple-400/10 hover:border-purple-400/30' 
                    : 'glass-card border-white/5 hover:border-white/10'
            }`}
        >
            <div className='relative aspect-[16/10] overflow-hidden rounded-lg cursor-pointer group/preview transition-transform duration-200 hover:scale-[1.02]'
                onClick={handleNavigation}>
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-orange-500/20 opacity-0 group-hover/preview:opacity-100 transition-opacity duration-200" />
                <div className="absolute inset-0 bg-background-80 dark:bg-background-70 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-r from-purple-400 to-pink-400 flex items-center justify-center shimmer">
                            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="text-xs text-muted-foreground">Click to open</p>
                    </div>
                </div>
                <ThumbnailPreview
                    theme={theme}
                    slide={JSON.parse(JSON.stringify(slideData))?.[0]}
                />
            </div>

            <div className="w-full">
                <div className="space-y-2">
                    <h3 className="font-semibold text-base text-primary line-clamp-1 group-hover:text-purple-400 transition-colors duration-200">
                        {title} This is the title
                    </h3>
                    <div className='flex w-full justify-between items-center gap-2'>
                        <p className='text-sm text-muted-foreground flex items-center gap-1.5' suppressHydrationWarning>
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {timeAgo(createdAt)}
                        </p>
                        {isDelete ? (
                            <AlertDialogBox
                                description='This will recover your project and restore your data'
                                classname='bg-green-500 text-white dark:bg-green-600 hover:bg-green-600 dark:hover:bg-green-700'
                                loading={loading}
                                open={open}
                                onClick={handleRecover}
                                handleOpen={() => setOpen(!open)}
                            >
                                <Button
                                    size='sm'
                                    variant='ghost'
                                    className='glass hover:glass-strong hover:border-green-400/30 transition-all duration-200'
                                    disabled={loading}
                                >
                                    Recover
                                </Button>


                            </AlertDialogBox>
                        ) : (
                            <AlertDialogBox
                                description='This will delete your project and send to trash'
                                classname='bg-red-500 text-white dark:bg-red-600 hover:bg-red-600 dark:hover:bg-red-700'
                                loading={loading}
                                open={open}
                                onClick={handleDelete}
                                handleOpen={() => setOpen(!open)}
                            >
                                <Button
                                    size='sm'
                                    variant='ghost'
                                    className='glass hover:glass-strong hover:border-red-400/30 transition-all duration-200'
                                    disabled={loading}
                                >
                                    Delete
                                </Button>


                            </AlertDialogBox>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default React.memo(ProjectCard)