# 🍎 FreshScan — AI Food Freshness Detector

A full-stack web application that detects food freshness from images using OpenRouter Vision API (GPT-4o-mini). Features a liquid glass UI built with React + TailwindCSS and an Express backend.

---

## 📁 Project Structure

```
AI_Food/
├── backend/
│   ├── server.js                # Express API server
│   ├── openrouterService.js     # OpenRouter Vision integration
│   ├── package.json
│   ├── .env                     # Environment variables (add your key here)
│   ├── .env.example
│   └── data/
│       └── predictions.json     # Local prediction history store
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # Main application component
│       ├── index.css            # Liquid glass theme + Tailwind
│       └── components/
│           ├── UploadComponent.jsx   # Image upload with drag & drop
│           ├── ResultCard.jsx        # Freshness analysis display
│           └── HistoryPanel.jsx      # Prediction history list
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- An **OpenRouter API key** — get one at [https://openrouter.ai/keys](https://openrouter.ai/keys)

### 1. Set Up the API Key

Edit `backend/.env` and add your OpenRouter API key:

```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
PORT=5000
```

### 2. Install & Run the Backend

```bash
cd backend
npm install
npm run dev
```

The API server starts at **http://localhost:5000**.

### 3. Install & Run the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**.

---

## 🔌 API Endpoints

| Method   | Endpoint        | Description                         |
| -------- | --------------- | ----------------------------------- |
| `POST`   | `/api/analyze`  | Upload image for freshness analysis |
| `GET`    | `/api/history`  | Get prediction history              |
| `DELETE` | `/api/history`  | Clear all prediction history        |
| `GET`    | `/api/health`   | Health check                        |

### Example Response

```json
{
  "id": "m1abc2xyz",
  "timestamp": "2026-02-11T10:30:00.000Z",
  "filename": "apple.jpg",
  "fileSize": 245000,
  "result": {
    "food_items": [
      {
        "food_type": "Apple",
        "freshness_score": 85,
        "class": "Fresh",
        "confidence": 92,
        "reasons": ["Vibrant red color", "Smooth skin texture", "No visible bruising"],
        "estimated_remaining_shelf_life": "5-7 days",
        "storage_recommendation": "Store in refrigerator crisper drawer at 1-4°C"
      }
    ]
  }
}
```

---

## ✨ Features

- **Drag & drop** image upload with preview
- **Real-time AI analysis** via OpenRouter Vision API
- **Freshness score** with animated progress bars
- **Classification**: Fresh / Slightly Spoiled / Spoiled
- **Detailed observations**: mold, discoloration, texture issues
- **Shelf life estimate** and **storage recommendations**
- **Prediction history** panel with clickable entries
- **Liquid glass UI** — frosted glass cards, backdrop blur, animated gradients
- **Responsive** — works on mobile and desktop
- **Error handling** — API timeouts, invalid files, JSON validation

---

## 🛠 Tech Stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | React 18, Vite, TailwindCSS, Axios          |
| Backend  | Node.js, Express, Multer                     |
| AI       | OpenRouter API (openai/gpt-4o-mini)          |
| Storage  | Local JSON file                              |

---

## 📝 License

MIT
