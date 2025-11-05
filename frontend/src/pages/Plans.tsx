import React from "react";
import Layout from "../components/Layout";

export default function Plans() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      requests: "10,000",
      features: ["TTS & STT", "Basic Support", "Community Access"],
    },
    {
      name: "Pro",
      price: "$29",
      requests: "100,000",
      features: ["Everything in Free", "Priority Support", "Custom Voices", "Analytics"],
      popular: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      requests: "Unlimited",
      features: ["Everything in Pro", "Dedicated Support", "SLA", "Custom Integration"],
    },
  ];

  return (
    <Layout>
      <div style={{ padding: "4rem 2rem", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <h1 style={{ fontSize: "3rem", fontWeight: "bold", color: "white", marginBottom: "1rem" }}>
            Choose Your Plan
          </h1>
          <p style={{ fontSize: "1.25rem", color: "#94a3b8" }}>
            Start free, upgrade as you grow
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2rem" }}>
          {plans.map((plan) => (
            <div
              key={plan.name}
              style={{
                backgroundColor: plan.popular ? "#1e40af" : "#1e293b",
                padding: "2rem",
                borderRadius: "1rem",
                border: plan.popular ? "2px solid #3b82f6" : "none",
                position: "relative",
              }}
            >
              {plan.popular && (
                <div style={{
                  position: "absolute",
                  top: "-12px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: "#3b82f6",
                  padding: "0.25rem 1rem",
                  borderRadius: "9999px",
                  fontSize: "0.875rem",
                  fontWeight: "600",
                  color: "white",
                }}>
                  Most Popular
                </div>
              )}

              <h3 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "white", marginBottom: "0.5rem" }}>
                {plan.name}
              </h3>
              <div style={{ fontSize: "3rem", fontWeight: "bold", color: "white", marginBottom: "0.5rem" }}>
                {plan.price}
                {plan.price !== "Custom" && <span style={{ fontSize: "1.25rem", color: "#94a3b8" }}>/month</span>}
              </div>
              <p style={{ color: "#94a3b8", marginBottom: "2rem" }}>
                {plan.requests} requests/month
              </p>

              <ul style={{ listStyle: "none", padding: 0, marginBottom: "2rem" }}>
                {plan.features.map((feature) => (
                  <li key={feature} style={{ display: "flex", alignItems: "center", marginBottom: "0.75rem", color: "white" }}>
                    <span style={{ marginRight: "0.5rem" }}>✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <button style={{
                width: "100%",
                padding: "0.75rem",
                backgroundColor: plan.popular ? "white" : "#3b82f6",
                color: plan.popular ? "#1e40af" : "white",
                border: "none",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: "pointer",
              }}>
                {plan.name === "Free" ? "Current Plan" : "Upgrade"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
