"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import EmailOtpBox from "./EmailOtpBox";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginType, setLoginType] = useState("user"); // "user" | "admin"
  const [adminKey, setAdminKey] = useState("");
  const [error, setError] = useState("");
  const [needOtp, setNeedOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function runSignIn() {
    return await signIn("credentials", {
      email,
      password,
      adminMode: loginType === "admin" ? "true" : "false",
      adminKey,
      redirect: false,
    });
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await runSignIn();
    setLoading(false);

    if (res?.error) {
      setNeedOtp(true);
      setError("Login nahi hua: Email/Password, Admin Key check karein ya OTP verify karein");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <form onSubmit={handleLogin} className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold">Login</h1>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setLoginType("user");
              setAdminKey("");
              setError("");
            }}
            className={`rounded border py-2 text-sm font-medium ${
              loginType === "user" ? "bg-black text-white" : "bg-white text-black"
            }`}
          >
            User
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginType("admin");
              setError("");
            }}
            className={`rounded border py-2 text-sm font-medium ${
              loginType === "admin" ? "bg-black text-white" : "bg-white text-black"
            }`}
          >
            Admin
          </button>
        </div>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded border p-2"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="rounded border p-2"
        />

        {loginType === "admin" && (
          <input
            type="password"
            placeholder="Admin Secret Password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            required
            className="rounded border border-amber-500 p-2"
          />
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded bg-black py-2 text-white disabled:opacity-50"
        >
          {loading ? "Logging in..." : `Login as ${loginType === "admin" ? "Admin" : "User"}`}
        </button>

        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      {needOtp && (
        <EmailOtpBox
          defaultEmail={email}
          onVerified={async () => {
            setNeedOtp(false);
            setError("");
            const res = await runSignIn();
            if (!res?.error) {
              router.push("/dashboard");
              router.refresh();
            }
          }}
        />
      )}
    </div>
  );
}