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
    <div className="bg-white rounded-xl shadow p-6 space-y-4">
      <h2 className="text-xl font-semibold">Delivery Options</h2>

      {/* Express */}
      <div className="border rounded p-4">
        <p className="flex items-center">
          <span className="mr-2">Pincode:</span>
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Enter pincode"
            className="ml-2 border rounded p-1 focus:ring-primary"
          />
        </p>
        <p className="mt-2 text-sm text-gray-600">
          {expressAvailable ? (
            <span className="text-green-600">Available</span>
          ) : (
            <span className="text-red-600">Not available</span>
          )}
        </p>
        <button
          onClick={handleExpress}
          className="mt-3 w-full bg-primary text-white py-2 rounded hover:bg-primary/90 disabled:opacity-50"
        >
          Use 60‑Minute Express
        </button>
      </div>

      {/* Scheduled */}
      <div className="border rounded p-4">
        <button
          onClick={handleScheduled}
          className="w-full bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300 disabled:opacity-50"
        >
          Scheduled Delivery
        </button>
        {scheduledDate && (
          <>
            <p className="mt-2 text-sm">
              Date: {scheduledDate.toLocaleDateString()} {scheduledDate.toLocaleTimeString()}
            </p>
            <p className="mt-1 text-sm">
              Time: {scheduledTime}
            </p>
          </>
        )}
      </div>
    </div>
  );
}