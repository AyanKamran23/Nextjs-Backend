"use client"
import { useState } from "react"

export default function SignupForm({ onSuccess }) {
    const [name, setname] = useState("");
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [message, setmessage] = useState("");
    const [loading, setloading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    async function handleSignup(e){
        e.preventDefault();
        setmessage("");
        setloading(true);

        try {
            const res = await fetch("/api/auth/signup",{
                method:"POST",
                headers: { "content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });

            const data = await res.json();

            if (!res.ok) {
                setmessage(data.message || " not Signup");
                setloading(false);
                return;
            }

            setmessage('Account was created, doing Login');
            setname("")
            setemail("")
            setpassword("")
            if (onSuccess) onSuccess();
        } catch (error) {
            setmessage("network error")
        } finally{
            setloading(false)
        }
    }

    return (
        <form onSubmit={handleSignup} className="flex flex-col gap-3 w-full max-w-sm">
            <h2 className="text-xl font-bold" >Sign Up</h2>
            <input type="text" placeholder="Name" value={name} onChange={(e)=> setname(e.target.value)} required 
            className="border p-2 rounded-2xl" />
            <input type="email" placeholder="Email" value={email} onChange={(e)=> setemail(e.target.value)} required 
            className="border p-2 rounded-2xl" />
            <div className="relative">
                <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={(e)=> setpassword(e.target.value)} required 
                minLength={6} className="border p-2 pr-14 rounded-2xl w-full" />
                <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                >
                    {showPassword ? "Hide" : "Show"}
                </button>
            </div>
            <button type="submit" disabled={loading} className="bg-black text-white py-2 rounded-2xl disabled:opacity-50">
                {loading ? "Creating..." : "Create Account"}
            </button>
            {message && <p className="text-sm">{message}</p>}
        </form>
    )

}

