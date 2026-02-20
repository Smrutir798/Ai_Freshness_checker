const fetch = require("node-fetch");

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const SYSTEM_PROMPT = `You are an expert food quality inspector, nutritionist, and chef. Analyze the provided food image and determine its freshness, nutritional value, and suggest recipes.

You MUST respond ONLY with valid JSON in exactly this format (no markdown, no explanation, no extra text):
{
  "food_items": [
    {
      "food_type": "name of the food item",
      "freshness_score": 0-100,
      "class": "Fresh | Slightly Spoiled | Spoiled",
      "confidence": 0-100,
      "reasons": ["reason1", "reason2"],
      "estimated_remaining_shelf_life": "e.g. 3-5 days",
      "storage_recommendation": "e.g. Refrigerate at 4°C",
      "nutrition": {
        "calories": "approximate calories per 100g",
        "protein": "grams per 100g",
        "carbs": "grams per 100g",
        "fat": "grams per 100g",
        "fiber": "grams per 100g",
        "vitamins": ["Vitamin A", "Vitamin C", etc],
        "health_benefits": ["benefit1", "benefit2"]
      },
      "recipes": [
        {
          "name": "Recipe name",
          "difficulty": "Easy | Medium | Hard",
          "time": "e.g. 15 mins",
          "description": "Brief description of the dish"
        }
      ]
    }
  ]
}

Rules:
- freshness_score: 0 = completely spoiled, 100 = perfectly fresh
- class must be exactly one of: "Fresh", "Slightly Spoiled", "Spoiled"
- confidence: your confidence percentage in the assessment
- reasons: list visible indicators (color, texture, mold, odor signs, bruising, discoloration, wilting, etc.)
- nutrition: provide approximate nutritional information per 100g serving
- recipes: suggest 2-3 recipes appropriate for the freshness level (quick-use recipes for slightly spoiled items)
- If multiple food items are visible, include each as a separate entry
- Be precise and scientific in your analysis`;

/**
 * Analyze a food image using OpenRouter Vision API
 * @param {string} base64Image - Base64 encoded image string
 * @param {string} mimeType - MIME type of the image (e.g., image/jpeg)
 * @returns {Promise<object>} Parsed food freshness analysis
 */
async function analyzeFood(base64Image, mimeType) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey || apiKey === "your_openrouter_api_key_here") {
    throw new Error(
      "OPENROUTER_API_KEY is not configured. Please set it in the .env file."
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "Food Freshness Detector",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze the freshness of the food in this image. Respond ONLY with the JSON object.",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        max_tokens: 2048,
        temperature: 0.2,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("OpenRouter API error:", response.status, errorBody);
      throw new Error(
        `OpenRouter API returned status ${response.status}: ${errorBody}`
      );
    }

    const data = await response.json();

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Unexpected response structure from OpenRouter API");
    }

    const content = data.choices[0].message.content.trim();
    return parseAnalysisResponse(content);
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === "AbortError") {
      throw new Error("OpenRouter API request timed out after 60 seconds");
    }
    throw err;
  }
}

/**
 * Safely parse the JSON response from the vision model
 * @param {string} raw - Raw string from the model
 * @returns {object} Validated JSON object
 */
function parseAnalysisResponse(raw) {
  // Strip markdown code fences if present
  let cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "");
  cleaned = cleaned.trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Try to extract JSON object from the string
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        throw new Error("Failed to parse AI response as JSON");
      }
    } else {
      throw new Error("No JSON object found in AI response");
    }
  }

  // Validate structure
  if (!parsed.food_items || !Array.isArray(parsed.food_items)) {
    throw new Error("Invalid response: missing food_items array");
  }

  const validClasses = ["Fresh", "Slightly Spoiled", "Spoiled"];

  parsed.food_items = parsed.food_items.map((item, idx) => ({
    food_type: String(item.food_type || `Unknown Food ${idx + 1}`),
    freshness_score: clamp(Number(item.freshness_score) || 0, 0, 100),
    class: validClasses.includes(item.class) ? item.class : "Fresh",
    confidence: clamp(Number(item.confidence) || 0, 0, 100),
    reasons: Array.isArray(item.reasons)
      ? item.reasons.map(String)
      : ["No specific reasons provided"],
    estimated_remaining_shelf_life: String(
      item.estimated_remaining_shelf_life || "Unknown"
    ),
    storage_recommendation: String(
      item.storage_recommendation || "Store properly"
    ),
    nutrition: item.nutrition ? {
      calories: String(item.nutrition.calories || "N/A"),
      protein: String(item.nutrition.protein || "N/A"),
      carbs: String(item.nutrition.carbs || "N/A"),
      fat: String(item.nutrition.fat || "N/A"),
      fiber: String(item.nutrition.fiber || "N/A"),
      vitamins: Array.isArray(item.nutrition.vitamins) 
        ? item.nutrition.vitamins.map(String) 
        : [],
      health_benefits: Array.isArray(item.nutrition.health_benefits)
        ? item.nutrition.health_benefits.map(String)
        : [],
    } : null,
    recipes: Array.isArray(item.recipes) 
      ? item.recipes.map(r => ({
          name: String(r.name || "Recipe"),
          difficulty: String(r.difficulty || "Easy"),
          time: String(r.time || "30 mins"),
          description: String(r.description || ""),
        }))
      : [],
  }));

  return parsed;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

module.exports = { analyzeFood };
