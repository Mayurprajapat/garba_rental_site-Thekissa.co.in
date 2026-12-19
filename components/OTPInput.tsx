"use client";

import { useState } from "react";

export default function OTPInput({ onVerify }: { onVerify: (code: string) => void }) {
  const [code, setCode] = useState("");
  const [resendTime, setResendTime] = useState(0);

  const startResendTimer = (seconds: number) => {
    setResendTime(seconds);
    const interval = setInterval(() => {
      setResendTime((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length === 6) {
      onVerify(code);
    } else {
      alert("Enter a valid 6-digit OTP");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto my-8 p-6 bg-slate2 rounded-2xl border-white-10"
    >
      <h2 className="text-2xl font-display font-none text-lime mb-4">Enter OTP</h2>
      <input
        type="text"
        maxLength="6"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full bg-noir text-off rounded-2xl p-3 focus:outline-lime focus:border-lime"
        autoFocus
      />
      <div className="mt-4 text-off-70 text-sm">
        Resend in {resendTime}s
      </div>
      <button
        type="submit"
        disabled={resendTime > 0}
        className="mt-4 w-full bg-lime text-noir rounded-2xl py-2.5 font-medium transition-colors hover:bg-noir hover:text-lime"
      >
        Verify
      </button>
      <div className="mt-2 text-off-60 text-sm">
        <button
          onClick={() => startResendTimer(30)}
          className="hover:text-lime underline"
        >
          Resend OTP
        </button>
      </div>
    </form>
  );
}