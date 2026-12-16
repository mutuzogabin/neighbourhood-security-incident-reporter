"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import type { User } from "@supabase/supabase-js";

export default function NavBar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);
  async function signOut() { await supabase.auth.signOut(); router.push("/"); }
  return (
    <header className="nav">
      <div className="shell navinner">
        <Link className="brand" href="/">NEIGHBOURHOOD<span>.</span></Link>
        <nav className="navlinks">
          <Link href="/">Incidents</Link>
          <Link href="/report">Report incident</Link>
          {user ? (
            <>
              <Link href="/profile" className="nav-email" title={user.email}>{user.email}</Link>
              <button className="button secondary small" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <Link href="/login" className="button small">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
