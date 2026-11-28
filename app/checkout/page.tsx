import { useState } from "react";
import DeliveryOptions from "@/components/DeliveryOptions";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const router = useRouter();
  const [delivery, setDelivery] = useState<"express" | "scheduled">("express");

  const handleSelect = (opt: "express" | "scheduled") => {
    setDelivery(opt);
    alert(`Selected ${opt} delivery. Proceed to payment.`);
    // In a real app, you'd navigate to a payment page.
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Checkout</h1>
        <p className="mb-4">Select your delivery method:</p>
        <DeliveryOptions onSelect={handleSelect} />
        <button
          onClick={() => alert("Payment pending")}
          className="mt-6 w-full bg-primary text-white py-2 rounded hover:bg-primary/90"
        >
          Proceed to Payment
        </button>
      </div>
    </div>
  );
}