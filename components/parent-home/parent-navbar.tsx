import { logout } from "@/lib/auth/actions";

export function ParentNavbar() {
  return (
    <nav className="home-navbar">
      <span className="home-brand">Trial Booking</span>
      <form action={logout}>
        <button type="submit" className="signout-button">
          Sign out
        </button>
      </form>
    </nav>
  );
}
