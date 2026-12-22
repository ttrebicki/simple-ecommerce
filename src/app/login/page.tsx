import { getUserFromServerCookie } from "@/lib/api/firebase_admin";
import { Main } from "@/ui/layout/Main";
import Login from "@/ui/templates/Login";
import { Logout } from "@/ui/templates/Logout";

export default async function LoginPage() {
  const user = await getUserFromServerCookie();

  if (user)
    return (
      <Main>
        <h1>{"You are logged in"}</h1>
        {user.email && <p className="text-lg text-muted">{user.email}</p>}
        <Logout />
      </Main>
    );

  return (
    <Main>
      <Login />
    </Main>
  );
}
