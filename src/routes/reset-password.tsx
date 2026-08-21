import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { confirmPasswordReset } from "@/api/auth";
import { FlowBackButton } from "@/components/flow-back-button";
import { Card } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PressableGradientButton } from "@/components/ui/pressable-gradient-button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toaster";
import { assetUrl } from "@/lib/assets";

const backgroundMap = assetUrl("website-login-bg.webp");

export const Route = createFileRoute("/reset-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { token } = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const form = useForm({
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async ({ value }) => {
      if (value.password.length < 8) {
        setError(t("auth.register.passwordHint"));
        return;
      }
      if (value.password !== value.confirmPassword) {
        setError(t("auth.passwordReset.passwordsMismatch"));
        return;
      }
      setError(null);
      try {
        await confirmPasswordReset(token, value.password);
        toast({
          variant: "success",
          title: t("auth.passwordReset.resetSuccessTitle"),
          description: t("auth.passwordReset.resetSuccess"),
        });
        await navigate({ to: "/login/mahasiswa" });
      } catch {
        setError(t("auth.passwordReset.resetError"));
      }
    },
  });

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center bg-black px-5 text-black">
      <img
        src={backgroundMap}
        alt=""
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <FlowBackButton to="/mahasiswa" />
      <Card className="w-full max-w-md rounded-2xl border-0 bg-white px-6 py-8 text-center shadow-2xl sm:px-9">
        <h1 className="font-['Libre_Baskerville',Georgia,serif] text-3xl font-bold">
          {t("auth.passwordReset.resetTitle")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          {t("auth.passwordReset.resetDescription")}
        </p>
        <form
          className="mt-7 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <FieldGroup className="gap-4">
            <form.Field name="password">
              {(field) => (
                <Field>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-lg font-medium"
                  >
                    {t("auth.passwordReset.newPassword")}
                  </FieldLabel>
                  <div className="relative mt-1.5">
                    <Input
                      id={field.name}
                      name={field.name}
                      type={showPassword ? "text" : "password"}
                      minLength={8}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      className="h-12 rounded-xl border-neutral-300 px-4 pr-12 text-base shadow-none"
                      required
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword
                          ? t("common.hidePassword")
                          : t("common.showPassword")
                      }
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-neutral-500 hover:text-neutral-700"
                    >
                      {showPassword ? (
                        <EyeOff className="size-5" />
                      ) : (
                        <Eye className="size-5" />
                      )}
                    </button>
                  </div>
                </Field>
              )}
            </form.Field>
            <form.Field name="confirmPassword">
              {(field) => (
                <Field>
                  <FieldLabel
                    htmlFor={field.name}
                    className="text-lg font-medium"
                  >
                    {t("auth.passwordReset.confirmPassword")}
                  </FieldLabel>
                  <div className="relative mt-1.5">
                    <Input
                      id={field.name}
                      name={field.name}
                      type={showConfirmation ? "text" : "password"}
                      minLength={8}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      className="h-12 rounded-xl border-neutral-300 px-4 pr-12 text-base shadow-none"
                      required
                    />
                    <button
                      type="button"
                      aria-label={
                        showConfirmation
                          ? t("common.hidePassword")
                          : t("common.showPassword")
                      }
                      onClick={() => setShowConfirmation((value) => !value)}
                      className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-neutral-500 hover:text-neutral-700"
                    >
                      {showConfirmation ? (
                        <EyeOff className="size-5" />
                      ) : (
                        <Eye className="size-5" />
                      )}
                    </button>
                  </div>
                </Field>
              )}
            </form.Field>
            {error && (
              <FieldError className="rounded-xl border border-red-300 bg-red-50 px-3 py-2">
                {error}
              </FieldError>
            )}
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <PressableGradientButton
                  type="submit"
                  variant="secondary"
                  size="sm"
                  disabled={!token || isSubmitting}
                  className="gap-2"
                >
                  {isSubmitting && (
                    <Spinner data-icon="inline-start" className="size-5" />
                  )}
                  {isSubmitting
                    ? t("auth.passwordReset.saving")
                    : t("auth.passwordReset.reset")}
                </PressableGradientButton>
              )}
            </form.Subscribe>
          </FieldGroup>
        </form>
        <Link
          to="/login/mahasiswa"
          className="mt-6 block font-semibold text-blue-700! underline underline-offset-4"
        >
          {t("auth.passwordReset.backToLogin")}
        </Link>
      </Card>
    </main>
  );
}
