import { Suspense } from "react";

export default function RentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <div className="min-h-screen bg-gray-50 p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Rent Management</div>
        <p className="text-gray-600">Rent page - Admin features coming soon</p>
      </div>
    </Suspense>
  );
}