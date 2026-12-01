import { ViewTransition } from "react";
import { AuthForm } from "../auth-form";

export default function SignInPage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <AuthForm mode="sign-in" />
    </ViewTransition>
  );
}
