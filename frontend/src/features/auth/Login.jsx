// features/auth/Login.jsx

import { Eye, EyeOff } from "lucide-react";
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
    <div className="w-full max-w-5xl bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 animate-fade-in-up">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* LEFT SIDE */}
        <div className="flex items-center justify-center px-6 py-8 md:px-12">
          <div className="w-full max-w-sm space-y-6">
            {/* TOP */}
            <div className="space-y-2">
              <h1 className="text-3xl md:text-4xl font-extrabold text-primary">
                {t("auth.welcomeBack")}
              </h1>

              <p className="text-sm md:text-base text-muted-foreground">
                {t("auth.loginSubtitle")}
              </p>
            </div>

            {/* FORM */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && <Alert variant="destructive">{error}</Alert>}

              {/* EMAIL */}
              <Field label={t("auth.emailAddress")} htmlFor="login-email">
                <Input
                  id="login-email"
                  placeholder={t("auth.emailPlaceholder")}
                  type="email"
                  autoComplete="email"
                  className="h-12"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              {/* PASSWORD */}
              <Field label={t("auth.password")} htmlFor="login-password">
                <div className="relative">
                  <Input
                    id="login-password"
                    placeholder={t("auth.passwordPlaceholder")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="h-12 pr-12"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                    aria-label={
                      showPassword ? t("auth.hidePassword") : t("auth.showPassword")
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </Field>

              {/* SUBMIT */}
              <div className="pt-2">
                <Button
                  size="lg"
                  className="w-full justify-center"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading && <Spinner size="sm" />}
                  {isLoading ? t("auth.signingIn") : t("auth.signIn")}
                </Button>
              </div>
            </form>

            {/* SIGNUP */}
            <p className="text-sm text-center text-muted-foreground">
              {t("auth.noAccount")}{" "}
              <NavLink
                to="/signup"
                className="font-semibold text-primary hover:opacity-70 transition"
              >
                {t("auth.signUp")}
              </NavLink>
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="hidden lg:flex bg-primary/5 items-center justify-center relative">
          <div className="absolute inset-0">
            <img
              src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
              alt="Login"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
