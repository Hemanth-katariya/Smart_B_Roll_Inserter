import { useState } from "react";

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function generatePlan() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:3001/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          a_roll: {
            url: "https://fzuudapb1wvjxbrr.public.blob.vercel-storage.com/food_quality_ugc/a_roll.mp4",
            metadata: "Food hygiene awareness message",
          },
          b_rolls: [
            { id: "broll_1", metadata: "Street food stalls" },
            { id: "broll_2", metadata: "Takeaway containers" },
            { id: "broll_3", metadata: "Uncovered food hygiene issue" },
            { id: "broll_4", metadata: "Clean kitchen" },
            { id: "broll_5", metadata: "Clean restaurant" },
            { id: "broll_6", metadata: "Healthy dining setup" },
          ],
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("Failed to generate plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Smart B-Roll Inserter</h1>

      <button onClick={generatePlan} disabled={loading}>
        {loading ? "Processing..." : "Generate Plan"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <>
          <h2>Transcript</h2>
          <ul>
            {result.transcript.map((t, i) => (
              <li key={i}>
                [{t.start.toFixed(1)} – {t.end.toFixed(1)}] {t.text}
              </li>
            ))}
          </ul>

          <h2>B-Roll Insertions</h2>
          <table border="1" cellPadding="6">
            <thead>
              <tr>
                <th>Start </th>
                <th>Duration </th>
                <th>B-Roll</th>
                <th>Confidence</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {result.insertions.map((ins, i) => (
                <tr key={i}>
                  <td>{ins.start_sec}</td>
                  <td>{ins.duration_sec}</td>
                  <td>{ins.broll_id}</td>
                  <td>{ins.confidence}</td>
                  <td>{ins.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
