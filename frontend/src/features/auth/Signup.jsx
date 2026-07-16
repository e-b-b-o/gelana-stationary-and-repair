// features/auth/Signup.jsx

import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./AuthContext";
import Spinner from "../../ui/Spinner";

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
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!firstName.trim()) return setError("First name is required");
    if (!lastName.trim()) return setError("Last name is required");
    if (!email.includes("@")) return setError("Valid email is required");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");
    if (password !== confirmPassword) return setError("Passwords do not match");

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
      setError(err.message || "Failed to create an account");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-8 bg-gray-50">
      <div className="w-full max-w-5xl bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* LEFT SIDE */}
          <div className="flex items-center justify-center px-6 py-8 md:px-12">
            <div className="w-full max-w-sm space-y-6">
              {/* TOP */}
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-extrabold text-primary">
                  Create Account
                </h1>

                <p className="text-sm md:text-base text-muted-foreground">
                  Sign up to start buying and using our services
                </p>
              </div>

              {/* FORM */}
              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && <Alert variant="destructive">{error}</Alert>}

                {/* NAME */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="First Name" htmlFor="signup-first-name">
                    <Input
                      id="signup-first-name"
                      placeholder="Gelana"
                      autoComplete="given-name"
                      className="h-12"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </Field>
                  <Field label="Last Name" htmlFor="signup-last-name">
                    <Input
                      id="signup-last-name"
                      placeholder="Techan"
                      autoComplete="family-name"
                      className="h-12"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </Field>
                </div>

                {/* EMAIL */}
                <Field label="Email Address" htmlFor="signup-email">
                  <Input
                    id="signup-email"
                    placeholder="gelanatech@gmail.com"
                    type="email"
                    autoComplete="email"
                    className="h-12"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>

                {/* PASSWORD */}
                <Field label="Password" htmlFor="signup-password">
                  <div className="relative">
                    <Input
                      id="signup-password"
                      placeholder="Enter your password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="h-12 pr-12"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((show) => !show)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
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

                {/* CONFIRM PASSWORD */}
                <Field label="Confirm Password" htmlFor="signup-confirm-password">
                  <Input
                    id="signup-confirm-password"
                    placeholder="Confirm your password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className="h-12"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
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
                    {isLoading ? "Signing up..." : "Sign up"}
                  </Button>
                </div>
              </form>

              {/* LOGIN */}
              <p className="text-sm text-center text-muted-foreground">
                Already have an account?{" "}
                <NavLink
                  to="/login"
                  className="font-semibold text-primary hover:opacity-70 transition"
                >
                  Sign in
                </NavLink>
              </p>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="hidden lg:flex bg-primary/5 items-center justify-center relative">
            <div className="absolute inset-0">
              <img
                src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
                alt="Signup"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Signup;
