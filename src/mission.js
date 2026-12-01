const MISSION_PLAYBOOK = [
  {
    id: "study",
    label: "Study or coding setup",
    terms: ["study", "student", "coding", "code", "programming", "desk", "workspace", "focus", "work", "productivity", "organize", "organized"],
    productIds: ["orbit-desk-lamp", "focus-timer", "arc-cable-tray", "field-notebook-set"],
    reasons: {
      "orbit-desk-lamp": "A dedicated desk light for long work sessions.",
      "focus-timer": "A screen-free way to structure focused work blocks.",
      "arc-cable-tray": "Keeps desk cables out of the way.",
      "field-notebook-set": "Gives plans and quick notes a physical home."
    }
  },
  {
    id: "travel",
    label: "Travel and everyday carry",
    terms: ["travel", "trip", "weekend", "commute", "overnight", "packing", "pack", "flight", "carry", "bag"],
    productIds: ["linen-weekender", "moss-tote", "field-notebook-set"],
    reasons: {
      "linen-weekender": "A roomy carryall designed for short trips.",
      "moss-tote": "A washable everyday bag for the things you carry most.",
      "field-notebook-set": "Useful for itineraries, lists, and travel notes."
    }
  },
  {
    id: "gift",
    label: "Thoughtful gift",
    terms: ["gift", "present", "birthday", "host", "thank", "teacher", "colleague", "housewarming"],
    productIds: ["commonplace-book", "field-notebook-set", "ceramic-brew-set", "quiet-hour-candle"],
    reasons: {
      "commonplace-book": "A personal keepsake for notes, ideas, and memories.",
      "field-notebook-set": "A practical set that suits planners and note-takers.",
      "ceramic-brew-set": "A complete little ritual for someone who enjoys coffee or tea.",
      "quiet-hour-candle": "A simple home gift with a calm evening use."
    }
  },
  {
    id: "reset",
    label: "Rest and evening reset",
    terms: ["calm", "evening", "night", "sleep", "relax", "rest", "wind", "unwind", "self-care"],
    productIds: ["quiet-hour-candle", "linen-eye-mask", "cloud-hoodie"],
    reasons: {
      "quiet-hour-candle": "Adds a gentle scent cue to an evening routine.",
      "linen-eye-mask": "A soft eye mask for a quieter rest routine.",
      "cloud-hoodie": "A comfortable layer for downtime."
    }
  },
  {
    id: "morning",
    label: "Morning routine",
    terms: ["morning", "coffee", "tea", "breakfast", "sun", "skincare", "skin", "daily routine"],
    productIds: ["ceramic-brew-set", "everyday-spf", "field-notebook-set"],
    reasons: {
      "ceramic-brew-set": "Builds a simple pour-over coffee or tea ritual.",
      "everyday-spf": "A practical daily sun-protection essential.",
      "field-notebook-set": "A small place to plan the day ahead."
    }
  }
];

const STOP_WORDS = new Set(["a", "an", "and", "for", "the", "to", "with", "my", "me", "i", "need", "want", "under", "around", "that", "this", "some", "something", "make", "build", "get", "good", "routine"]);

function tokenize(value) {
  return String(value || "").toLowerCase().match(/[a-z0-9]+/g)?.filter((word) => word.length > 2 && !STOP_WORDS.has(word)) || [];
}

function priorityScore(product, fitScore, priority) {
  const ratingScore = (Number(product.rating || 0) / 5) * 100;
  const priceScore = Math.max(0, 100 - (Number(product.price || 0) / 6000) * 100);
  if (priority === "rated") return fitScore * 0.35 + ratingScore * 0.65;
  if (priority === "value") return fitScore * 0.55 + priceScore * 0.45;
  return fitScore * 0.72 + ratingScore * 0.28;
}

export function buildShoppingMission({ products = [], prompt = "", budget = 5000, priority = "balanced" } = {}) {
  const words = tokenize(prompt);
  const cleanBudget = Math.max(0, Number(budget) || 0);
  const selectedPlaybook = MISSION_PLAYBOOK.find((mission) => mission.terms.some((term) => {
    const normalized = term.toLowerCase();
    return normalized.includes(" ") ? String(prompt).toLowerCase().includes(normalized) : words.includes(normalized);
  }));

  const candidates = products
    .filter((product) => Number(product.stock) > 0)
    .map((product) => {
      const searchable = `${product.name || ""} ${product.category || ""} ${product.description || ""} ${product.details || ""}`.toLowerCase();
      const directMatches = words.filter((word) => searchable.includes(word));
      const playbookMatch = Boolean(selectedPlaybook?.productIds.includes(product.id));
      const categoryMatch = selectedPlaybook && selectedPlaybook.id === "study" && ["Workspace", "Reading"].includes(product.category);
      const playbookPosition = selectedPlaybook?.productIds.indexOf(product.id) ?? -1;
      const playbookBonus = playbookPosition >= 0 ? (selectedPlaybook.productIds.length - playbookPosition) * 14 : 0;
      const fitScore = Math.min(99, (playbookMatch ? 54 : categoryMatch ? 53 : 35) + playbookBonus + directMatches.length * 9 + (Number(product.rating || 0) - 4) * 5);
      const reason = selectedPlaybook?.reasons[product.id]
        || (directMatches.length ? `Matches your request through ${directMatches.slice(0, 2).join(" and ")}.` : "A popular catalogue pick while your request is broad.");
      return { ...product, fitScore: Math.round(fitScore), missionScore: priorityScore(product, fitScore, priority), missionReason: reason, playbookMatch, categoryMatch: Boolean(categoryMatch) };
    })
    .sort((a, b) => b.missionScore - a.missionScore || a.price - b.price);

  const specificMatches = selectedPlaybook || words.some((word) => candidates.some((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(word)));
  const ranked = selectedPlaybook ? candidates.filter((product) => product.playbookMatch || product.categoryMatch) : specificMatches ? candidates.filter((product) => product.fitScore >= 44) : candidates;
  const picked = [];
  let remaining = cleanBudget;

  for (const product of ranked) {
    if (picked.length >= 3) break;
    if (product.price <= remaining) {
      picked.push(product);
      remaining -= product.price;
    }
  }

  return {
    label: selectedPlaybook?.label || (specificMatches ? "Your tailored shortlist" : "Popular starting points"),
    items: picked,
    total: picked.reduce((sum, product) => sum + product.price, 0),
    budget: cleanBudget,
    remaining,
    specificMatches,
    matchedCount: ranked.length,
    priority
  };
}
