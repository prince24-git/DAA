const synonyms = {
  headphones: ["audio", "carry"],
  laptop: ["workspace"],
  electronics: ["workspace"],
  desk: ["workspace"],
  gift: ["giftable", "reading", "home"]
};

function terms(query) {
  return query.toLowerCase().split(/\W+/).filter((term) => term.length > 1);
}

export function rankProducts(products, query) {
  const words = terms(query);
  return products.map((product) => {
    const haystack = `${product.name} ${product.category} ${product.description} ${product.tag || ""}`.toLowerCase();
    const score = words.reduce((total, word) => {
      const aliases = synonyms[word] || [];
      return total + (haystack.includes(word) ? 3 : 0) + aliases.reduce((sum, alias) => sum + (haystack.includes(alias) ? 1 : 0), 0);
    }, 0);
    return { product, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score || b.product.rating - a.product.rating || b.product.popularity - a.product.popularity);
}

export function matchProducts(products, query) {
  const ranked = rankProducts(products, query);
  if (!ranked.length) return { products: [], best: null, ambiguous: false };
  const bestScore = ranked[0].score;
  const top = ranked.filter((item) => item.score === bestScore).slice(0, 4).map((item) => item.product);
  return { products: ranked.slice(0, 4).map((item) => item.product), best: top[0], ambiguous: top.length > 1 };
}
