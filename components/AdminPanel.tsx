"use client";

import { useState } from "react";

export default function AdminPanel() {
  const [sections, setSections] = useState([
    { id: 1, name: "Products", route: "/admin/products", count: 12 },
    { id: 2, name: "Orders", route: "/admin/orders", count: 24 },
    { id: 3, name: "Customers", route: "/admin/customers", count: 447 },
    { id: 4, name: "Settings", route: "/admin/settings", count: 0 },
  ]);

  const [selectedSection, setSelectedSection] = useState(sections[0]);

  return (
    <div className="min-h-screen bg-noir">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white-15 flex-shrink-0">
        <div className="p-6 border-b border-white-15">
          <h2 className="text-xl font-display font-none text-lime">
            Admin Panel
          </h2>
          <p className="text-off-70 text-sm mt-1">Garba Rentals</p>
        </div>

        <nav className="p-2 space-y-1">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setSelectedSection(section)}
              className={`w-full rounded-2xl px-4 py-3 text-off-70 text-sm font-medium transition-all ${
                selectedSection.id === section.id
                  ? "bg-lime text-noir"
                  : "border-white-10 text-lime hover:bg-noir/80"
              }`}
            >
              {section.name}
              <span className="text-off-50 text-xs ml-auto">{section.count}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 border-b border-white-15">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-display font-none text-noir">
              {selectedSection.name}
            </h1>
            <button className="bg-lime text-noir rounded-2xl px-4 py-2 font-medium">
              Add Item
            </button>
          </div>
        </div>

        {/* Section Content */}
        <div className="p-6">
          {/* Placeholder for section-specific content */}
          <div className="bg-slate2 rounded-2xl border-white-10 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-lime/10 flex items-center justify-center mb-4">
              <svg
                className="w-8 h-8 text-lime"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h2a2 2 0 00-2-2v-4m0 0H7a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4"
                />
              </svg>
            </div>
            <p className="text-off-60 text-lg">{selectedSection.name} management coming soon.</p>
          </div>
        </div>
      </div>
    </div>
  );
}