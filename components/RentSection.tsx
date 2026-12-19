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

const rentedItems = [
  {
    id: "1",
    name: "Premium Georgette Chaniya Choli",
    image: "https://placehold.co/400x600/1e40af/fff?text=Chaniya",
    rentedBy: "Priya M.",
    rentStart: "Dec 1, 2026",
    rentEnd: "Dec 5, 2026",
    price: "₹2,499",
    status: "active",
  },
  {
    id: "2",
    name: "Royal Kediyu Dhoti Set",
    image: "placehold.co/400x600/81d4fa/fff?text=Dhoti",
    rentedBy: "Rahul S.",
    rentStart: "Nov 20, 2026",
    rentEnd: "Nov 25, 2026",
    price: "₹1,999",
    status: "returned",
  },
  {
    id: "3",
    name: "Kids Princess Ghaghra",
    image: "placehold.co/400x600/43a047/fff?text=Kids",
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
    <section className="py-24 border-y border-white-15 bg-coal">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-display font-none text-lime">
            Active Rentals
          </h2>
          <span className="text-off-70 text-sm">
            {activeRentals.length} currently rented
          </span>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeRentals.map((item) => (
            <div
              key={item.id}
              className="bg-slate2 rounded-2xl border-white-10 overflow-hidden hover:border-lime transition-colors"
            >
              <div className="relative aspekt-square w-full rounded-t-2xl overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute top-3 left-3 bg-lime text-noir text-xs rounded px-2 py-1"
                >
                  {item.status.toUpperCase()}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-medium text-noir mb-1">
                  {item.name}
                </h3>
                <p className="text-off/60 text-sm mb-3">
                  Rented by {item.rentedBy}
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-lime">{item.price}</span>
                  <span className="text-xs text-off/50">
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