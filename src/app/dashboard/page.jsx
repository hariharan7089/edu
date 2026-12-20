'use client'
import React, { useContext } from 'react'
import MainDash from '../components/dashboard/MainDash'
import UserProvider from '../components/dashboard/UserProvider'
import { useSession } from 'next-auth/react'
import SuperAdminMembers from '../components/dashboard/SuperAdminMembers'
function Page() {
  const { data: session } = useSession();
  return (
    <>
      {
        
          <>
            {
              (session?.user?.role == "superadmin") && (
                <>
                  <SuperAdminMembers />
                </>
              )
            }
            {
              (session?.user?.role == "admin" || session?.user?.role == "teacher") && (
                <>
                  <MainDash />
                  <UserProvider />
                </>
              )
            }
            {
              (session?.user?.role == "student") && (
                <>
                  <div className='card mx-auto mt-10 flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center'>
                    <p className='text-lg font-bold text-ink'>This page is for school staff</p>
                    <p className='text-sm text-ink-muted'>Your study material is in your library.</p>
                    <a href='/dashboard/library' className='btn-primary mt-2'>Go to my library</a>
                  </div>
                </>
              )
            }
          </>
      }
    </>
  )
}

export default Page