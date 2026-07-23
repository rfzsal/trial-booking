import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/controllers/auth.actions";

export function ParentNavbar() {
  return (
    <nav className="flex min-h-18 items-center justify-between gap-6 border-b border-zinc-300 bg-white/90 px-[max(24px,calc((100vw-1200px)/2))] max-sm:min-h-16 max-sm:px-5">
      <span className="text-xl font-bold tracking-[-0.02em]">
        Trial Booking
      </span>
      <form action={logout}>
        <Button type="submit" variant="secondary">
          Sign out
        </Button>
      </form>
    </nav>
  );
}
