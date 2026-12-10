import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, Lock, SearchCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { TicketSearchBox } from "@/components/TicketSearchBox";
import { PublicDrawsShowcase } from "@/components/PublicDrawsShowcase";
import { isSiteEnabled } from "@/lib/site-status";

async function SiteStatusGate() {
  if (!(await isSiteEnabled())) {
    notFound();
  }
  return null;
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Suspense fallback={null}>
        <SiteStatusGate />
      </Suspense>
      <Navbar activePath="/" />




      <main className="min-h-screen flex-1 bg-white text-[#333]">

        {/* 1. TOP IMAGE CAROUSEL */}
        <section id="home" className="relative w-full overflow-hidden bg-[#eee]">
          <div className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

            <div className="relative h-[260px] min-w-full snap-center sm:h-[390px] md:h-[460px]">
              <img
                src="https://keralastatelottery.live/images/2022/09/22/photo_6147822454307926542_y.jpg"
                alt="Lottery event"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-7 left-5 right-5 text-white sm:bottom-12 sm:left-12">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] drop-shadow">
                  Kerala State Lottery Information
                </p>
                <h2 className="mt-2 text-2xl font-bold drop-shadow sm:text-4xl">
                  Lottery Information & Management System
                </h2>
              </div>
            </div>

            <div className="relative h-[260px] min-w-full snap-center sm:h-[390px] md:h-[460px]">
              <img
                src="https://imagesvs.oneindia.com/ml/img/2026/09/onambumper20265-79661790406680.jpg"
                alt="Lottery bumper ticket"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/15" />
              <div className="absolute bottom-7 left-5 right-5 text-white sm:bottom-12 sm:left-12">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] drop-shadow">
                  Weekly & Bumper Lotteries
                </p>
                <h2 className="mt-2 text-2xl font-bold drop-shadow sm:text-4xl">
                  Kerala Lottery Information
                </h2>
              </div>
            </div>

            <div className="relative h-[260px] min-w-full snap-center sm:h-[390px] md:h-[460px]">
              <img
                src="https://img-mm.manoramaonline.com/content/dam/mm/mo/archive/district-news/kerala-lottery-results/images/2026/3/28/summer-bumper-lottery-new.jpg"
                alt="Summer bumper lottery ticket"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/15" />
              <div className="absolute bottom-7 left-5 right-5 text-white sm:bottom-12 sm:left-12">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] drop-shadow">
                  Lottery Updates
                </p>
                <h2 className="mt-2 text-2xl font-bold drop-shadow sm:text-4xl">
                  Latest Lottery Information
                </h2>
              </div>
            </div>

          </div>

          <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-white shadow" />
            <span className="h-2 w-2 rounded-full bg-white/60 shadow" />
            <span className="h-2 w-2 rounded-full bg-white/60 shadow" />
          </div>
        </section>

        {/* 2. LATEST NEWS */}
        <section className="border-b border-[#ddd] bg-white">
          <div className="flex flex-col sm:flex-row">
            <div className="flex shrink-0 items-center justify-center bg-[#b5122b] px-7 py-4 text-sm font-bold uppercase text-white">
              Latest News
            </div>

            <div className="flex min-h-[54px] flex-1 items-center overflow-hidden px-4 py-3">
              <div className="whitespace-nowrap text-sm text-[#444]">
                Welcome to the Lottery Information System. &nbsp; • &nbsp;
                View the latest lottery information and updates. &nbsp; • &nbsp;
                Check upcoming draw schedules and lottery results.
              </div>
            </div>
          </div>
        </section>

        {/* 3. STATISTICS */}
        <section className="bg-[#f7f7f7] px-4 py-9 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

            <div className="border border-[#e5e5e5] bg-white px-5 py-7 text-center shadow-sm">
              <p className="text-3xl font-bold text-[#b5122b]">25,910</p>
              <p className="mt-2 text-sm font-semibold text-[#555]">Agents Registered</p>
            </div>

            <div className="border border-[#e5e5e5] bg-white px-5 py-7 text-center shadow-sm">
              <p className="text-3xl font-bold text-[#b5122b]">53</p>
              <p className="mt-2 text-sm font-semibold text-[#555]">Upcoming Draws</p>
            </div>

            <div className="border border-[#e5e5e5] bg-white px-5 py-7 text-center shadow-sm">
              <p className="text-3xl font-bold text-[#b5122b]">982264.21L /-</p>
              <p className="mt-2 text-sm font-semibold text-[#555]">Revenue Collected</p>
            </div>

            <div className="border border-[#e5e5e5] bg-white px-5 py-7 text-center shadow-sm">
              <p className="text-3xl font-bold text-[#b5122b]">551041.69L /-</p>
              <p className="mt-2 text-sm font-semibold text-[#555]">Prize Distributed</p>
            </div>

          </div>
        </section>

        {/* 4. LOTIS INFORMATION */}
        <section id="about" className="bg-white px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">

            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold tracking-[0.35em] text-[#333] sm:text-3xl">
                L O T I S
              </h2>
              <p className="mt-3 text-base font-semibold text-[#555]">
                Lottery Information & Management System
              </p>
              <div className="mx-auto mt-4 h-[3px] w-20 bg-[#b5122b]" />
            </div>

            <div className="mx-auto max-w-5xl text-center">
              <p className="text-sm leading-8 text-[#666] sm:text-base">
                LOTIS - Lottery Information & Management System is a digital tool
                for digital transformation in the State Lotteries Department.
                LOTIS is a web-enabled, cloud-based solution for supply chain
                management activities. It provides an end-to-end information
                platform for agents and the public.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                "Lottery Information",
                "Agent Registration",
                "Draw Information",
                "Public Information",
              ].map((item) => (
                <div
                  key={item}
                  className="border border-[#e4e4e4] bg-[#fafafa] px-5 py-6 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#b5122b]/10 text-2xl text-[#b5122b]">
                    ✓
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-[#444]">{item}</h3>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* 5. EXISTING TICKET SEARCH - FUNCTIONALITY PRESERVED */}
        <section id="ticket-search" className="bg-[#f7f7f7] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6 text-center">
              <h2 className="text-xl font-semibold text-[#333]">
                Lottery Ticket Search
              </h2>
              <div className="mx-auto mt-3 h-[3px] w-16 bg-[#b5122b]" />
            </div>

            <div className="border border-[#e2e2e2] bg-white p-4 shadow-sm sm:p-7">
              <TicketSearchBox />
            </div>
          </div>
        </section>

        {/* 6. EXISTING DRAW SHOWCASE - FUNCTIONALITY PRESERVED */}
        <section id="draws" className="bg-white px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-[#333]">
                  Upcoming & Recent Draws
                </h2>
                <div className="mt-3 h-[3px] w-16 bg-[#b5122b]" />
              </div>


            </div>

            <div className="border border-[#e5e5e5] bg-white p-3 shadow-sm sm:p-6">
              <PublicDrawsShowcase />
            </div>
          </div>
        </section>

        {/* 7. LOTTERIES - WEEKLY & BUMPER */}
        <section id="lotteries" className="overflow-hidden bg-[#f6f6f6] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold tracking-[0.25em] text-[#333] sm:text-3xl">
                L O T T E R I E S
              </h2>
              <p className="mt-3 text-sm font-medium text-[#666]">
                Our weekly & Bumper Lotteries
              </p>
              <div className="mx-auto mt-4 h-[3px] w-20 bg-[#b5122b]" />
            </div>

            <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 [scrollbar-width:thin]">

              <div className="min-w-[230px] snap-start overflow-hidden border border-[#ddd] bg-white shadow-sm sm:min-w-[270px]">
                <img
                  src="https://www.lotteryagent.kerala.gov.in/assets_v2/img/ticket/ticket7.jpg?version=0.0.0-131"
                  alt="Weekly lottery ticket"
                  className="h-[280px] w-full object-contain p-3"
                />
                <div className="border-t border-[#eee] px-4 py-3 text-center">
                  <h3 className="text-sm font-semibold text-[#444]">Weekly Lottery</h3>
                </div>
              </div>

              <div className="min-w-[230px] snap-start overflow-hidden border border-[#ddd] bg-white shadow-sm sm:min-w-[270px]">
                <img
                  src="https://imagesvs.oneindia.com/ml/img/2026/09/onambumper20265-79661790406680.jpg"
                  alt="Bumper lottery ticket"
                  className="h-[280px] w-full object-contain p-3"
                />
                <div className="border-t border-[#eee] px-4 py-3 text-center">
                  <h3 className="text-sm font-semibold text-[#444]">Bumper Lottery</h3>
                </div>
              </div>

              <div className="min-w-[230px] snap-start overflow-hidden border border-[#ddd] bg-white shadow-sm sm:min-w-[270px]">
                <img
                  src="https://img-mm.manoramaonline.com/content/dam/mm/mo/archive/district-news/kerala-lottery-results/images/2026/3/28/summer-bumper-lottery-new.jpg"
                  alt="Summer bumper lottery ticket"
                  className="h-[280px] w-full object-contain p-3"
                />
                <div className="border-t border-[#eee] px-4 py-3 text-center">
                  <h3 className="text-sm font-semibold text-[#444]">Summer Bumper</h3>
                </div>
              </div>

              <div className="min-w-[230px] snap-start overflow-hidden border border-[#ddd] bg-white shadow-sm sm:min-w-[270px]">
                <img
                  src="https://www.lotteryagent.kerala.gov.in/assets_v2/img/ticket/ticket7.jpg?version=0.0.0-131"
                  alt="Lottery ticket"
                  className="h-[280px] w-full object-contain p-3"
                />
                <div className="border-t border-[#eee] px-4 py-3 text-center">
                  <h3 className="text-sm font-semibold text-[#444]">Pournami Lottery</h3>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 8. CONTACT US */}
        <section id="contact" className="bg-white px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">

            <div className="mb-9 text-center">
              <h2 className="text-2xl font-semibold tracking-[0.3em] text-[#333]">
                C O N T A C T
              </h2>
              <div className="mx-auto mt-4 h-[3px] w-20 bg-[#b5122b]" />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

              <div className="border border-[#e5e5e5] bg-[#fafafa] p-7 text-center">
                <div className="text-3xl text-[#b5122b]">⌖</div>
                <h3 className="mt-3 text-base font-semibold text-[#444]">Locate Us</h3>
                <p className="mt-3 text-sm leading-7 text-[#777]">
                  Directorate of State Lotteries
                  <br />
                  Vikas Bhavan P.O.
                  <br />
                  Thiruvananthapuram, Kerala
                </p>
              </div>

              <div className="border border-[#e5e5e5] bg-[#fafafa] p-7 text-center">
                <div className="text-3xl text-[#b5122b]">✉</div>
                <h3 className="mt-3 text-base font-semibold text-[#444]">Email Us</h3>
                <a
                  href="mailto:cru.dir.lotteries@kerala.gov.in"
                  className="mt-3 inline-block break-all text-sm text-[#777] hover:text-[#b5122b]"
                >
                  info.kerla.gov@gmail.com
                </a>
              </div>

              <div className="border border-[#e5e5e5] bg-[#fafafa] p-7 text-center">
                <div className="text-3xl text-[#b5122b]">☎</div>
                <h3 className="mt-3 text-base font-semibold text-[#444]">Call Us</h3>
                <p className="mt-3 text-sm leading-7 text-[#777]">
                  8276-866126
                  <br />
                  08276-866126
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* 9. RED LOGO STRIP */}
        <section className="overflow-hidden bg-[#b5122b] py-5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-8 px-4 sm:gap-12">

            <img
              src="https://www.lotteryagent.kerala.gov.in/assets_pub/img/image002_black.png?version=0.0.0-131"
              alt="Department logo"
              className="h-12 w-auto object-contain brightness-0 invert"
            />

            <div className="h-10 w-px bg-white/40" />

            <span className="text-center text-sm font-semibold tracking-wide text-white">
              Lottery Information System
              <br />
              State Lotteries Department, Govt. of Kerala
            </span>

            <div className="h-10 w-px bg-white/40" />

            <span className="text-center text-sm font-semibold tracking-wide text-white">
              Weekly & Bumper Lotteries
            </span>

          </div>
        </section>

      </main>



      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <p>LottoVerify &mdash; Lottery Ticket Search &amp; Management System</p>
          <p>Official Ticket Verification &amp; Draw Management Platform</p>
        </div>
      </footer>
    </div>
  );
}
