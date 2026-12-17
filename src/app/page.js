"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <p className="p-6" >Loading...</p>
  }



  return (
    <>
      <div className="flex flex-col items-center gap-4 p-6 min-h-screen justify-center text-center">
        <h1>Welcome!</h1>
        {session ? (<>
          <h1 className="text-gray-600" >Signed in as , {session.user?.name || session.user?.email}!</h1>
          <div className="flex gap-3">
            <Link href="/dashboard"
              className="rounded-xl bg-black px-4 py-2 text-white"
            >Go to DashBoard</Link>
            <button onClick={() => signOut({ callbackUrl: "/login" })} className="rounded-2xl bg-black px-4 py-2 text-white">sign Out</button>
          </div>
        </>) : (<>
          <Link href="/login"
            className="rounded-xl bg-black px-4 py-2 text-white"
          >Login / signUp</Link>
        </>)}
      </div>
    </>
  );
}

