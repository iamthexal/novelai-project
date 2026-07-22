import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in · Archive" };

export default async function LoginPage(props: PageProps<"/login">) {
  const { error } = await props.searchParams;
  return <LoginForm authError={error === "auth"} />;
}
