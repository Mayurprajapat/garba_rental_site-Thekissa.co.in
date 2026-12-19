"use client";

import { useState } from "react";

type DeliveryOption = "express" | "scheduled";

export default function DeliveryOptions({ onSelect }: { onSelect: (opt: DeliveryOption) => void }) {
  const [pincode, setPincode] = useState("");
  const [expressAvailable, setExpressAvailable] = useState(false);
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [scheduledTime, setScheduledTime] = useState("");

  useEffect(() => {
    setExpressAvailable(pincode.length > 0);
  }, [pincode]);

  const handleExpress = () => {
    if (expressAvailable) {
      alert("Express delivery is available! Proceed to payment.");
      onSelect("express");
    } else {
      alert("Enter a valid pincode for express delivery.");
    }
  };

  const handleScheduled = () => {
    const now = new Date();
    const future = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 2 days ahead
    setScheduledDate(future);
    setScheduledTime("10:00 AM");
    onSelect("scheduled");
  };

  return (
    <div className="bg-slate2 rounded-2xl border-white-10 p-6 space-y-6">
      <h2 className="text-xl font-semibold text-noir">Delivery Options</h2>

      {/* Express */}
      <div className="border-lime border-white-15 rounded p-4">
        <p className="flex items-center">
          <span className="mr-2">Pincode:</span>
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Enter pincode"
            className="ml-2 rounded p-1 focus:outline-lime focus:border-lime"
          />
        </p>
        <p className="mt-2 text-off-70 text-sm">
          {expressAvailable ? (
            <span className="text-lime">Available</span>
          ) : (
            <span className="text-off/60">Not available</span>
          )}
        </p>
        <button
          onClick={handleExpress}
          className="mt-3 w-full bg-lime text-noir rounded-py-2 font-medium transition-colors hover:bg-noir hover:text-lime"
        >
          Use 60‑Minute Express
        </button>
      </div>

      {/* Scheduled */}
      <div className="border-lime border-white-15 rounded p-4">
        <button
          onClick={handleScheduled}
          className="w-full bg-noir text-lime rounded-py-2 font-medium transition-colors hover:bg-lime hover:text-noir"
        >
          Scheduled Delivery
        </button>
        {scheduledDate && (
          <>
            <p className="mt-2 text-off-70 text-sm">
              Date: {scheduledDate.toLocaleDateString()} {scheduledDate.toLocaleTimeString()}
            </p>
            <p className="mt-1 text-off-70 text-sm">
              Time: {scheduledTime}
            </p>
          </>
        )}
      </div>
    </div>
  );
}