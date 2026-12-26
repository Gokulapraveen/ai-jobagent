import { useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("");

  async function search() {
    setStatus("Searching...");
    try {
      const r = await fetch("http://localhost:5000/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setJobs(data);
      setStatus(data.length ? "" : "No jobs found");
    } catch (e) {
      setStatus(e.message);
    }
  }

  return (
    <div>
      <h1>AI Job Agent</h1>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Java jobs in Chennai" />
      <button onClick={search}>Search</button>
      <p>{status}</p>
      {jobs.map(j => (
        <div key={j.id}>
          <h3><a href={j.link} target="_blank">{j.title}</a></h3>
          <p>{j.company}, {j.location}</p>
          <p>{j.why}</p>
        </div>
      ))}
    </div>
  );
}