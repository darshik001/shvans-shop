// Fallback images for products when their primary image is missing or fails to load.
// Remove this file and its imports to disable fallback images.
export const getProductFallbackImage = (productName = "") => {
  const name = productName.toLowerCase();
  if (name.includes("daybreak")) return "/shvans-daybreak.png";
  if (name.includes("ember")) return "/shvans-ember-noir.png";
  return null;
};

export const handleProductImageError = (e, productName = "") => {
  const fallback = getProductFallbackImage(productName);
  if (fallback) {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallback;
  }
};
