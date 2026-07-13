import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Queue Monitoring System" },
      {
        name: "description",
        content:
          "AI-powered digital queue management for hospitals, banks, and public services. Live monitoring, token booking, and analytics.",
      },
      { property: "og:title", content: "Smart Queue Monitoring System" },
      {
        property: "og:description",
        content:
          "AI-powered digital queue management for hospitals, banks, and public services.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/app.html");
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui", background: "#f2f6fc", color: "#0b1e3f" }}>
      <p>Loading Smart Queue Monitoring System…</p>
    </div>
  );
}
