const numberWords = { one: 1, two: 2, three: 3, four: 4, five: 5 };

const tens = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

function amountFrom(text) {
  const k = text.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (k) return Math.round(Number(k[1]) * 1000);
  const numeric = text.match(/\d[\d,]*/)?.[0];
  if (numeric) return Number(numeric.replace(/,/g, ""));
  const spoken = text.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty)(?:[ -](one|two|three|four|five|six|seven|eight|nine))?\s+(thousand|hundred)\b/);
  if (spoken) {
    const small = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15 };
    const base = (tens[spoken[1]] || small[spoken[1]]) + (small[spoken[2]] || 0);
    return base * (spoken[3] === "thousand" ? 1000 : 100);
  }
  const word = text.match(/\b(one|two|three|four|five)\b/);
  return word ? numberWords[word[1]] : null;
}

export function parseIntent(input) {
  const text = input.trim().toLowerCase().replace(/[?!.,]/g, "");
  if (!text) return { type: "unknown", text };

  if (/\b(go to|open|take me to) (the )?(home|homepage)\b/.test(text)) return { type: "navigate", target: "home" };
  if (/\b(open|show|what('?s| is in)) (my )?(cart|bag)\b/.test(text)) return { type: "cart", action: "show" };
  if (/\b(go to|open|show) (my )?wishlist\b/.test(text)) return { type: "wishlist", action: "show" };
  if (/\b(show|go to|open) (my )?orders?\b/.test(text)) return { type: "navigate", target: "orders" };
  if (/\b(open|go to|show) (my )?account\b/.test(text)) return { type: "navigate", target: "account" };

  if (/\b(clear|empty|remove everything from) (my )?(cart|bag)\b/.test(text)) return { type: "cart", action: "clear" };
  if (/\b(remove|delete) (this|that|the item|an item)? from (my )?(cart|bag)\b/.test(text)) return { type: "cart", action: "remove" };
  if (/\b(add|put) (this|that|the item|it) (to|in) (my )?(cart|bag)\b/.test(text) || /\b(add|put) .+ (to|in) (my )?(cart|bag)\b/.test(text)) return { type: "cart", action: "add", quantity: amountFrom(text) || 1, query: text.replace(/.*?\b(add|put)\b/, "").replace(/\b(to|in) (my )?(cart|bag)\b.*/, "").trim() };

  if (/\b(remove|delete|unsave) (this|that|the item|it) from (my )?wishlist\b/.test(text)) return { type: "wishlist", action: "remove" };
  if (/\b(add|save) (this|that|the item|it) to (my )?wishlist\b/.test(text)) return { type: "wishlist", action: "add" };

  if (/\b(tell me more|read|describe) (about )?(this|that|the product|item)\b/.test(text)) return { type: "detail", action: "description" };
  if (/\b(what is|what's) (the )?price\b/.test(text)) return { type: "detail", action: "price" };
  if (/\b(show|find) (me )?(similar|related) products?\b/.test(text) || /\bsimilar to this\b/.test(text)) return { type: "recommendations", action: "similar" };

  if (/\b(show|find|give|suggest|recommend) (me )?(something|a gift|products?|items?|the best)?/.test(text) && /\b(recommend|suggest|gift|trending|popular)\b/.test(text)) {
    return { type: "recommendations", action: text.includes("trending") || text.includes("popular") ? "trending" : "recommend", priceMax: amountFrom(text.match(/under|below|less than/) ? text : "") };
  }
  if (/\b(show|find) discounted products?\b/.test(text)) return { type: "filter", filter: "discounted" };
  if (/\b(sort|order) (it )?by price(,| )?(low|lowest|cheapest) to (high|highest)\b/.test(text) || /\b(low to high)\b/.test(text)) return { type: "filter", filter: "price-asc" };
  if (/\b(sort|order) (it )?by price(,| )?(high|highest) to (low|lowest)\b/.test(text) || /\b(high to low)\b/.test(text)) return { type: "filter", filter: "price-desc" };
  if (/\b(highest[- ]rated|top rated|best rated)\b/.test(text)) return { type: "filter", filter: "rating" };
  if (/\b(under|below|less than|within|upto|up to)\s*(rs\.?|inr|₹)?\s*(\d|(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty)\b)/.test(text)) return { type: "filter", filter: "price-max", priceMax: amountFrom(text.replace(/.*?\b(under|below|less than|within|upto|up to)\b/, "")) };

  const categoryMatch = text.match(/\b(workspace|home|carry|wellbeing|reading|electronics)\b/);
  if (categoryMatch && /\b(category|products?|items?|find|show)\b/.test(text)) return { type: "filter", filter: "category", category: categoryMatch[1] };
  if (/\b(find|search|show|look for)\b/.test(text)) return { type: "search", query: text.replace(/.*?\b(find|search|show|look for)\b/, "").replace(/\b(products?|items?)\b/, "").trim() };

  return { type: "unknown", text };
}
