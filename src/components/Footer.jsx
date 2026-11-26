
import React from "react";

export default function Footer() {
  return (
    <footer className="bg-[#052F26] text-[#F8F5EF] mt-20">

      <div className="max-w-[1600px] mx-auto px-7 md:px-16 lg:px-24">

        {/* LUXURY BRAND AREA */}
        <div className="py-16 md:py-24 text-center">

          <p className="text-[9px] tracking-[6px] uppercase text-[#C5A46D] mb-7">
            The Art of Beauty
          </p>

          <a href="/" className="inline-block">
            <h2 className="font-serif text-4xl sm:text-5xl md:text-7xl tracking-[6px] sm:tracking-[9px] font-light">
              VELVET TOUCH
            </h2>
          </a>

          <div className="flex items-center justify-center gap-4 mt-8">
            <span className="w-12 h-px bg-[#C5A46D]/60" />
            <span className="w-1.5 h-1.5 rotate-45 border border-[#C5A46D]" />
            <span className="w-12 h-px bg-[#C5A46D]/60" />
          </div>

          <p className="text-[9px] tracking-[4px] uppercase text-white/50 mt-7">
            Beauty, Thoughtfully Selected.
          </p>

        </div>

        {/* NAVIGATION */}
        <div className="border-t border-white/10 border-b py-7">

          <nav className="flex flex-wrap justify-center items-center gap-x-9 gap-y-5">

            {[
              { label: "Home", href: "/" },
              { label: "Categories", href: "/#categories" },
              { label: "Collection", href: "/#collection" },
              { label: "Custom Enquiry", href: "/#enquiry" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-[9px] tracking-[2.5px] uppercase text-white/65 hover:text-[#C5A46D] transition-colors duration-300"
              >
                {item.label}
              </a>
            ))}

            <a
              href="https://wa.me/94774255676"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[9px] tracking-[2.5px] uppercase text-[#C5A46D] hover:text-white transition-colors duration-300"
            >
              Contact
            </a>

          </nav>

        </div>

        {/* COPYRIGHT */}
        <div className="py-6 flex flex-col sm:flex-row justify-between items-center gap-3">

          <p className="text-[8px] tracking-[2px] uppercase text-white/35">
            © {new Date().getFullYear()} VELVET TOUCH
          </p>

          <p className="text-[8px] tracking-[2px] uppercase text-white/35">
            Crafted With Elegance
          </p>

        </div>

      </div>
    </footer>
  );
}
