import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addProperty, addLand } from "../api/propertyApi";

const BUILDING_TYPES = ["HOUSE", "APARTMENT", "FLAT", "VILLA", "COMMERCIAL"];
const LAND_TYPES = ["PLOT", "LAND"];

export default function PropertyForm({ mode = "property" }) {
  const isLand = mode === "land";
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    city: "",
    state: "",
    propertyType: isLand ? "PLOT" : "HOUSE",
    area: "",
    bedrooms: "",
    bathrooms: "",
    landType: "RESIDENTIAL",
    plotSize: "",
    areaUnit: "SQFT",
    locationDetails: "",
  });

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (key, value) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Image selection
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    setError("");

    if (selectedFiles.length < 2) {
      setImages([]);
      setPreviews([]);
      setError("Please select at least 2 images.");
      return;
    }

    if (selectedFiles.length > 5) {
      setImages([]);
      setPreviews([]);
      setError("You can upload maximum 5 images.");
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) => !file.type.startsWith("image/")
    );

    if (invalidFile) {
      setImages([]);
      setPreviews([]);
      setError("Only image files are allowed.");
      return;
    }

    setImages(selectedFiles);

    const previewUrls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(previewUrls);
  };

  // Remove selected image
  const removeImage = (index) => {
    const updatedImages = images.filter((_, i) => i !== index);
    const updatedPreviews = previews.filter((_, i) => i !== index);

    setImages(updatedImages);
    setPreviews(updatedPreviews);

    if (updatedImages.length < 2) {
      setError("Please keep at least 2 images.");
    } else {
      setError("");
    }
  };

  // Clean preview URLs
  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess(false);

    // Image validation
    if (images.length < 2) {
      setError("Please upload at least 2 images.");
      return;
    }

    if (images.length > 5) {
      setError("You can upload maximum 5 images.");
      return;
    }

    setSaving(true);

    const propertyData = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      location: form.location,
      city: form.city,
      state: form.state,
      propertyType: form.propertyType,
    };

    if (isLand) {
      propertyData.landType = form.landType;
      propertyData.plotSize = form.plotSize
        ? Number(form.plotSize)
        : null;
      propertyData.areaUnit = form.areaUnit;
      propertyData.locationDetails = form.locationDetails;
    } else {
      propertyData.area = form.area
        ? Number(form.area)
        : null;
      propertyData.bedrooms = form.bedrooms
        ? Number(form.bedrooms)
        : null;
      propertyData.bathrooms = form.bathrooms
        ? Number(form.bathrooms)
        : null;
    }

    // Create multipart FormData
    const formData = new FormData();

    // JSON property data
    formData.append(
      "property",
      new Blob([JSON.stringify(propertyData)], {
        type: "application/json",
      })
    );

    // Images
    images.forEach((image) => {
      formData.append("images", image);
    });

    try {
      if (isLand) {
        await addLand(formData);
      } else {
        await addProperty(formData);
      }

      setSuccess(true);

      setTimeout(() => {
        navigate("/seller/my-properties");
      }, 900);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not save listing. Please check the fields and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Seller</div>

            <h2>
              {isLand ? "List Land or a Plot" : "Add a Property"}
            </h2>
          </div>
        </div>

        <div className="form-card">
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              Listing submitted! It will appear once an admin approves it.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Title</label>

              <input
                required
                value={form.title}
                onChange={(e) =>
                  update("title", e.target.value)
                }
                placeholder="e.g. 3BHK Apartment near City Center"
              />
            </div>

            <div className="field">
              <label>Description</label>

              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  update("description", e.target.value)
                }
              />
            </div>

            <div className="field-row">
              <div className="field">
                <label>Price (₹)</label>

                <input
                  type="number"
                  required
                  min="0"
                  value={form.price}
                  onChange={(e) =>
                    update("price", e.target.value)
                  }
                />
              </div>

              <div className="field">
                <label>
                  {isLand
                    ? "Land / Plot Type"
                    : "Property Type"}
                </label>

                <select
                  value={form.propertyType}
                  onChange={(e) =>
                    update("propertyType", e.target.value)
                  }
                >
                  {(isLand
                    ? LAND_TYPES
                    : BUILDING_TYPES
                  ).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-row">
              <div className="field">
                <label>Locality / Area</label>

                <input
                  value={form.location}
                  onChange={(e) =>
                    update("location", e.target.value)
                  }
                  placeholder="e.g. Kothrud"
                />
              </div>

              <div className="field">
                <label>City</label>

                <input
                  value={form.city}
                  onChange={(e) =>
                    update("city", e.target.value)
                  }
                  placeholder="e.g. Pune"
                />
              </div>
            </div>

            <div className="field">
              <label>State</label>

              <input
                value={form.state}
                onChange={(e) =>
                  update("state", e.target.value)
                }
                placeholder="e.g. Maharashtra"
              />
            </div>

            {!isLand && (
              <>
                <div className="field-row">
                  <div className="field">
                    <label>Area (sq.ft)</label>

                    <input
                      type="number"
                      value={form.area}
                      onChange={(e) =>
                        update("area", e.target.value)
                      }
                    />
                  </div>

                  <div className="field">
                    <label>Bedrooms</label>

                    <input
                      type="number"
                      min="0"
                      value={form.bedrooms}
                      onChange={(e) =>
                        update("bedrooms", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>Bathrooms</label>

                  <input
                    type="number"
                    min="0"
                    value={form.bathrooms}
                    onChange={(e) =>
                      update("bathrooms", e.target.value)
                    }
                  />
                </div>
              </>
            )}

            {isLand && (
              <>
                <div className="field-row">
                  <div className="field">
                    <label>Land Type</label>

                    <select
                      value={form.landType}
                      onChange={(e) =>
                        update("landType", e.target.value)
                      }
                    >
                      <option value="AGRICULTURAL">
                        Agricultural Land
                      </option>

                      <option value="RESIDENTIAL">
                        Residential Land
                      </option>

                      <option value="COMMERCIAL">
                        Commercial Land
                      </option>
                    </select>
                  </div>

                  <div className="field">
                    <label>Area Unit</label>

                    <select
                      value={form.areaUnit}
                      onChange={(e) =>
                        update("areaUnit", e.target.value)
                      }
                    >
                      <option value="SQFT">
                        Sq.ft
                      </option>

                      <option value="SQM">
                        Sq.m
                      </option>

                      <option value="ACRE">
                        Acre
                      </option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label>Plot Size</label>

                  <input
                    type="number"
                    value={form.plotSize}
                    onChange={(e) =>
                      update("plotSize", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <label>Location Details</label>

                  <textarea
                    rows={3}
                    value={form.locationDetails}
                    onChange={(e) =>
                      update(
                        "locationDetails",
                        e.target.value
                      )
                    }
                    placeholder="Landmark, road access, survey number, etc."
                  />
                </div>
              </>
            )}

            {/* Image Upload */}
            <div className="field">
              <label>
                Property Images
              </label>

              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
              />

              <small>
                Please upload minimum 2 and maximum 5 images.
              </small>
            </div>

            {/* Image Preview */}
            {previews.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "12px",
                  marginBottom: "20px",
                }}
              >
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    style={{
                      position: "relative",
                      width: "120px",
                      height: "90px",
                    }}
                  >
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1px solid #ddd",
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      style={{
                        position: "absolute",
                        top: "-8px",
                        right: "-8px",
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                      title="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={saving}
            >
              {saving
                ? "Uploading…"
                : isLand
                ? "List Land"
                : "Add Property"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}