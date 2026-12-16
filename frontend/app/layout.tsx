import type { Metadata } from "next";
import "./globals.css";
import NavBar from "../components/NavBar";
export const metadata: Metadata = { title: "Neighbourhood Incident Reporter", description: "Report and follow up neighbourhood safety incidents." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><div className="topbar"><div className="shell">COMMUNITY SAFETY · REPORT RESPONSIBLY · HELP KEEP OUR NEIGHBOURHOOD SAFE</div></div><NavBar/>{children}<footer className="footer"><div className="shell">Neighbourhood Security Incident Reporter · Community reporting platform</div></footer></body></html>;
}
