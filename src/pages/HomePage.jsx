import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-green-100 text-gray-800">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-20 px-6">
        <h1 className="text-5xl font-bold mb-4">
          Plan Your Perfect <span className="text-green-600">Trip</span>
        </h1>
        <p className="text-lg max-w-2xl mb-6">
          AI-powered personalised itineraries to make your travel smooth, fun, and unforgettable.  
        </p>
        <button className="px-6 py-3 bg-green-600 text-white rounded-2xl shadow-lg hover:bg-green-700 transition">
          <Link to="/start">✨ Start Planning</Link>
        </button>
      </section>

      {/* Features Section */}
      <section className="grid md:grid-cols-3 gap-8 px-6 md:px-16 py-16">
        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <h3 className="text-xl font-semibold mb-3">🧭 Smart Suggestions</h3>
          <p>Tell us your goals and get the best AI-powered destination ideas.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <h3 className="text-xl font-semibold mb-3">📍 Entry Point Optimisation</h3>
          <p>Choose your favourite spots and we’ll suggest the best starting point.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
          <h3 className="text-xl font-semibold mb-3">🗓️ Personalised Itinerary</h3>
          <p>Get a complete day-wise travel plan customised for your needs.</p>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-green-600 text-white text-center py-16 px-6">
        <h2 className="text-3xl font-bold mb-4">Ready to Explore?</h2>
        <p className="mb-6">Start building your dream itinerary with AI today.</p>
        <button className="px-6 py-3 bg-white text-green-600 rounded-2xl shadow-lg hover:bg-gray-200 transition">
          🚀 Get Started
        </button>
      </section>
    </main>
  );
}
