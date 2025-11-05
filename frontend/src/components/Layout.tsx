import React from "react";
import Navbar from "./Navbar";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#0f172a" }}>
      <Navbar />
      <main>{children}</main>
    </div>
  );
}
