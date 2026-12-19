"use client";

import { useState } from "react";
import AdminPanel from "@/components/AdminPanel";

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-noir">
      <AdminPanel />
      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="lg:col-span-2 bg-slate2 rounded-2xl border-white-10 p-6">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div>
                <div className="text-3xl font-display font-none text-lime">1,234</div>
                <p className="text-off-60 text-sm">Total Products</p>
              </div>
              <div>
                <div className="text-3xl font-display font-none text-lime">2,456</div>
                <p className="text-off-60 text-sm">Total Orders</p>
              </div>
              <div>
                <div className="text-3xl font-display font-none text-lime">4,567</div>
                <p className="text-off-60 text-sm">Total Customers</p>
              </div>
            </div>

            {/* Recent Activity */}
            <h3 className="text-off-70 text-sm font-medium mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {Array.from({ length: 5 }, (_, i) => ({
                id: i + 1,
                time: `${i === 0 ? "2 min" : i === 1 ? "10 min" : i === 2 ? "30 min" : i === 3 ? "1 hour" : "2 hours"} ago`,
                action: i === 0 ? "New product added" : i === 1 ? "Order #123 placed" : i === 2 ? "Password updated" : i === 3 ? "Profile edited" : "Login",
                user: i === 0 ? "Admin" : i === 1 ? "John D." : i === 2 ? "Sarah K." : i === 3 ? "Mike R." : "Alex T",
              })).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 border-white-10 rounded-2xl p-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-lime/10 flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-4 h-4 text-lime"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-noir text-sm font-medium truncate">
                      {item.action} by {item.user}
                    </p>
                    <p className="text-off-50 text-xs">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate2 rounded-2xl border-white-10 p-6">
            <h3 className="text-off-70 text-sm font-medium mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex-1 rounded-2xl p-3 border-white-10 text-left hover:bg-lime/10 transition-colors">
                <svg
                  className="w-5 h-5 text-lime mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                Manage Products
              </button>
              <button className="flex-1 rounded-2xl p-3 border-white-10 text-left hover:bg-lime/10 transition-colors">
                <svg
                  className="w-5 h-5 text-lime mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                View Orders
              </button>
              <button className="flex-1 rounded-2xl p-3 border-white-10 text-left hover:bg-lime/10 transition-colors">
                <svg
                  className="w-5 h-5 text-lime mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                Manage Customers
              </button>
              <button className="flex-1 rounded-2xl p-3 border-white-10 text-left hover:bg-lime/10 transition-colors">
                <svg
                  className="w-5 h-5 text-lime mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                Settings
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}