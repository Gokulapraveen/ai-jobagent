require("dotenv").config();
const express = require("express");
const app = express();
app.use(require("cors")(), express.json());

async function ask(prompt) {
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error.message);require("dotenv").config();
const express = require("express");
const app = express();
app.use(require("cors")(), express.json());

async function ask(prompt) {
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_KEY },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error.message);
  return JSON.parse(data.candidates[0].content.parts.map(p => p.text || "").join(""));
}

app.post("/search", async (req, res) => {
  try {
    const q = await ask(`Return JSON {"what": job role, "where": city} for: "${req.body.query}". Use the main city, not a neighbourhood.`);
    const params = new URLSearchParams({
      app_id: process.env.ADZUNA_ID, app_key: process.env.ADZUNA_KEY,
      what: q.what, where: q.where, results_per_page: 10
    });
    const found = await (await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`)).json();
    if (!found.results) throw new Error("Adzuna: " + JSON.stringify(found));
    const jobs = found.results.map((j, id) => ({
      id, title: j.title, company: j.company?.display_name,
      location: j.location?.display_name, link: j.redirect_url, about: j.description
    }));
    const ranked = await ask(`Request: "${req.body.query}". Rank these jobs, best first. Return a JSON array of {"id", "why"}. Jobs: ${JSON.stringify(jobs)}`);
    res.json(ranked.map(x => ({ ...jobs[x.id], why: x.why })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(5000, () => console.log("Server on 5000"));
  return JSON.parse(data.candidates[0].content.parts.map(p => p.text || "").join(""));
}

app.post("/search", async (req, res) => {
  try {
    const q = await ask(`Return JSON {"what": job role, "where": city} for: "${req.body.query}". Use the main city, not a neighbourhood.`);
    const params = new URLSearchParams({
      app_id: process.env.ADZUNA_ID, app_key: process.env.ADZUNA_KEY,
      what: q.what, where: q.where, results_per_page: 10
    });
    const found = await (await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params}`)).json();
    const jobs = found.results.map((j, id) => ({
      id, title: j.title, company: j.company?.display_name,
      location: j.location?.display_name, link: j.redirect_url, about: j.description
    }));
    const ranked = await ask(`Request: "${req.body.query}". Rank these jobs, best first. Return a JSON array of {"id", "why"}. Jobs: ${JSON.stringify(jobs)}`);
    res.json(ranked.map(x => ({ ...jobs[x.id], why: x.why })));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(5000, () => console.log("Server on 5000"));