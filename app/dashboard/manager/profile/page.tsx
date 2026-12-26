import { redirect } from "next/navigation"

export default function ManagerProfileRedirect() {
  redirect("/dashboard/profile")
}
