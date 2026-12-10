import Link from "next/link";
import { ShieldCheck, Sparkles, Ticket } from "lucide-react";

export function Navbar({ activePath = "/" }: { activePath?: string }) {
  return (

    <header className="sticky top-0 z-50 w-full border-b-[5px] border-[#eeeeee] bg-[#941653] shadow-md">

      <div className="flex min-h-[94px] w-full flex-col items-center justify-between gap-3 px-3 py-3 lg:flex-row lg:gap-5 lg:px-5">

        {/* LEFT: KERALA LOGO + LOTIS BRANDING */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
        >
          <img
            src="https://www.lotteryagent.kerala.gov.in/assets_pub/img/image002.png?version=0.0.0-131"
            alt="Department of Kerala State Lotteries"
            className="h-[58px] w-[85px] object-contain"
          />

          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-[34px] font-black leading-none tracking-[4px] text-white drop-shadow-sm">
                LOTIS
              </span>

              <span className="text-[13px] italic text-white">
                Lottery Information System
              </span>
            </div>

            <p className="mt-1 text-[13px] font-bold leading-tight text-white">
              State Lotteries Department, Govt. of Kerala
            </p>
          </div>
        </Link>

        {/* RIGHT: G20 LOGO + NAVIGATION */}
        <div className="flex w-full items-center justify-center gap-4 lg:w-auto lg:justify-end lg:gap-5">

          <img
            src="https://www.lotteryagent.kerala.gov.in/assets_v2/img/g20logo.png?version=0.0.0-131"
            alt="G20 Logo"
            className="hidden h-[58px] w-[95px] shrink-0 object-contain sm:block"
          />

          <nav className="flex flex-1 items-center justify-center gap-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-none lg:gap-0">

            <Link
              href="/"
              className="border-b-2 border-transparent px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:border-white hover:bg-white/10 sm:px-3"
            >
              Home
            </Link>

            <a
              href="#about"
              className="border-b-2 border-transparent px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:border-white hover:bg-white/10 sm:px-3"
            >
              About
            </a>

            <a
              href="#act-rules"
              className="border-b-2 border-transparent px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:border-white hover:bg-white/10 sm:px-3"
            >
              Act/Rules
            </a>

            <Link
              href="/dashboard"
              className={`border-b-2 px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:bg-white/10 sm:px-3 ${activePath === "/dashboard"
                  ? "border-white bg-white/10"
                  : "border-transparent hover:border-white"
                }`}
            >
              Results
            </Link>

            <a
              href="#faq"
              className="border-b-2 border-transparent px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:border-white hover:bg-white/10 sm:px-3"
            >
              FAQ
            </a>

            <a
              href="#contact"
              className="border-b-2 border-transparent px-2 py-3 text-[12px] font-medium uppercase text-white transition-colors hover:border-white hover:bg-white/10 sm:px-3"
            >
              Contact Us
            </a>

          </nav>
        </div>
      </div>
    </header>

  );
}
