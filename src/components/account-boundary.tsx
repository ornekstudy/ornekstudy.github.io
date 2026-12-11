"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { accountsOrigin } from "@/lib/published-site";
import { ProgressProvider } from "@/lib/progress";

type User = { id: string; name: string; email?: string; username?: string | null };
const AccountContext = createContext<User | null>(null);
const HostedStatus = createContext<"loading" | "available" | "unavailable">("loading");
export const useAccount = () => useContext(AccountContext);
export const useHostedAccountStatus = () => useContext(HostedStatus);
export const hostedSessionEvent = "ornek:hosted-account-session";

export function AccountBoundary({ children }: { children: ReactNode }) {
  if (process.env.NEXT_PUBLIC_ORNEK_GUEST === "1") {
    if (accountsOrigin) return <HostedAccountBoundary>{children}</HostedAccountBoundary>;
    return <ProgressProvider>{children}</ProgressProvider>;
  }
  return <ServerAccountBoundary>{children}</ServerAccountBoundary>;
}

function HostedAccountBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<"loading" | "available" | "unavailable">("loading");

  useEffect(() => {
    let pending: AbortController | undefined;
    async function refresh() {
      pending?.abort();
      const request = new AbortController();
      pending = request;
      try {
        const response = await fetch(accountsOrigin + "/api/site-session", {
          credentials: "include", cache: "no-store",
          signal: AbortSignal.any([request.signal, AbortSignal.timeout(4500)]),
        });
        if (!response.ok) throw new Error("Could not load the account session.");
        const result: { user: User | null } = await response.json();
        if (request.signal.aborted) return;
        setUser(result.user);
        setStatus("available");
      } catch {
        if (!request.signal.aborted) setStatus("unavailable");
      } finally {
        if (pending === request) pending = undefined;
      }
    }
    function onFocus() {
      if (!pending) void refresh();
    }
    void refresh();
    window.addEventListener(hostedSessionEvent, refresh);
    window.addEventListener("focus", onFocus);
    return () => {
      pending?.abort();
      window.removeEventListener(hostedSessionEvent, refresh);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  if (status === "loading" && pathname !== "/") return <div className="loading-state" role="status">Открываем твоё пространство…</div>;

  return (
    <HostedStatus.Provider value={status}>
      <AccountContext.Provider value={user}>
        <ProgressProvider key={user?.id ?? "guest"} userId={user?.id}>
          {children}
        </ProgressProvider>
      </AccountContext.Provider>
    </HostedStatus.Provider>
  );
}

function ServerAccountBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data, isPending, error, refetch } = authClient.useSession();
  if (isPending && pathname !== "/")
    return <div className="loading-state">Открываем твоё пространство…</div>;
  if (error && pathname !== "/")
    return (
      <div className="loading-state">
        <p>Не удалось связаться с сервером аккаунтов.</p>
        <button className="button" onClick={() => refetch()}>
          Повторить
        </button>
      </div>
    );
  return (
    <AccountContext.Provider value={data?.user ?? null}>
      <ProgressProvider key={data?.user.id ?? "guest"} userId={data?.user.id}>
        {children}
      </ProgressProvider>
    </AccountContext.Provider>
  );
}
