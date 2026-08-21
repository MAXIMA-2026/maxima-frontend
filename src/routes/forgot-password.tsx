import { Link, createFileRoute } from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Turnstile from "@/components/turnstile";
import { requestPasswordReset } from "@/api/auth";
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

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPassword,
});

function ForgotPassword() {
  const { t } = useTranslation();
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      if (!token) return;
      setError(null);
      try {
        await requestPasswordReset(value.email, token);
        setSuccess(true);
        toast({
          variant: "success",
          title: t("auth.passwordReset.requestSuccessTitle"),
          description: t("auth.passwordReset.requestSuccess"),
        });
      } catch {
        const message = t("auth.passwordReset.requestError");
        setError(message);
        setResetKey((key) => key + 1);
        toast({
          variant: "error",
          title: t("auth.passwordReset.requestErrorTitle"),
          description: message,
        });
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
          {t("auth.passwordReset.requestTitle")}
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          {t("auth.passwordReset.requestDescription")}
        </p>
        {success ? (
          <>
            <p className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {t("auth.passwordReset.requestSuccess")}
            </p>
            <Link
              to="/login/mahasiswa"
              className="mt-6 block font-semibold text-blue-700! underline underline-offset-4"
            >
              {t("auth.passwordReset.backToLogin")}
            </Link>
          </>
        ) : (
          <form
            className="mt-7 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              event.stopPropagation();
              void form.handleSubmit();
            }}
          >
            <FieldGroup className="gap-4">
              <form.Field name="email">
                {(field) => (
                  <Field>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-lg font-medium"
                    >
                      {t("common.email")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      type="email"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      className="mt-1.5 h-12 rounded-xl border-neutral-300 px-4 text-base shadow-none"
                      required
                    />
                  </Field>
                )}
              </form.Field>
              <Turnstile onSuccess={setToken} resetKey={resetKey} />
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
                      ? t("auth.passwordReset.sending")
                      : t("auth.passwordReset.send")}
                  </PressableGradientButton>
                )}
              </form.Subscribe>
            </FieldGroup>
          </form>
        )}
      </Card>
    </main>
  );
}
