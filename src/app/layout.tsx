import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { preconnect } from "react-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

// Plus Jakarta Sans: friendly geometric sans that matches the logo wordmark and stays readable at small sizes.
// Font files ship with the app (./fonts, SIL Open Font License) so it never needs the internet to fetch them.
const sans = localFont({ src: "./fonts/plus-jakarta-sans.woff2", variable: "--font-sans", weight: "200 800", display: "swap" });
const geistMono = localFont({ src: "./fonts/geist-mono.woff2", variable: "--font-geist-mono", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Bin Dawood Animal Hospital", template: "%s · Bin Dawood Animal Hospital" },
  description: "Practice management & CRM for Bin Dawood Animal Hospital, Lahore",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#7a1f30" };

// Clicks on the search bar (or Ctrl+K) made while the page is still loading are remembered and the
// search opens as soon as it's ready — instead of the click being lost.
const EARLY_SEARCH = `(function(){var w=window;function rec(o){if(!w.__searchReady)w.__searchPending=o;}
document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-open-search]");
if(t)rec({q:t.getAttribute("data-q")||undefined,scope:t.getAttribute("data-scope")||undefined});},true);
document.addEventListener("keydown",function(e){if(e.key==="k"&&(e.ctrlKey||e.metaKey)&&!w.__searchReady){e.preventDefault();rec({});}},true);})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  // Open the connection to the database early, so the first search or save doesn't wait for it.
  preconnect(process.env.NEXT_PUBLIC_SUPABASE_URL!, { crossOrigin: "anonymous" });
  return (
    <html lang="en" className={`${sans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: EARLY_SEARCH }} />
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
