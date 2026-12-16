import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
export const metadata:Metadata={title:"DeluluMumu — Novel Translation Studio",description:"Translate, proofread and read novels with your own Gemini API key."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className="min-h-screen font-sans"><Navbar/><main className="mx-auto max-w-7xl px-4 py-8">{children}</main><footer className="py-8 text-center text-xs text-slate-500">DeluluMumu · A little library for big stories ✦</footer></body></html>}
