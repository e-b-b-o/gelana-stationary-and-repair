import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./AuthContext";
import Spinner from "../../ui/Spinner";
import { useLanguage } from "../../i18n/LanguageContext";

function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!firstName.trim()) return setError(t("auth.firstNameRequired"));
    if (!lastName.trim()) return setError(t("auth.lastNameRequired"));
    if (!email.includes("@")) return setError(t("auth.emailInvalid"));
    if (password.length < 6) return setError(t("auth.passwordTooShort"));
    if (password !== confirmPassword) return setError(t("auth.passwordsMismatch"));

    try {
      setIsLoading(true);
      await register({
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password,
      });

      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      navigate("/products");
    } catch (err) {
      setError(err.message || t("auth.failedSignup"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-5xl rounded-3xl bg-secondary/75 border border-border p-3 sm:p-4 shadow-[var(--shadow-editorial-lg)] animate-fade-in-up">
      <div className="bg-card rounded-2xl overflow-hidden border border-border grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT SIDE: FORM (7 cols) */}
        <div className="lg:col-span-7 flex items-center justify-center px-6 py-10 sm:px-10 md:px-14">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-semibold text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                {t("editorial.secureAccount")}
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                {t("auth.createAccount")}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t("auth.signupSubtitle")}
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && <Alert variant="destructive">{error}</Alert>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={t("auth.firstName")} htmlFor="signup-first-name">
                  <Input
                    id="signup-first-name"
                    placeholder="Gelana"
                    autoComplete="given-name"
                    className="h-11"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </Field>
                <Field label={t("auth.lastName")} htmlFor="signup-last-name">
                  <Input
                    id="signup-last-name"
                    placeholder="Techan"
                    autoComplete="family-name"
                    className="h-11"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </Field>
              </div>

              <Field label={t("auth.emailAddress")} htmlFor="signup-email">
                <Input
                  id="signup-email"
                  placeholder={t("auth.emailPlaceholder")}
                  type="email"
                  autoComplete="email"
                  className="h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              <Field label={t("auth.password")} htmlFor="signup-password">
                <div className="relative">
                  <Input
                    id="signup-password"
                    placeholder={t("auth.passwordPlaceholder")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="h-11 pr-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    aria-label={
                      showPassword ? t("auth.hidePassword") : t("auth.showPassword")
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </Field>

              <Field
                label={t("auth.confirmPassword")}
                htmlFor="signup-confirm-password"
              >
                <Input
                  id="signup-confirm-password"
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="h-11"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Field>

              <div className="pt-2">
                <Button
                  size="lg"
                  variant="accent"
                  className="w-full justify-center"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading && <Spinner size="sm" />}
                  <span>
                    {isLoading ? t("auth.signingUp") : t("auth.signUp")}
                  </span>
                  {!isLoading && <ArrowRight className="w-4 h-4" />}
                </Button>
              </div>
            </form>

            <p className="text-sm text-center text-muted-foreground pt-1">
              {t("auth.alreadyHaveAccount")}{" "}
              <NavLink
                to="/login"
                className="font-bold text-primary hover:text-brand-accent-ink hover:underline"
              >
                {t("auth.signIn2")}
              </NavLink>
            </p>
          </div>
        </div>

        {/* RIGHT SIDE: EDITORIAL BRAND PANEL (5 cols) */}
        <div className="hidden lg:flex lg:col-span-5 bg-primary text-primary-foreground relative overflow-hidden p-10 flex-col justify-between">
          <img
            src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
            alt={t("nav.brand")}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/75 to-primary/50" />

          <div className="relative z-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm px-3.5 py-1 text-xs font-semibold w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
            <span>{t("editorial.authPanelEyebrow")}</span>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="text-2xl font-bold tracking-tight leading-snug">
              {t("editorial.authPanelTitle")}
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              {t("editorial.authPanelDesc")}
            </p>
            <p className="text-xs text-white/55 pt-2">{t("footer.address")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
