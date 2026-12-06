"use client";

import { useState, type FormEvent } from "react";
import { btn } from "@/components/admin/styles";
import type { Me } from "@/modules/staff/types";
import { api, errorText } from "../api-client";

/** Team login screen. Shakes on a wrong password. */
export function LoginForm({ onLogin }: { onLogin: (me: Me) => void }) {
  const [message, setMessage] = useState("");
  const [shake, setShake] = useState(false);

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    try {
      onLogin(await api<Me>("/login", { method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) }));
    } catch (err) {
      setMessage(errorText(err));
      setShake(false);
      setTimeout(() => setShake(true), 10);
    }
  }

  return (
    <section className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_0,#2a2100,#000_60%)] p-4">
      <form
        onSubmit={login}
        className={`grid w-[min(100%,360px)] gap-4 rounded-[8px] border border-t-[3px] border-line border-t-brand bg-panel p-8 ${shake ? "animate-[shake_.35s]" : ""}`}
      >
        <img src="/logo.png" alt="PitStop 1216" className="h-[34px] justify-self-start" />
        <h1 className="text-[1.4rem] font-medium">Team login</h1>
        <label>
          Username
          <input name="user" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className={btn} type="submit">
          Log in
        </button>
        <p id="loginMsg" role="alert" className="min-h-[1.3em] text-[.85rem] text-danger">
          {message}
        </p>
      </form>
    </section>
  );
}
