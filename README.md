
# 🎬 Smart B-Roll Inserter

Generate an intelligent, structured **B-roll insertion plan** for a given A-roll video using semantic understanding and AI-based reasoning.

The system analyzes spoken content, matches it with relevant B-roll clips, and produces a clear **timeline plan** explaining **when**, **what**, and **why** each B-roll should be inserted.

---

##  Features

- A-roll transcription with timestamps  
- Semantic understanding using embeddings  
- Intelligent (non-random) B-roll selection  
- Context-aware explanation for each insertion  
- Simple React UI to trigger and visualize the plan  
- JSON-based timeline output  

---

##  Tech Stack

**Backend**
- Node.js
- Express
- OpenAI APIs (transcription, embeddings, reasoning)

**Frontend**
- React
- Vite

---

##  Project Structure

```text

Smart_Roll_Inserter/
├── README.md
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── index.js
│       ├── generatePlan.js
│       └── utils.js
└── frontend/
    ├── package.json
    ├── package-lock.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        └── main.jsx


```

---

##  Setup Instructions

### Prerequisites

* Node.js (v18+)
* npm
* OpenAI API key

---

##  Environment Variables

Create a `.env` file inside the `backend` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

>  Do not commit the `.env` file.

---

##  Running the Backend

```bash
cd backend
npm install
npm start
```

Backend runs at:

```
http://localhost:3001
```

---

##  Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

##  Frontend Usage

The frontend allows you to:

* Trigger timeline plan generation
* View the A-roll transcript with timestamps
* View proposed B-roll insertions

For the scope of this assignment, the provided A-roll and B-roll assets are configured as inputs.
The UI can be easily extended to accept user-provided URLs or file uploads.

---

##  Output Artifacts

### Timeline Plan (JSON)

The backend outputs a structured JSON object describing the B-roll plan.

```json
{
  "insertions": [
    {
      "start_sec": 14.5,
      "duration_sec": 2.5,
      "broll_id": "broll_3",
      "confidence": 0.21,
      "reason": "The uncovered food visual reinforces the speaker’s mention of hygiene concerns."
    }
  ]
}
```

Each insertion includes:

* Timestamp
* Duration
* Selected B-roll clip
* Confidence score
* Explanation for the choice

The frontend renders this JSON in a table for readability.






##  Notes

* B-roll insertions are spaced to avoid overuse
* Insertions are avoided during critical speaking moments
* Semantic matching is used instead of random placement

---

##  Summary

This project demonstrates how AI-driven semantic understanding can be used to automatically plan editorial B-roll insertions, focusing on clarity, relevance, and explainability rather than visual rendering.



