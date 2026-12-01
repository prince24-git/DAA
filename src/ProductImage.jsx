import React, { useEffect, useState } from "react";

export default function ProductImage({ product, eager = false, sizes }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [product.image]);
  if (!product.image || failed) {
    return <span className="image-fallback" role="img" aria-label={`${product.name} image unavailable`}>{product.glyph}</span>;
  }
  return <img className="product-img" src={product.image} alt={product.imageAlt || product.name} width="800" height="800" sizes={sizes} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(true)} />;
}
