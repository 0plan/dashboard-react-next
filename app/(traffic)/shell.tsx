import { Globe } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { demoAccount, hasDemoSession } from "@/lib/demo-session";
import { getMessages } from "@/lib/i18n";
import { toggleLanguage } from "./actions";
import { BrandMark } from "./brand-mark";
import { ConsoleLayout } from "./console-layout";
import { ThemeButton } from "./theme-button";
import "./traffic.css";

export async function TrafficShell({ children }: { children: React.ReactNode }) {
  const [t, signedIn] = await Promise.all([getMessages("common"), hasDemoSession()]);
  if (signedIn) {
    return <ConsoleLayout labels={t} userEmail={demoAccount.email}>{children}</ConsoleLayout>;
  }
  return (
    <div className="traffic-shell">
      <header className="traffic-header">
        <nav className="traffic-bar w-full px-4 sm:px-6">
          <Link className="traffic-brand flex items-center gap-2" href="/">
            <BrandMark />
            <span>{t.appName}</span>
          </Link>
          <div className="traffic-actions flex items-center gap-1">
            <ThemeButton label={t.theme} />
            <form action={toggleLanguage}>
              <Button variant="ghost" size="icon" aria-label={t.language} title={t.language}><Globe className="size-4" /></Button>
            </form>
          </div>
        </nav>
      </header>
      <main className="flex flex-1 flex-col px-4 sm:px-6">{children}</main>
      <footer className="traffic-footer w-full px-4 sm:px-6">
        <span>{t.appName}</span>
        <div>
          <a href="https://github.com/0plan/dashboard-react-next" target="_blank" rel="noreferrer">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
