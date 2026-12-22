"use client";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, registerSchema } from "@/lib/validators/login";
import { TextField } from "@/ui/reusable/TextField";
import { firebaseToastError } from "@/lib/helpers/toastError";
import { Button } from "@/ui/reusable/Button";
import { Box } from "@/ui/reusable/Box";
import { app } from "@/lib/api/firebase_client";
import { fetcher } from "@/lib/api/fetcher";
import { uri } from "@/lib/constants/uri";
import toast from "react-hot-toast";
import { useState } from "react";

export default function Login() {
  const auth = getAuth(app);
  const [isRegister, toggleRegister] = useState(false);
  const [isLoading, setLoading] = useState(false);

  const router = useRouter();
  const {
    handleSubmit,
    register,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    resolver: zodResolver(isRegister ? registerSchema : loginSchema),
    defaultValues: { email: "", password: "", repeatPassword: "" },
  });
  const email = watch("email");
  const password = watch("password");

  const handleLogin = async () => {
    try {
      setLoading(true);
      const res = await signInWithEmailAndPassword(auth, email, password);
      const token = await res.user.getIdToken();

      await fetcher.post({
        uri: uri.getFirebaseSession,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      router.replace("/");
      toast.success(
        res.user.displayName
          ? `Logged in! Hello, ${res.user.displayName}!`
          : "Logged in!"
      );
    } catch (error) {
      firebaseToastError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setLoading(true);
      const res = await createUserWithEmailAndPassword(auth, email, password);
      const token = await res.user.getIdToken();

      await fetcher.post({
        uri: uri.getFirebaseSession,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      router.replace("/");
      toast.success(
        res.user.displayName
          ? `Logged in! Hello, ${res.user.displayName}!`
          : "Logged in!"
      );
    } catch (error) {
      firebaseToastError(error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = handleSubmit(isRegister ? handleRegister : handleLogin);

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8">
      <div className="flex flex-1 flex-col gap-3">
        <h1>{isRegister ? "Create account" : "Log in"}</h1>
        <p className="text-lg text-muted">
          {isRegister ? "It only takes a moment." : "Welcome back."}
        </p>
      </div>
      <Box className="py-5 md:w-100 md:py-7 lg:w-120">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <TextField
            error={errors.email?.message}
            label={"Email"}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          <TextField
            error={errors.password?.message}
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            label={"Password"}
            {...register("password", { deps: "repeatPassword" })}
          />
          {isRegister && (
            <TextField
              error={errors.repeatPassword?.message}
              type="password"
              autoComplete="new-password"
              label={"Repeat password"}
              {...register("repeatPassword")}
            />
          )}
          <div className="flex flex-col gap-3 pt-2">
            <Button disabled={isLoading} type="submit">
              {isLoading
                ? "One moment..."
                : isRegister
                ? "Create account"
                : "Log in"}
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                toggleRegister((state) => !state);
                clearErrors();
              }}
            >
              {isRegister ? "I already have an account" : "Create an account"}
            </Button>
          </div>
        </form>
      </Box>
    </div>
  );
}
