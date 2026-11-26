
import React from "react";
import Header from "./Header";
import Footer from "./Footer";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EF]">

      {/* Website Header */}
      <Header />

      {/* Main Page Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Website Footer */}
      <Footer />

    </div>
  );
}
