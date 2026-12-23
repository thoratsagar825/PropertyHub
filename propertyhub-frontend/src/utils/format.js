export function formatPrice(price) {
  if (price === null || price === undefined) return "Price on request";
  const num = Number(price);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function formatPropertyType(type) {
  if (!type) return "";
  const map = {
    HOUSE: "House",
    APARTMENT: "Apartment",
    FLAT: "Flat",
    VILLA: "Villa",
    COMMERCIAL: "Commercial",
    PLOT: "Plot",
    LAND: "Land",
  };
  return map[type] || type;
}

export function formatAreaUnit(unit) {
  const map = { SQFT: "sq.ft", SQM: "sq.m", ACRE: "acre" };
  return map[unit] || "";
}

export function isLandType(type) {
  return type === "LAND" || type === "PLOT";
}

export function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function buildWhatsappLink(whatsappNumber, propertyTitle) {
  const digits = (whatsappNumber || "").replace(/\D/g, "");
  const message = encodeURIComponent(
    `Hello, I am interested in your property listed on PropertyHub.` +
      (propertyTitle ? ` (${propertyTitle})` : "")
  );
  return `https://wa.me/${digits}?text=${message}`;
}
