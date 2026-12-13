import { getCurrentUser } from "@/lib/auth";
import { HeaderClient } from "@/components/site-header";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <HeaderClient
      user={user ? { name: user.name, email: user.email, role: user.role } : null}
    />
  );
}
