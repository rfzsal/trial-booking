import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/auth.service";
import { getTeacherClasses } from "@/features/teacher/services/teacher.service";
import { TeacherHomeView } from "@/features/teacher/views/teacher-home-view";

export default async function TeacherHome() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role === "PARENT") redirect("/");

  const classes = await getTeacherClasses(user.id);
  return (
    <TeacherHomeView classes={classes} displayName={user.displayName} />
  );
}
