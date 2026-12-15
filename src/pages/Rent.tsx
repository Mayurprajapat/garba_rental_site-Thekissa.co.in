import RentManagement from '../components/Admin/RentManagement';
import { Suspense } from "react";

export default function RentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-8">Loading rent management...</div>}>
      <RentManagement />
    </Suspense>
  );
}