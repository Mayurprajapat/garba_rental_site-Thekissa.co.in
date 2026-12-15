import { Suspense } from "react";
import FeaturedRentSection from "../components/FeaturedRentSection";

export default function RentCustomerPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h2a2 2 0 00-2-2v-4m0 0H7a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4m6 4l-2.286-6.857a2 2 0 00-3.429-1H5m6 4V9a2 2 0 00-2-2H9m7 4V5a2 2 0 00-2-2H9m7 4h-2.586a2 2 0 01-1.414-1l-.58-.58a2 2 0 011.414-1.414L16 6.414M14 6.414l1.414-1.411a2 2 0 011.414 1.414l-1.414 1.414" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Rent Dresses</h2>
          <p className="text-gray-600">Browse our collection of dresses available for rent</p>
        </div>
      </div>}>
      <FeaturedRentSection />
    </Suspense>
  );
}