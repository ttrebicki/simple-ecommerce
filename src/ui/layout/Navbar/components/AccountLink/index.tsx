"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LuLogIn, LuUser } from "react-icons/lu";
import { navItemCn } from "../../constants";

export const AccountLink = () => {
  const [isLoggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    let isCanceled = false;
    let unsubscribe: (() => void) | undefined;

    // Loaded after the first render, so Firebase doesn't slow down every page.
    (async () => {
      try {
        const [{ app }, { getAuth, onAuthStateChanged }] = await Promise.all([
          import("@/lib/api/firebase_client"),
          import("firebase/auth"),
        ]);

        if (!isCanceled)
          unsubscribe = onAuthStateChanged(getAuth(app), (user) =>
            setLoggedIn(!!user)
          );
      } catch (error) {
        console.error(error);
      }
    })();

    return () => {
      isCanceled = true;
      unsubscribe?.();
    };
  }, []);

  const Icon = isLoggedIn ? LuUser : LuLogIn;
  const label = isLoggedIn ? "Account" : "Log in";

  return (
    <Link href="/login" aria-label={label} className={navItemCn}>
      <Icon aria-hidden size={20} strokeWidth={1.75} />
      <span className="hidden md:inline">{label}</span>
    </Link>
  );
};
