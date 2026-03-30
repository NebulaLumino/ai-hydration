"use client";

import { useState } from "react";

export default function HydrationPage() {
  const [form, setForm] = useState({
    activityType: "",
    environment: "",
    sweatRate: "",
    bodyWeight: "",
    duration: "",
    intensity: "moderate",
    hasElectrolytes: "sometimes",
  });
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-bold mb-2" style={{ color: "hsl(180, 70%, 45%)" }}>
            Hydration & Electrolyte Strategy Planner
          </h1>
          <p className="text-gray-400 text-lg">
            Get a personalized hydration strategy with electrolyte supplementation and sweat loss replacement calculations.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 mb-10">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Activity Type</label>
              <input
                type="text"
                required
                name="activityType"
                className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="e.g. Marathon running, hot yoga, cycling, CrossFit..."
                value={form.activityType}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Training Environment</label>
              <select
                name="environment"
                required
                className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                value={form.environment}
                onChange={handleChange}
              >
                <option value="">Select...</option>
                <option value="cool">Cool (&lt;15°C / 59°F)</option>
                <option value="moderate">Moderate (15-25°C / 59-77°F)</option>
                <option value="warm">Warm (25-32°C / 77-90°F)</option>
                <option value="hot">Hot (&gt;32°C / 90°F)</option>
                <option value="humid">Humid (any temperature)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Body Weight (kg)</label>
              <input
                type="number"
                name="bodyWeight"
                required
                className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="e.g. 72"
                value={form.bodyWeight}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Session Duration (min)</label>
              <input
                type="number"
                name="duration"
                required
                className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="e.g. 90"
                value={form.duration}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Intensity</label>
              <select
                name="intensity"
                className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                value={form.intensity}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
                <option value="maximal">Maximal / Race</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Estimated Sweat Rate (optional)</label>
            <input
              type="text"
              name="sweatRate"
              className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder="e.g. ~1.2 L/hour, or weigh-in/out results from past training..."
              value={form.sweatRate}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Current Electrolyte Intake</label>
            <select
              name="hasElectrolytes"
              className="w-full bg-gray-800/60 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
              value={form.hasElectrolytes}
              onChange={handleChange}
            >
              <option value="never">Rarely / Never supplement</option>
              <option value="sometimes">Sometimes (pre-race or hot days)</option>
              <option value="regularly">Regularly during training</option>
              <option value="always">Always with hydration</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: "hsl(180, 70%, 45%)" }}
          >
            {loading ? "Calculating Hydration Strategy..." : "Generate Hydration Strategy"}
          </button>
        </form>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-700 rounded-xl text-red-300 text-sm">
            {error}
          </div>
        )}

        {output && (
          <div className="bg-gray-800/40 border border-gray-700 rounded-2xl p-6 md:p-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-200">Your Personalized Hydration Plan</h2>
              <span className="text-xs text-gray-500">AI Generated</span>
            </div>
            <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">
              {output}
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-gray-600 text-xs">
          Individual sweat rates vary. Use this as a starting framework and adjust based on personal monitoring.
        </p>
      </div>
    </div>
  );
}
