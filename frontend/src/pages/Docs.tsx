import React, { useState } from "react";
import Layout from "../components/Layout";

export default function Docs() {
  const [selectedEndpoint, setSelectedEndpoint] = useState("tts");

  const apiKey = "vapi_YOUR_API_KEY_HERE";

  const endpoints = {
    tts: {
      title: "Text-to-Speech",
      method: "POST",
      path: "/v1/tts",
      description: "Convert text to speech in French",
      requestBody: {
        text: "string (1-5000 characters, required)",
        voice: "string (optional, default: fr_FR-siwis-medium)",
        format: "string (optional, wav|mp3|ogg, default: wav)",
      },
      example: `curl -X POST https://api.vocalcloud.space/v1/tts \\
  -H "x-api-key: ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Bonjour, ceci est un test de synthèse vocale",
    "voice": "fr_FR-siwis-medium",
    "format": "wav"
  }' \\
  --output audio.wav`,
      response: "Binary audio file (WAV/MP3/OGG)",
    },
    stt: {
      title: "Speech-to-Text",
      method: "POST",
      path: "/v1/stt",
      description: "Transcribe audio to text",
      requestBody: {
        audio: "file (multipart/form-data, required)",
        language: "string (optional, default: fr)",
      },
      example: `curl -X POST https://api.vocalcloud.space/v1/stt \\
  -H "x-api-key: ${apiKey}" \\
  -F "audio=@recording.wav" \\
  -F "language=fr"`,
      response: JSON.stringify({ text: "Transcribed text here", language: "fr", confidence: 0.95 }, null, 2),
    },
    stats: {
      title: "Usage Statistics",
      method: "GET",
      path: "/v1/stats",
      description: "Get your API usage statistics",
      requestBody: null,
      example: `curl https://api.vocalcloud.space/v1/stats \\
  -H "x-api-key: ${apiKey}"`,
      response: JSON.stringify({
        totalRequests: 1250,
        ttsRequests: 875,
        sttRequests: 375,
        totalCost: 25.0,
        chartData: [{ date: "2025-11-01", tts: 120, stt: 45 }],
      }, null, 2),
    },
  };

  const voices = [
    { id: "fr_FR-siwis-medium", name: "Siwis (Female, Medium)" },
    { id: "fr_FR-upmc-medium", name: "UPMC (Female, Medium)" },
    { id: "fr_FR-tom-medium", name: "Tom (Male, Medium)" },
  ];

  const currentEndpoint = endpoints[selectedEndpoint as keyof typeof endpoints];

  return (
    <Layout>
      <div style={{ padding: "2rem", color: "white", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "bold", margin: 0, marginBottom: "0.5rem" }}>
            📚 API Documentation
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "1.125rem", margin: 0 }}>
            Complete guide to integrate Voice API into your applications
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "2rem" }}>
          {/* Sidebar */}
          <div>
            <div style={{ backgroundColor: "#1e293b", padding: "1.5rem", borderRadius: "0.5rem", position: "sticky", top: "100px" }}>
              <h3 style={{ margin: "0 0 1rem 0", fontSize: "1.125rem" }}>Endpoints</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {Object.keys(endpoints).map((key) => (
                  <button
                    key={key}
                    onClick={() => setSelectedEndpoint(key)}
                    style={{
                      padding: "0.75rem 1rem",
                      backgroundColor: selectedEndpoint === key ? "#3b82f6" : "transparent",
                      color: "white",
                      border: "none",
                      borderRadius: "0.375rem",
                      cursor: "pointer",
                      textAlign: "left",
                      fontWeight: selectedEndpoint === key ? "600" : "400",
                      transition: "all 0.2s",
                    }}
                  >
                    {endpoints[key as keyof typeof endpoints].title}
                  </button>
                ))}
              </div>

              <div style={{ marginTop: "2rem", padding: "1rem", backgroundColor: "#0f172a", borderRadius: "0.375rem" }}>
                <div style={{ fontSize: "0.875rem", color: "#94a3b8", marginBottom: "0.5rem" }}>Base URL</div>
                <code style={{ color: "#3b82f6", fontSize: "0.875rem" }}>
                  https://api.vocalcloud.space
                </code>
              </div>

              <div style={{ marginTop: "1rem", padding: "1rem", backgroundColor: "#0f172a", borderRadius: "0.375rem" }}>
                <div style={{ fontSize: "0.875rem", color: "#94a3b8", marginBottom: "0.5rem" }}>Authentication</div>
                <code style={{ color: "#10b981", fontSize: "0.875rem" }}>
                  x-api-key: YOUR_KEY
                </code>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div>
            {/* Endpoint Details */}
            <div style={{ backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                <span
                  style={{
                    padding: "0.375rem 0.75rem",
                    backgroundColor: currentEndpoint.method === "GET" ? "#10b981" : "#3b82f6",
                    borderRadius: "0.25rem",
                    fontSize: "0.875rem",
                    fontWeight: "600",
                  }}
                >
                  {currentEndpoint.method}
                </span>
                <code style={{ fontSize: "1.125rem", color: "#cbd5e1" }}>{currentEndpoint.path}</code>
              </div>

              <h2 style={{ fontSize: "1.75rem", fontWeight: "bold", margin: "0 0 1rem 0" }}>
                {currentEndpoint.title}
              </h2>

              <p style={{ color: "#94a3b8", fontSize: "1.0625rem", lineHeight: "1.6" }}>
                {currentEndpoint.description}
              </p>
            </div>

            {/* Request Parameters */}
            {currentEndpoint.requestBody && (
              <div style={{ backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "600", margin: "0 0 1rem 0" }}>Request Body</h3>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #334155" }}>
                      <th style={{ padding: "0.75rem", textAlign: "left", color: "#94a3b8", fontSize: "0.875rem" }}>
                        Parameter
                      </th>
                      <th style={{ padding: "0.75rem", textAlign: "left", color: "#94a3b8", fontSize: "0.875rem" }}>
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(currentEndpoint.requestBody).map(([param, desc]) => (
                      <tr key={param} style={{ borderBottom: "1px solid #334155" }}>
                        <td style={{ padding: "0.75rem" }}>
                          <code style={{ color: "#3b82f6" }}>{param}</code>
                        </td>
                        <td style={{ padding: "0.75rem", color: "#cbd5e1" }}>{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Available Voices (for TTS) */}
            {selectedEndpoint === "tts" && (
              <div style={{ backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "600", margin: "0 0 1rem 0" }}>Available Voices</h3>
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {voices.map((voice) => (
                    <div
                      key={voice.id}
                      style={{
                        padding: "1rem",
                        backgroundColor: "#0f172a",
                        borderRadius: "0.375rem",
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>{voice.name}</span>
                      <code style={{ color: "#64748b", fontSize: "0.875rem" }}>{voice.id}</code>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Code Example */}
            <div style={{ backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "600", margin: "0 0 1rem 0" }}>Example Request</h3>
              <div style={{ backgroundColor: "#0f172a", padding: "1.5rem", borderRadius: "0.375rem", overflow: "auto" }}>
                <pre style={{ margin: 0, color: "#cbd5e1", fontSize: "0.875rem", fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
                  {currentEndpoint.example}
                </pre>
              </div>
            </div>

            {/* Response Example */}
            <div style={{ backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "600", margin: "0 0 1rem 0" }}>Response</h3>
              <div style={{ backgroundColor: "#0f172a", padding: "1.5rem", borderRadius: "0.375rem", overflow: "auto" }}>
                <pre style={{ margin: 0, color: "#10b981", fontSize: "0.875rem", fontFamily: "monospace", whiteSpace: "pre-wrap" }}>
                  {currentEndpoint.response}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Start Section */}
        <div style={{ marginTop: "3rem", backgroundColor: "#1e293b", padding: "2rem", borderRadius: "0.5rem" }}>
          <h2 style={{ fontSize: "1.75rem", fontWeight: "bold", margin: "0 0 1.5rem 0" }}>🚀 Quick Start</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem" }}>
            <div>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>1️⃣</div>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>Get API Key</h3>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9375rem" }}>
                Create an API key from the Keys page
              </p>
            </div>
            <div>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>2️⃣</div>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>Make Request</h3>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9375rem" }}>
                Use the examples above with your API key
              </p>
            </div>
            <div>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>3️⃣</div>
              <h3 style={{ fontSize: "1.125rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>Monitor Usage</h3>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: "0.9375rem" }}>
                Track your usage in the Dashboard
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
