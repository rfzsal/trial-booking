export type UserRole = "PARENT" | "TEACHER";

export type CurrentUser = {
  id: string;
  displayName: string;
  role: UserRole;
};

export type MockAccount = {
  username: string;
  displayName: string;
  role: UserRole;
};
