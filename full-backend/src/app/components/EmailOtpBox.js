"use client";

import { useState } from "react";

export default function EmailOtpBox({ defaultEmail = "", onVerified }) {
  const [email, setEmail] = useState(defaultEmail);
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSendOtp(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setMessage(data.message || (res.ok ? "OTP sent!" : "Send failed"));
      if (res.ok) setOtpSent(true);
    } catch {
      setMessage("Network error aaya");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Verify failed");
        setLoading(false);
        return;
      }

      setMessage("OTP verify ho gaya!");
      setCode("");
      if (onVerified) onVerified(email);
    } catch {
      setMessage("Network error aaya");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded border p-4">
      <h2 className="text-lg font-bold">Email OTP Verification</h2>

      <form onSubmit={handleSendOtp} className="flex flex-col gap-2">
        <input
          type="email"
          placeholder="teglucky1@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded border p-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-black py-2 text-white disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send OTP"}
        </button>
      </form>

      {otpSent && (
        <form onSubmit={handleVerifyOtp} className="mt-2 flex flex-col gap-2 border-t pt-3">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit OTP code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            className="rounded border p-2 tracking-widest"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded bg-green-600 py-2 text-white disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      )}

      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}