import type { Metadata } from "next";
import "./globals.css";
import NavBar from "../components/NavBar";
export const metadata: Metadata = { title: "Neighbourhood Incident Reporter", description: "Report and follow up neighbourhood safety incidents." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="topbar">🛡️ &nbsp; COMMUNITY SAFETY · REPORT RESPONSIBLY · HELP KEEP OUR NEIGHBOURHOOD SAFE</div>
        <NavBar />
        {children}
        <footer className="footer">
          <div className="shell">
            <div className="footer-inner">
              <div className="footer-brand">NEIGHBOURHOOD<span>.</span></div>
              <p>© {new Date().getFullYear()} Neighbourhood Security Incident Reporter · Community reporting platform</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
