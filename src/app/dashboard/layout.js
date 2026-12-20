'use client'
import React, { useContext, useEffect } from 'react'
import NavBar from '../components/navigator/NavBar'
import SideNav from '../components/navigator/SideNav'
import SideNavMob from '../components/navigator/SideNavMob'
import { signOut, useSession } from 'next-auth/react'
import { DashboardShellSkeleton } from '../components/Skeletons'
import NavBarStudent from '../components/navigator/NavBarStudent'
import SideNavStudent from '../components/navigator/SideNavStudent'
import SideNavMobStudent from '../components/navigator/SideNavMobStudent'
import { UserContext } from '@/ContextUser'

function Layout({ children }) {
    const { data: session, status } = useSession()
    useEffect(() => {
        if (session?.user) {
            try {
                if (session?.user?.auth == false) {
                    signOut()
                }
            } catch (error) {

            }
        }
    })
    return (
        <>
            {
                status === 'loading' ? <DashboardShellSkeleton /> :
                    <>
                        {
                            (session?.user?.role == "admin" || session?.user?.role == "teacher" || session?.user?.role == "superadmin") && (
                                <div className='flex h-screen max-w-screen flex-col overflow-hidden bg-[--surface]'>
                                    <NavBar />
                                    <div className="flex min-h-0 flex-1">
                                        <div className="hidden md:flex">
                                            <SideNav />
                                        </div>
                                        <div className="md:hidden">
                                            <SideNavMob />
                                        </div>
                                        <main className="min-w-0 flex-1 overflow-y-auto">
                                            <div className="w-full p-4 md:p-6 lg:p-8">
                                                {children}
                                            </div>
                                        </main>
                                    </div>
                                </div>
                            )
                        }
                        {
                            (session?.user?.role == "student") && (
                                <div className='flex h-screen max-w-screen flex-col overflow-hidden bg-[--surface]'>
                                    <NavBarStudent />
                                    <div className="flex min-h-0 flex-1">
                                        <div className="hidden md:flex">
                                            <SideNavStudent />
                                        </div>
                                        <div className="md:hidden">
                                            <SideNavMobStudent />
                                        </div>
                                        <main className="min-w-0 flex-1 overflow-y-auto">
                                            <div className="w-full p-4 md:p-6 lg:p-8">
                                                {children}
                                            </div>
                                        </main>
                                    </div>
                                </div>
                            )
                        }

                    </>
            }
        </>
    )
}

export default Layout