export const getInitials = (name = "") =>
  name
    .split(/[\s,]+/)
    .filter((word) => word && !["of", "and", "the"].includes(word.toLowerCase()))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

export const formatCategory = (cat = "") =>
  cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "";
