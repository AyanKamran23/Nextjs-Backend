"use client"

import { useState } from "react"
// import { signIn } from "next-auth/react"
// import { useRouter } from "next/navigation"
import LoginForm from "../components/LoginForm";
import SignupForm from "../components/SignupForm"

export default function LoginPage() {
    // const [email, setemail] = useState("");
    // const [password, setpassword] = useState("");
    // const [error, seterror] = useState("");
    // const [loading, setloading] = useState(false);
    const [showSignup, setshowSignup] = useState(false)
    // const router = useRouter();

    // async function handleLogin(e) {
    //     e.preventDefault();
    //     seterror("")
    //     setloading(true);

    //     const res = await signIn("credentials", {
    //         email,
    //         password,
    //         redirect: false,
    //     });

    //     setloading(false);

    //     if (res?.error) {
    //         seterror("wrong email or password!")
    //         return;
    //     }
    //     router.push("/dashboard");
    //     router.refresh();
    // }
    return (
        <div className="flex flex-col items-center gap-4 p-6">
            {showSignup ? (
                <>
                    <SignupForm onSuccess={() => setshowSignup(false)} />
                    <button onClick={() => setshowSignup(false)} className="text-sm underline">
                        Already have an Account? Login
                    </button>
                </>
            ) : (
                <>
                    {/* <form onSubmit={handleLogin} className="flex flex-col gap-3 w-full max-w-sm">
                        <h2 className="text-xl font-bold" >Login</h2>
                        <input type="email" placeholder="Email" value={email} onChange={(e) => setemail(e.target.value)} required
                            className="border p-2 rounded-2xl" />
                        <input type="password" placeholder="Password" value={password} onChange={(e) => setpassword(e.target.value)} required
                            minLength={6} className="border p-2 rounded-2xl" />
                        <button type="submit" disabled={loading} className="bg-black text-white py-2 rounded-2xl disabled:opacity-50">
                            {loading ? "Logging in..." : "Login"}
                        </button>
                        {error && <p className="text-sm">{error}</p>}
                    </form> */}
                    <LoginForm/>
                    <button  onClick={() => setshowSignup(true)} className="text-sm underline">
                        creating an Account? Sign Up
                    </button>
                </>
            )}
        </div>

    );
}