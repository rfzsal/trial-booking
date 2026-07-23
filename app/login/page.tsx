import { redirect } from "next/navigation";

import {
  getCurrentUser,
  getMockAccounts,
} from "@/features/auth/services/auth.service";
import { LoginPageView } from "@/features/auth/views/login-page-view";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "TEACHER" ? "/app" : "/");
  }

  const accounts = await getMockAccounts();
  return <LoginPageView accounts={accounts} />;
}
