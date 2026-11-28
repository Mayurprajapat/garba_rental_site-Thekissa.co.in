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
      alert("Enter a valid 6‑digit OTP");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto my-8 p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Enter OTP</h2>
      <input
        type="text"
        maxLength="6"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full border rounded p-2 focus:ring-primary focus:border-primary"
        autoFocus
      />
      <div className="mt-4 text-sm text-gray-600">
        Resend in {resendTime}s
      </div>
      <button
        type="submit"
        disabled={resendTime > 0}
        className="bg-primary text-white py-2 px-4 rounded hover:bg-primary/90 disabled:opacity-50"
      >
        Verify
      </button>
      <div className="mt-2 text-sm">
        <button
          onClick={() => startResendTimer(30)}
          className="text-primary hover:underline"
        >
          Resend OTP
        </button>
      </div>
    </form>
  );
};