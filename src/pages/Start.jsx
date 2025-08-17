import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Start() {
  const [formData, setFormData] = useState({
    tripName: "Assam",
    destinations: ["Assam"],
    travelGoals:
      "Explore the lush greenery, enjoy backwaters, and experience Assam's culture and food.",
    days: 6,
    startDate: "2025-08-10",
    endDate: "2025-08-15",
    itineraryType: "personalised",
    tripType: "Family",
    preferredPace: "Balanced",
    ageGroup: "35 to 45",
    travellingWithKids: true,
    activityInterests: [],
    foodPreference: "Veg",
    foodBudget: "Budget",
    customization: true,
    travellers: 4,
    adults: 2,
    children: 2,
  });

  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [error, setError] = useState(null);
  const [model, setModel] = useState("gemini");
  const [selectedPlaces, setSelectedPlaces] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("formData", JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    const savedPlaces = localStorage.getItem("selectedPlaces");
    if (savedPlaces) setSelectedPlaces(JSON.parse(savedPlaces));
  }, []);

  useEffect(() => {
    localStorage.setItem("selectedPlaces", JSON.stringify(selectedPlaces));
  }, [selectedPlaces]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuggestions(null);

    try {
      const res = await axios.post(
        `https://trip8-backend.onrender.com/api/itineraries/suggestions?model=${model}`,
        formData,
        { headers: { "Content-Type": "application/json" } }
      );
      console.log("Suggestions API Response:", res.data);
      setSuggestions(res.data);
    } catch (err) {
      console.error("Error fetching suggestions:", err.response || err);
      setError("Failed to fetch suggestions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const addPlace = (place) => {
    if (!selectedPlaces.find((p) => p.name === place.name)) {
      setSelectedPlaces([...selectedPlaces, place]);
    }
  };

  const removePlace = (place) => {
    setSelectedPlaces(selectedPlaces.filter((p) => p.name !== place.name));
  };

  const goToEntryPoint = async () => {
    if (selectedPlaces.length === 0) {
      alert("Please add at least one place before proceeding.");
      return;
    }

    localStorage.setItem("formData", JSON.stringify(formData));
    localStorage.setItem("selectedPlaces", JSON.stringify(selectedPlaces));

    try {
      const specificPlaces = selectedPlaces.map((p) =>
        typeof p === "string" ? { name: p } : p
      );

      const activityInterests =
        formData.activityInterests && formData.activityInterests.length > 0
          ? formData.activityInterests
          : ["Tourist Places"];

      const payload = {
        tripName: formData.tripName,
        destinations: formData.destinations,
        travelGoals: formData.travelGoals,
        days: formData.days,
        startDate: formData.startDate,
        endDate: formData.endDate,
        itineraryType: formData.itineraryType,
        tripType: formData.tripType,
        preferredPace: formData.preferredPace,
        ageGroup: formData.ageGroup,
        travellingWithKids: formData.travellingWithKids,
        activityInterests,
        foodPreference: formData.foodPreference,
        foodBudget: formData.foodBudget,
        customization: formData.customization,
        travellers: formData.travellers,
        adults: formData.adults,
        children: formData.children,
        specificPlaces,
        startingLocation: "Guwahati Airport",
        existingPlans: "Arrival at Guwahati station on 10th August at 8 AM",
      };

      console.log("Entry-point payload:", payload);

      const res = await axios.post(
        "https://trip8-backend.onrender.com/api/itineraries/entry-point?model=gemini",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("Entry-point API response:", res.data);

      localStorage.setItem(
        "startingLocationOptions",
        JSON.stringify(res.data.startingLocationOptions || [])
      );

      navigate("/entry-point");
    } catch (err) {
      console.error("Entry-point API error:", err.response?.data || err.message);
      alert("Failed to fetch starting locations. Please try again.");
    }
  };

  const getPlaces = () => {
    if (!suggestions) return [];
    return (
      suggestions.itinerary?.places ||
      suggestions.suggestedPlaces ||
      suggestions.places ||
      suggestions.data?.places ||
      []
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-start p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-3xl space-y-6"
      >
        <h2 className="text-2xl font-bold text-center text-green-600">
          Plan Your Trip
        </h2>

        {/* Trip Name */}
        <div>
          <label className="block font-medium">Trip Name</label>
          <input
            type="text"
            name="tripName"
            value={formData.tripName}
            onChange={handleChange}
            className="w-full p-3 border rounded-xl mt-1"
          />
        </div>

        {/* Destination */}
        <div>
          <label className="block font-medium">Destination</label>
          <input
            type="text"
            name="destinations"
            value={formData.destinations}
            onChange={(e) =>
              setFormData({ ...formData, destinations: [e.target.value] })
            }
            className="w-full p-3 border rounded-xl mt-1"
          />
        </div>

        {/* Travel Goals */}
        <div>
          <label className="block font-medium">Travel Goals</label>
          <textarea
            name="travelGoals"
            value={formData.travelGoals}
            onChange={handleChange}
            className="w-full p-3 border rounded-xl mt-1"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-medium">Days</label>
            <input
              type="number"
              name="days"
              value={formData.days}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
          <div>
            <label className="block font-medium">Start Date</label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
          <div>
            <label className="block font-medium">End Date</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
        </div>

        {/* Food Preferences */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block font-medium">Food Preference</label>
            <select
              name="foodPreference"
              value={formData.foodPreference}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            >
              <option>Veg</option>
              <option>Non-Veg</option>
              <option>Vegan</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">Food Budget</label>
            <select
              name="foodBudget"
              value={formData.foodBudget}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            >
              <option>Budget</option>
              <option>Mid-range</option>
              <option>Luxury</option>
            </select>
          </div>
        </div>

        {/* Travellers */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block font-medium">Travellers</label>
            <input
              type="number"
              name="travellers"
              value={formData.travellers}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
          <div>
            <label className="block font-medium">Adults</label>
            <input
              type="number"
              name="adults"
              value={formData.adults}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
          <div>
            <label className="block font-medium">Children</label>
            <input
              type="number"
              name="children"
              value={formData.children}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl mt-1"
            />
          </div>
        </div>
        {/* Activity Interests */}
<div>
  <label className="block font-medium">Activity Interests</label>
  <input
    type="text"
    placeholder="e.g., trekking, boating"
    value={formData.activityInterests.join(", ")}
    onChange={(e) =>
      setFormData({
        ...formData,
        activityInterests: e.target.value
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item),
      })
    }
    className="w-full p-3 border rounded-xl mt-1"
  />
  <p className="text-sm text-gray-500 mt-1">
    Separate multiple activities with commas.
  </p>
</div>


        {/* AI Model */}
        <div>
          <label className="block font-medium">AI Model</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full p-3 border rounded-xl mt-1"
          >
            <option value="gpt">GPT</option>
            <option value="gemini">Gemini</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-green-600 text-white rounded-xl shadow-lg hover:bg-green-700 transition"
        >
          {loading ? "⏳ Getting Suggestions..." : "✨ Get Suggestions"}
        </button>
      </form>

      {/* Suggestions Output */}
      <div className="w-full max-w-4xl mt-10">
        {error && <p className="text-red-500 text-center">{error}</p>}
        {getPlaces().length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {getPlaces().map((place, idx) => {
              const alreadyAdded = selectedPlaces.some(
                (p) => p.name === place.name
              );
              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition"
                >
                  <h3 className="text-lg font-bold text-green-600">
                    {place.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2">{place.description}</p>
                  <button
                    onClick={() => addPlace(place)}
                    disabled={alreadyAdded}
                    className={`mt-3 px-3 py-2 rounded-lg text-white ${
                      alreadyAdded
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-500 hover:bg-blue-600"
                    }`}
                  >
                    {alreadyAdded ? "✅ Added" : "➕ Add"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Places */}
      {selectedPlaces.length > 0 && (
        <div className="w-full max-w-4xl mt-10 bg-white p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-green-600 mb-4">
            ✅ Selected Places
          </h2>
          <ul className="space-y-3">
            {selectedPlaces.map((place, idx) => (
              <li
                key={idx}
                className="flex items-center justify-between border-b pb-2"
              >
                <span className="font-medium">{place.name}</span>
                <button
                  onClick={() => removePlace(place)}
                  className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  ❌ Remove
                </button>
              </li>
            ))}
          </ul>
          <button
            onClick={goToEntryPoint}
            className="mt-6 w-full py-3 bg-green-600 text-white rounded-xl shadow-lg hover:bg-green-700 transition"
          >
            ✅ Next Step:
          </button>
        </div>
      )}
    </main>
  );
}
