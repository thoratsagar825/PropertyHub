
import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { searchProperties, searchLand } from "../api/propertyApi";
import PropertyCard from "../components/PropertyCard";

const PROPERTY_TYPES = [
  "HOUSE",
  "APARTMENT",
  "FLAT",
  "VILLA",
  "COMMERCIAL",
  "PLOT",
  "LAND",
];

export default function PropertyListing({ isLand = false }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const getFiltersFromParams = useCallback(() => {
    return {
      city: searchParams.get("city") || "",
      location: searchParams.get("location") || "",
      propertyType: searchParams.get("propertyType") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      minArea: searchParams.get("minArea") || "",
      maxArea: searchParams.get("maxArea") || "",
      sortBy: searchParams.get("sortBy") || "newest",
    };
  }, [searchParams]);

  const [filters, setFilters] = useState(
    getFiltersFromParams()
  );

  const runSearch = useCallback(
    async (activeFilters) => {
      setLoading(true);

      const params = {};

      Object.entries(activeFilters).forEach(([key, value]) => {
        if (value) {
          params[key] = value;
        }
      });

      try {
        /*
         * If this is the Land page, use land search.
         * Otherwise search all property types.
         */
        const res = isLand
          ? await searchLand(params)
          : await searchProperties(params);

        setResults(res.data || []);
      } catch (error) {
        console.error("Property search failed:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [isLand]
  );

  /*
   * Whenever URL search parameters change,
   * update filters and load matching properties.
   *
   * This makes:
   * Home Search
   * Category clicks
   * Browser back/forward
   * work properly.
   */
  useEffect(() => {
    const currentFilters = getFiltersFromParams();

    setFilters(currentFilters);
    runSearch(currentFilters);
  }, [getFiltersFromParams, runSearch]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();

    const params = {};

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params[key] = value;
      }
    });

    /*
     * Updating the URL will automatically trigger
     * the search through useEffect above.
     */
    setSearchParams(params);
  };

  const clearFilters = () => {
    const defaultFilters = {
      city: "",
      location: "",
      propertyType: "",
      minPrice: "",
      maxPrice: "",
      minArea: "",
      maxArea: "",
      sortBy: "newest",
    };

    setFilters(defaultFilters);

    /*
     * Empty URL = show all approved properties.
     */
    setSearchParams({});
  };

  const update = (key, value) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <div className="page">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              {isLand ? "Land & Plots" : "Properties"}
            </div>

            <h2>
              {isLand
                ? "Find land and plots"
                : "Find your next property"}
            </h2>

            <p style={{ marginTop: 8 }}>
              {results.length > 0
                ? `${results.length} approved ${
                    results.length === 1
                      ? "listing"
                      : "listings"
                  } found`
                : "Search from properties listed by sellers"}
            </p>
          </div>
        </div>

        {/* SEARCH / FILTER SECTION */}

        <form
          className="form-card"
          style={{ marginBottom: 32 }}
          onSubmit={handleFilterSubmit}
        >
          <div className="field-row">
            <div className="field">
              <label>City</label>

              <input
                value={filters.city}
                onChange={(e) =>
                  update("city", e.target.value)
                }
                placeholder="e.g. Pune"
              />
            </div>

            <div className="field">
              <label>Location / Locality</label>

              <input
                value={filters.location}
                onChange={(e) =>
                  update("location", e.target.value)
                }
                placeholder="e.g. Kothrud"
              />
            </div>
          </div>

          {!isLand && (
            <div className="field">
              <label>Property Type</label>

              <select
                value={filters.propertyType}
                onChange={(e) =>
                  update(
                    "propertyType",
                    e.target.value
                  )
                }
              >
                <option value="">
                  Any type
                </option>

                {PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field-row">
            <div className="field">
              <label>Min Price (₹)</label>

              <input
                type="number"
                min="0"
                value={filters.minPrice}
                onChange={(e) =>
                  update(
                    "minPrice",
                    e.target.value
                  )
                }
                placeholder="e.g. 3000000"
              />
            </div>

            <div className="field">
              <label>Max Price (₹)</label>

              <input
                type="number"
                min="0"
                value={filters.maxPrice}
                onChange={(e) =>
                  update(
                    "maxPrice",
                    e.target.value
                  )
                }
                placeholder="e.g. 8000000"
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Min Area</label>

              <input
                type="number"
                min="0"
                value={filters.minArea}
                onChange={(e) =>
                  update(
                    "minArea",
                    e.target.value
                  )
                }
              />
            </div>

            <div className="field">
              <label>Max Area</label>

              <input
                type="number"
                min="0"
                value={filters.maxArea}
                onChange={(e) =>
                  update(
                    "maxArea",
                    e.target.value
                  )
                }
              />
            </div>
          </div>

          <div className="field">
            <label>Sort By</label>

            <select
              value={filters.sortBy}
              onChange={(e) =>
                update(
                  "sortBy",
                  e.target.value
                )
              }
            >
              <option value="newest">
                Newest Properties
              </option>

              <option value="priceLowToHigh">
                Price: Low to High
              </option>

              <option value="priceHighToLow">
                Price: High to Low
              </option>
            </select>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <button
              type="submit"
              className="btn btn-primary"
            >
              Search Properties
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        </form>

        {/* RESULTS */}

        {loading ? (
          <div className="loading-text">
            Finding properties…
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <h3>
              No properties found
            </h3>

            <p>
              No approved seller listings match
              your current requirements.
            </p>

            <button
              type="button"
              className="btn btn-outline"
              style={{ marginTop: 16 }}
              onClick={clearFilters}
            >
              View All Properties
            </button>
          </div>
        ) : (
          <>
            <div
              style={{
                marginBottom: 20,
              }}
            >
              <h3>
                Properties matching your requirements
              </h3>

              <p>
                These are properties currently
                available from approved sellers.
              </p>
            </div>

            <div className="grid-3">
              {results.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}