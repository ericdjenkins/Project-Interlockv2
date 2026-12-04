import type { ReactNode } from "react";
import Link from "next/link";

const links = [["Home", "/"], ["Why", "/why"], ["About", "/about"], ["The Pathway", "/the-pathway"], ["FAQ", "/faq"], ["Get involved", "/get-involved"]];

export function PilotBanner() {
  return <aside className="pilotBanner" aria-label="Project status"><a href="/about#roadmap"><strong>Work in progress:</strong> Project Interlock is designing a Greater Boston pilot with a projected 2027 launch.<span>View the roadmap →</span></a></aside>;
}

export function SiteHeader() {
  return <><PilotBanner /><header className="siteHeader"><Link className="brand" href="/" aria-label="Project Interlock home"><img src="/assets/project-interlock-logo.png" alt="Project Interlock — Greater Boston Engineering and AI Pathways" /></Link><nav className="desktopNav" aria-label="Primary navigation">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav><a className="button buttonSmall buttonGold desktopCta" href="/get-involved#interest-form">Join the interest list <span aria-hidden="true">↗</span></a><details className="mobileMenu"><summary aria-label="Open navigation"><span /><span /><span /></summary><nav aria-label="Mobile navigation">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav></details></header></>;
}

export function SiteFooter() {
  return <footer><div className="footerBrand"><img src="/assets/project-interlock-logo.png" alt="Project Interlock" /><p>Project Interlock is preparing a 2027 pilot in Greater Boston.</p><a className="footerEmail" href="mailto:ejenkins@projectinterlock.com">ejenkins@projectinterlock.com</a><small>Expected response time: 2–3 business days.</small></div><div className="footerLinks"><div><p>Explore</p><a href="/why">Why it matters</a><a href="/about">About</a><a href="/the-pathway">The Pathway</a><a href="/faq">FAQ</a><a href="/about#roadmap">Roadmap</a></div><div><p>Connect</p><a href="/get-involved#interest-form">Interest list</a><a href="/get-involved#partners">Partners</a>
    <a href="https://www.instagram.com/projectinterlock/" aria-label="Project Interlock on Instagram" title="Project Interlock on Instagram" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 44, height: 44 }}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    </a>
    <a href="https://vm.tiktok.com/ZP95hQERFp4Fk-pV3A6/" aria-label="Project Interlock on TikTok" title="Project Interlock on TikTok" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 44, height: 44 }}>
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-2.89 2.745 2.896 2.896 0 0 1-2.892-2.892 2.896 2.896 0 0 1 2.892-2.892c.298 0 .584.046.854.13V9.279a6.37 6.37 0 0 0-.854-.058 6.34 6.34 0 0 0-6.333 6.333 6.34 6.34 0 0 0 6.333 6.333 6.34 6.34 0 0 0 6.333-6.333V8.622a8.16 8.16 0 0 0 4.773 1.526V6.704c-.34 0-.674-.037-1.001-.108z" />
      </svg>
    </a></div></div><div className="footerBottom"><p>© 2026 Project Interlock. Greater Boston Engineering &amp; AI Pathways.</p><p className="privacyNote">Interest-form information is used only to respond and share Project Interlock updates. We do not sell personal information.</p><a href="#top">Back to top ↑</a></div></footer>;
}

export function InteriorPage({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children: ReactNode }) {
  return <main id="top"><SiteHeader /><section className="interiorHero"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{lead}</p></section>{children}<SiteFooter /></main>;
}
