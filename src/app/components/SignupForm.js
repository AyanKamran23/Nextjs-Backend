"use client"
import { useState } from "react"

export default function SignupForm({ onSuccess }) {
    const [name, setname] = useState("");
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [message, setmessage] = useState("");
    const [loading, setloading] = useState(false);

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
            <input type="password" placeholder="Password" value={password} onChange={(e)=> setpassword(e.target.value)} required 
            minLength={6} className="border p-2 rounded-2xl" />
            <button type="submit" disabled={loading} className="bg-black text-white py-2 rounded-2xl disabled:opacity-50">
                {loading ? "Creating..." : "Create Account"}
            </button>
            {message && <p className="text-sm">{message}</p>}
        </form>
    )

}

