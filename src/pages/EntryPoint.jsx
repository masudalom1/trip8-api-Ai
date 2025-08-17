import React, { useState, useEffect } from "react";
import axios from "axios";

export default function EntryPoint() {
  const [formData, setFormData] = useState({});
  const [selectedPlaces, setSelectedPlaces] = useState([]);
  const [options, setOptions] = useState([]); // ✅ dynamic options (airports/starting points)
  const [question, setQuestion] = useState(""); // ✅ store API question
  const [railways, setRailways] = useState([]); // optional for future
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedRailway, setSelectedRailway] = useState("");
  const [finalItinerary, setFinalItinerary] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load stored data
  useEffect(() => {
    const storedForm = JSON.parse(localStorage.getItem("formData"));
    const storedPlaces = JSON.parse(localStorage.getItem("selectedPlaces"));

    if (storedForm) setFormData(storedForm);
    if (storedPlaces) setSelectedPlaces(storedPlaces);

    if (storedForm && storedPlaces) fetchEntryPoint(storedForm, storedPlaces);
  }, []);

  // Call entry-point API
  const fetchEntryPoint = async (form, places) => {
    try {
      setLoading(true);
      const payload = {
        ...form,
        specificPlaces: places.map((p) => (typeof p === "string" ? p : p.name)),
        activityInterests: form.activityInterests?.length
          ? form.activityInterests
          : ["trekking", "boating"],
      };

      const res = await axios.post(
        "https://trip8-backend.onrender.com/api/itineraries/entry-point?model=gemini",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      // ✅ Save dynamic question + options
      const q = res.data.itinerary?.question || "Select Starting Location";
      const opts = res.data.itinerary?.options || [];

      setQuestion(q);
      setOptions(opts);
      setRailways([]); // clear railways unless API sends them
    } catch (err) {
      console.error("Error fetching entry-point data:", err.response || err);
      alert("Failed to fetch starting locations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Generate final itinerary
  const generateItinerary = async () => {
    if (!selectedOption && !selectedRailway) {
      alert("Please select at least one option!");
      return;
    }

    try {
      setLoading(true);
      const startingLocation = selectedOption || selectedRailway;

      const payload = {
        ...formData,
        specificPlaces: selectedPlaces.map((p) =>
          typeof p === "string" ? p : p.name
        ),
        activityInterests: formData.activityInterests?.length
          ? formData.activityInterests
          : ["trekking", "boating"],
        startingLocation,
      };

      const res = await axios.post(
        "https://trip8-backend.onrender.com/api/itineraries/generate?model=gemini",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("Generate API Response:", res.data);

      setFinalItinerary(res.data.itinerary || res.data);
    } catch (err) {
      console.error("Error generating itinerary:", err.response?.data || err);
      alert("Failed to generate itinerary. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-green-600 mb-6">
        {question || "Select Starting Location"}
      </h1>

      {/* Dynamic Starting Options */}
      {options.length > 0 && (
        <div className="w-full max-w-3xl mb-4">
          <label className="block font-medium mb-2">{question}</label>
          <select
            value={selectedOption}
            onChange={(e) => setSelectedOption(e.target.value)}
            className="w-full p-3 border rounded-xl"
          >
            <option value="">-- Select Option --</option>
            {options.map((opt, idx) => (
              <option key={idx} value={typeof opt === "string" ? opt : opt.name}>
                {typeof opt === "string" ? opt : opt.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Railways (optional future) */}
      {railways.length > 0 && (
        <div className="w-full max-w-3xl mb-4">
          <label className="block font-medium mb-2">Railway Stations</label>
          <select
            value={selectedRailway}
            onChange={(e) => setSelectedRailway(e.target.value)}
            className="w-full p-3 border rounded-xl"
          >
            <option value="">-- Select Railway Station --</option>
            {railways.map((r, idx) => (
              <option key={idx} value={typeof r === "string" ? r : r.name}>
                {typeof r === "string" ? r : r.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={generateItinerary}
        className="w-full max-w-3xl py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
      >
        {loading ? "Generating..." : "Generate Final Itinerary"}
      </button>

      {/* Final Itinerary */}
      {finalItinerary && (
        <div className="w-full max-w-4xl mt-6 bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-green-600 mb-4">
            Your Final Itinerary
          </h2>

          {finalItinerary.days ? (
            <div className="space-y-6">
              {finalItinerary.days.map((day, idx) => (
                <div key={idx} className="border-b pb-4">
                  <h3 className="text-lg font-semibold text-blue-600 mb-2">
                    Day {day.day}: {day.title || ""}
                  </h3>
                  <p className="text-gray-700 mb-2">{day.description}</p>

                  {day.activities && (
                    <ul className="list-disc pl-6 text-gray-600">
                      {day.activities.map((act, aIdx) => (
                        <li key={aIdx}>
                          <span className="font-semibold">
                            {act.title || "Activity"}
                          </span>
                          {act.time && <span> ⏰ {act.time}</span>}
                          {act.location && <span> 📍 {act.location}</span>}
                          {act.description && (
                            <p className="text-sm">{act.description}</p>
                          )}
                          {act.duration && (
                            <p className="text-sm">⏱ {act.duration}</p>
                          )}
                          {act.distanceFromPrevious && (
                            <p className="text-sm">
                              🚗 {act.distanceFromPrevious}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <pre className="whitespace-pre-wrap text-gray-700">
              {JSON.stringify(finalItinerary, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
