import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ArrowLeft } from "lucide-react";
import Spinner from "../../ui/Spinner";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";

function SectionCard({ children, title, subtitle }) {
  return (
    <div className="bg-card border border-border shadow-[var(--shadow-editorial)] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-bold tracking-tight text-primary">{title}</h2>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  );
}

function EditProfile() {
  const { user, updateUser, changePassword } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const [formData, setFormData] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
  });

  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [isPwLoading, setIsPwLoading] = useState(false);

  const [pwData, setPwData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  function handleChange(e) {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handlePwChange(e) {
    setPwData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess(false);

    if (!formData.first_name.trim() || !formData.last_name.trim())
      return setProfileError(t("editProfile.firstLastRequired"));

    try {
      setIsProfileLoading(true);
      await updateUser(formData);
      setProfileSuccess(true);
      setTimeout(() => navigate("/profile"), 1200);
    } catch (err) {
      setProfileError(err.message || t("profile.failedToUpdate"));
    } finally {
      setIsProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPwError("");
    setPwSuccess(false);

    if (!pwData.currentPassword)
      return setPwError(t("editProfile.currentPasswordRequired"));
    if (pwData.newPassword.length < 6)
      return setPwError(t("editProfile.newPasswordTooShort"));
    if (pwData.newPassword !== pwData.confirmPassword)
      return setPwError(t("editProfile.passwordsMismatch"));

    try {
      setIsPwLoading(true);
      await changePassword({
        currentPassword: pwData.currentPassword,
        newPassword: pwData.newPassword,
      });
      setPwSuccess(true);
      setPwData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPwError(
        err.response?.data?.message ||
          err.message ||
          t("profile.failedToChangePassword")
      );
    } finally {
      setIsPwLoading(false);
    }
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6 animate-fade-in-up">
      <div>
        <Button to="/profile" variant="minimal" size="sm" className="rounded-full mb-4">
          <ArrowLeft className="w-4 h-4" />
          <span>{t("common.back")}</span>
        </Button>
        <SectionHeading
          eyebrow={t("auth.myProfile")}
          title={t("editProfile.title")}
          subtitle={t("editProfile.subtitle")}
        />
      </div>

      <SectionCard
        title={t("editProfile.personalInfo")}
        subtitle={t("editProfile.personalInfoDesc")}
      >
        <form className="space-y-4" onSubmit={handleProfileSubmit}>
          {profileError && <Alert variant="destructive">{profileError}</Alert>}
          {profileSuccess && (
            <div className="bg-emerald-50 text-emerald-800 p-3.5 rounded-xl text-sm border border-emerald-200 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {t("editProfile.profileUpdated")}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t("profile.firstName")} htmlFor="edit-first-name">
              <Input
                id="edit-first-name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Gelana"
              />
            </Field>
            <Field label={t("profile.lastName")} htmlFor="edit-last-name">
              <Input
                id="edit-last-name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Techan"
              />
            </Field>
          </div>
          <Field label={t("profile.phone")} htmlFor="edit-phone">
            <Input
              id="edit-phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+251 9XXXXXXXX"
            />
          </Field>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button type="submit" disabled={isProfileLoading}>
              {isProfileLoading && <Spinner size="sm" />}
              <span>
                {isProfileLoading
                  ? t("editProfile.saving")
                  : t("editProfile.saveChanges")}
              </span>
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/profile")}
            >
              {t("editProfile.cancel")}
            </Button>
          </div>
        </form>
      </SectionCard>

      <SectionCard
        title={t("editProfile.changePassword")}
        subtitle={t("editProfile.changePasswordDesc")}
      >
        <form className="space-y-4" onSubmit={handlePasswordSubmit}>
          {pwError && <Alert variant="destructive">{pwError}</Alert>}
          {pwSuccess && (
            <div className="bg-emerald-50 text-emerald-800 p-3.5 rounded-xl text-sm border border-emerald-200 flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {t("editProfile.passwordChanged")}
            </div>
          )}

          <Field
            label={t("editProfile.currentPassword")}
            htmlFor="edit-current-password"
          >
            <Input
              id="edit-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={pwData.currentPassword}
              onChange={handlePwChange}
              placeholder={t("editProfile.currentPasswordPlaceholder")}
            />
          </Field>
          <Field
            label={t("editProfile.newPassword")}
            htmlFor="edit-new-password"
          >
            <Input
              id="edit-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={pwData.newPassword}
              onChange={handlePwChange}
              placeholder={t("editProfile.newPasswordPlaceholder")}
            />
          </Field>
          <Field
            label={t("editProfile.confirmNewPassword")}
            htmlFor="edit-confirm-password"
          >
            <Input
              id="edit-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={pwData.confirmPassword}
              onChange={handlePwChange}
              placeholder={t("editProfile.confirmPasswordPlaceholder")}
            />
          </Field>

          <Button type="submit" variant="accent" disabled={isPwLoading}>
            {isPwLoading && <Spinner size="sm" />}
            <span>
              {isPwLoading
                ? t("editProfile.updating")
                : t("editProfile.updatePassword")}
            </span>
          </Button>
        </form>
      </SectionCard>
    </section>
  );
}

export default EditProfile;
