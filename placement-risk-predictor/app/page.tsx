import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/AuthPanel";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") redirect("/admin");
  if (user?.role === "STUDENT") redirect("/dashboard");

  return <AuthPanel />;
}
