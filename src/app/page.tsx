"use client";

import { useEffect, useState } from "react";
import { Advocate } from "../types/index.d.ts";

const PAGE_SIZE = 25;

export default function Home() {
  const [advocates, setAdvocates] = useState<Advocate[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAdvocates = async (p = 1, q = "", signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(p));
      params.set("limit", String(PAGE_SIZE + 1));
      if (q) params.set("q", q);

      const endpoint = q ? "/api/advocates/search" : "/api/advocates";
      const res = await fetch(`${endpoint}?${params.toString()}`, { signal });
      if (!res.ok) throw new Error("Failed to load advocates");

      const { data = [] } = await res.json();
      setAdvocates(data.slice(0, PAGE_SIZE));
      setHasNext(data.length > PAGE_SIZE);
    } catch (err: any) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setPage(1);
      fetchAdvocates(1, query, controller.signal);
    }, 400);
    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query]);

  useEffect(() => {
    fetchAdvocates(1);
  }, []);

  const handlePrev = () => {
    if (page > 1 && !loading) {
      const newPage = page - 1;
      setPage(newPage);
      fetchAdvocates(newPage, query);
    }
  };

  const handleNext = () => {
    if (hasNext && !loading) {
      const newPage = page + 1;
      setPage(newPage);
      fetchAdvocates(newPage, query);
    }
  };

  const handleReset = () => {
    setQuery("");
    setPage(1);
    fetchAdvocates(1);
  };

  const formatPhone = (num = "") => {
    const digits = String(num || "").replace(/\D/g, "");
    return digits.length === 10
      ? digits.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3")
      : num || "";
  };

  return (
    <main className="m-4 sm:m-6">
      <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-6 sm:mb-8">
        Solace Advocates
      </h1>

      <div className="flex flex-col md:flex-row md:items-center gap-3 md:mb-5">
        <input
          aria-label="Search advocates"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
          className="w-full md:w-80 border border-gray-300 rounded-lg px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-teal-400 disabled:opacity-60 disabled:cursor-not-allowed"
          placeholder="Search advocates..."
        />
        <button
          onClick={handleReset}
          disabled={loading}
          className="w-full md:w-auto px-4 py-2 mb-4 md:mb-0 rounded-lg bg-teal-600 text-white font-medium hover:bg-teal-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          Reset Search
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-red-800">
          <p className="font-medium">Something went wrong</p>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full text-left text-sm text-gray-800">
          <thead className="bg-gray-100 text-gray-700 font-semibold">
            <tr>
              <th className="px-4 py-3">First Name</th>
              <th className="px-4 py-3">Last Name</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Degree</th>
              <th className="px-4 py-3">Specialties</th>
              <th className="px-4 py-3">Years of Experience</th>
              <th className="px-4 py-3">Phone Number</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              [...Array(5)].map((_, i) => (
                <tr key={i} className="even:bg-gray-50">
                  {[...Array(7)].map((__, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              advocates.map((a) => (
                <tr
                  key={a.id}
                  className="even:bg-gray-50 hover:bg-teal-50 transition-colors"
                >
                  <td className="px-4 py-3">{a.firstName}</td>
                  <td className="px-4 py-3">{a.lastName}</td>
                  <td className="px-4 py-3">{a.city}</td>
                  <td className="px-4 py-3">{a.degree}</td>
                  <td className="px-4 py-3 space-y-1">
                    {(a.specialties || []).map((s: string, j: number) => (
                      <span
                        key={j}
                        className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md mr-1"
                      >
                        {s}
                      </span>
                    ))}
                  </td>
                  <td className="px-4 py-3">{a.yearsOfExperience}</td>
                  <td className="px-4 py-3 text-nowrap">
                    {formatPhone(a.phoneNumber)}
                  </td>
                </tr>
              ))}

            {!loading && advocates.length === 0 && !error && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-600" colSpan={7}>
                  No advocates found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="md:hidden space-y-3 mt-4">
        {loading &&
          [...Array(5)].map((_, i) => (
            <div
              key={i}
              className="p-4 border rounded-lg animate-pulse bg-gray-50"
            />
          ))}

        {!loading &&
          advocates.map((a) => (
            <div
              key={a.id}
              className="p-4 border rounded-lg bg-white shadow-sm space-y-1"
            >
              <p className="font-semibold text-gray-900">
                {a.firstName} {a.lastName}
              </p>
              <p className="text-sm text-gray-700">{a.city}</p>
              <p className="text-sm text-gray-700">{a.degree}</p>
              <p className="text-sm text-gray-700">
                {a.yearsOfExperience} yrs experience
              </p>
              <p className="text-sm text-gray-700">
                {formatPhone(a.phoneNumber)}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(a.specialties || []).map((s: string, j: number) => (
                  <span
                    key={j}
                    className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-md"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}

        {!loading && advocates.length === 0 && !error && (
          <p className="text-center text-gray-600">No advocates found.</p>
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-600">
          Page <span className="font-semibold">{page}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            disabled={loading || page === 1}
            className="px-3 py-2 rounded-md border text-sm disabled:opacity-50"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={loading || !hasNext}
            className="px-3 py-2 rounded-md border text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
}
