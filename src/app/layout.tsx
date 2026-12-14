import type { Metadata } from "next";
import { Rubik, DM_Sans, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
  weight: ["500", "700", "800", "900"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentEquip — Equipment Rental Platform",
  description:
    "Rent construction, photography, vehicle, agriculture, electronics and event equipment from verified owners. Real-time availability, secure Stripe checkout.",
};

/* Apply the saved theme before hydration so the page never flashes the
   wrong colour scheme. */
const themeInit = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${rubik.variable} ${dmSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>

        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />

        <Toaster
          position="bottom-right"
          toastOptions={{
            className:
              "font-display text-sm font-semibold rounded-2xl border border-border bg-white px-4 py-3 text-forest shadow-xl dark:border-white/15 dark:bg-forest dark:text-white",
            style: { borderRadius: 0 },
          }}
        />
      </body>
    </html>
  );
}
