"use client";

type RentedItem = {
  id: string;
  name: string;
  image: string;
  rentedBy: string;
  rentStart: string;
  rentEnd: string;
  price: string;
  status: "active" | "returned" | "cancelled";
};

const rentedItems: RentedItem[] = [
  {
    id: "1",
    name: "Premium Georgette Chaniya Choli",
    image: "https://placehold.co/400x600/fff/1e40af?text=Chaniya",
    rentedBy: "Priya M.",
    rentStart: "Dec 1, 2026",
    rentEnd: "Dec 5, 2026",
    price: "₹2,499",
    status: "active",
  },
  {
    id: "2",
    name: "Royal Kediyu Dhoti Set",
    image: "https://placehold.co/400x600/fff/81d4fa?text=Dhoti",
    rentedBy: "Rahul S.",
    rentStart: "Nov 20, 2026",
    rentEnd: "Nov 25, 2026",
    price: "₹1,999",
    status: "returned",
  },
  {
    id: "3",
    name: "Kids Princess Ghaghra",
    image: "https://placehold.co/400x600/fff/43a047?text=Kids",
    rentedBy: "Anita K.",
    rentStart: "Nov 25, 2026",
    rentEnd: "Dec 2, 2026",
    price: "₹1,299",
    status: "active",
  },
];

export default function RentSection() {
  const activeRentals = rentedItems.filter(
    (item) => item.status === "active"
  );

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Active Rentals
          </h2>
          <span className="text-sm text-gray-500">
            {activeRentals.length} currently rented
          </span>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeRentals.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
            >
              <div className="relative aspekt-square w-full rounded-t-2xl overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute top-3 left-3 bg-red-500 text-white text-xs rounded px-2 py-1"
                >
                  {item.status.toUpperCase()}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-500 mb-3">
                  Rented by {item.rentedBy}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-primary">{item.price}</span>
                  <span className="text-xs text-gray-400">
                    {item.rentStart} - {item.rentEnd}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}