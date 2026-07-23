"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import type { MockAccount } from "@/features/auth/contracts";
import {
  login,
  type LoginState,
} from "@/features/auth/controllers/auth.actions";

const initialState: LoginState = {};

export function LoginForm({ accounts }: { accounts: MockAccount[] }) {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [selectedUsername, setSelectedUsername] = useState(
    accounts.find((account) => account.role === "PARENT")?.username ??
      accounts[0]?.username ??
      "",
  );
  const selectedAccount = accounts.find(
    (account) => account.username === selectedUsername,
  );
  const parents = accounts.filter((account) => account.role === "PARENT");
  const teachers = accounts.filter((account) => account.role === "TEACHER");

  return (
    <form action={formAction} className="grid gap-4.5">
      <div className="grid gap-2">
        <label htmlFor="username" className="text-sm font-semibold">
          Choose an account
        </label>
        <select
          id="username"
          name="username"
          value={selectedUsername}
          onChange={(event) => setSelectedUsername(event.target.value)}
          disabled={pending || accounts.length === 0}
          className="h-10.5 w-full rounded-lg border border-zinc-300 bg-white px-3 outline-none focus:border-zinc-800 focus:ring-3 focus:ring-zinc-800/10 disabled:opacity-65"
          required
          autoFocus
        >
          {parents.length ? (
            <optgroup label="Parents">
              {parents.map((account) => (
                <option key={account.username} value={account.username}>
                  {account.displayName}
                </option>
              ))}
            </optgroup>
          ) : null}
          {teachers.length ? (
            <optgroup label="Teachers">
              {teachers.map((account) => (
                <option key={account.username} value={account.username}>
                  {account.displayName}
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
      </div>

      {state.error ? <FormMessage>{state.error}</FormMessage> : null}
      {accounts.length === 0 ? (
        <FormMessage>No mock accounts are available.</FormMessage>
      ) : null}

      <Button type="submit" disabled={pending || !selectedAccount}>
        {pending
          ? "Signing in..."
          : `Continue as ${selectedAccount?.displayName ?? "selected account"}`}
      </Button>
    </form>
  );
}
