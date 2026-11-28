import { useState } from "react";
import OTPInput from "@/components/OTPInput";
import { useRouter } from "next/navigation";
import { AuthConsumer } from "@/components/OTPProvider";

export default function LoginPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleVerify = (code: string) => {
    if (code.length === 6) {
      setIsAuthenticated(true);
      router.push("/");
    } else {
      alert("Enter a valid 6‑digit OTP");
    }
  };

  if (isAuthenticated) {
    return <p className="text-center mt-10">Logged in! Redirecting…</p>;
  }

  return (
    <AuthConsumer>
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="bg-white rounded-xl shadow p-8 w-full md:w-1/2">
          <h1 className="text-3xl font-bold mb-6 text-primary">Welcome Back</h1>
          <p className="text-gray-700 mb-4">
            Please enter the 6‑digit OTP sent to your phone or email.
          </p>
          <OTPInput onVerify={handleVerify} />
        </div>
      </div>
    </AuthConsumer>
  );
}