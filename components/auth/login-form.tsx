"use client";

import { useActionState, useState } from "react";

import { login, type LoginState } from "@/lib/auth/actions";

const initialState: LoginState = {};

type MockAccount = {
  username: string;
  displayName: string;
  role: "PARENT" | "TEACHER";
};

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
    <form action={formAction} className="auth-form">
      <div className="field">
        <label htmlFor="username">Choose an account</label>
        <select
          id="username"
          name="username"
          value={selectedUsername}
          onChange={(event) => setSelectedUsername(event.target.value)}
          disabled={pending || accounts.length === 0}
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

      {state.error ? (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      ) : null}

      {accounts.length === 0 ? (
        <p className="form-error" role="alert">
          No mock accounts are available.
        </p>
      ) : null}

      <button type="submit" disabled={pending || !selectedAccount}>
        {pending
          ? "Signing in..."
          : `Continue as ${selectedAccount?.displayName ?? "selected account"}`}
      </button>
    </form>
  );
}
