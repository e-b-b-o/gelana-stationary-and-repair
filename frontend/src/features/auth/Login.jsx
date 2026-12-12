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

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { t } = useLanguage();

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email) return setError(t("auth.emailRequired"));
    if (!password) return setError(t("auth.passwordRequired"));

    try {
      setIsLoading(true);
      const user = await login({ email, password });

      setEmail("");
      setPassword("");
      if (user.role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      setError(error.message || t("auth.failedLogin"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-5xl bg-card rounded-2xl overflow-hidden border border-border shadow-[var(--shadow-editorial)] grid grid-cols-1 lg:grid-cols-12 animate-fade-in-up">
      {/* LEFT SIDE: FORM (7 cols) */}
      <div className="lg:col-span-7 flex items-center justify-center px-6 py-10 sm:px-10 md:px-14">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
              {t("auth.welcomeBack")}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t("auth.loginSubtitle")}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && <Alert variant="destructive">{error}</Alert>}

            <Field label={t("auth.emailAddress")} htmlFor="login-email">
              <Input
                id="login-email"
                placeholder={t("auth.emailPlaceholder")}
                type="email"
                autoComplete="email"
                className="h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field label={t("auth.password")} htmlFor="login-password">
              <div className="relative">
                <Input
                  id="login-password"
                  placeholder={t("auth.passwordPlaceholder")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className="h-11 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((show) => !show)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-primary transition-colors cursor-pointer"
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

            <div className="pt-2">
              <Button
                size="lg"
                className="w-full justify-center"
                type="submit"
                disabled={isLoading}
              >
                {isLoading && <Spinner size="sm" />}
                <span>
                  {isLoading ? t("auth.signingIn") : t("auth.signIn")}
                </span>
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </div>
          </form>

          <p className="text-sm text-center text-muted-foreground pt-1">
            {t("auth.noAccount")}{" "}
            <NavLink
              to="/signup"
              className="font-semibold text-brand-accent-ink hover:underline"
            >
              {t("auth.signUp")}
            </NavLink>
          </p>
        </div>
      </div>

      {/* RIGHT SIDE: STUDIO PHOTOGRAPH PANEL (5 cols) */}
      <div className="hidden lg:flex lg:col-span-5 bg-primary text-primary-foreground relative overflow-hidden p-10 flex-col justify-end">
        <img
          src="/hero-studio.jpg"
          alt={t("nav.brand")}
          className="absolute inset-0 h-full w-full object-cover object-right opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 to-primary/25" />

        <div className="relative z-10 space-y-2.5">
          <h2 className="text-2xl font-bold tracking-tight leading-snug">
            {t("editorial.authPanelTitle")}
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">
            {t("editorial.authPanelDesc")}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
