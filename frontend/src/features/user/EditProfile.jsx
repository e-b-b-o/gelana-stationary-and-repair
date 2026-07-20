import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Spinner from "../../ui/Spinner";
import { useLanguage } from "../../i18n/LanguageContext";

const Card = ({ children, title, subtitle }) => (
  <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-6 sm:p-8 space-y-6">
    <div>
      <h2 className="text-xl font-bold text-primary">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
    </div>
    {children}
  </div>
);

function EditProfile() {
  const { user, updateUser, changePassword } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();

  // Profile section state
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);

  const [formData, setFormData] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
  });

  // Password section state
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
      // Backend expects { currentPassword, newPassword }
      await changePassword({
        currentPassword: pwData.currentPassword,
        newPassword: pwData.newPassword,
      });
      setPwSuccess(true);
      setPwData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPwError(
        err.response?.data?.message || err.message || t("profile.failedToChangePassword")
      );
    } finally {
      setIsPwLoading(false);
    }
  }

  return (
    <section className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-6 animate-fade-in-up">
      {/* PAGE HEADER */}
      <div className="space-y-1">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">
          {t("editProfile.title")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("editProfile.subtitle")}
        </p>
      </div>

      {/* PERSONAL INFO CARD */}
      <Card
        title={t("editProfile.personalInfo")}
        subtitle={t("editProfile.personalInfoDesc")}
      >
        <form className="space-y-4" onSubmit={handleProfileSubmit}>
          {profileError && <Alert variant="destructive">{profileError}</Alert>}
          {profileSuccess && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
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
              {isProfileLoading ? t("editProfile.saving") : t("editProfile.saveChanges")}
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
      </Card>

      {/* CHANGE PASSWORD CARD */}
      <Card
        title={t("editProfile.changePassword")}
        subtitle={t("editProfile.changePasswordDesc")}
      >
        <form className="space-y-4" onSubmit={handlePasswordSubmit}>
          {pwError && <Alert variant="destructive">{pwError}</Alert>}
          {pwSuccess && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              {t("editProfile.passwordChanged")}
            </div>
          )}

          <Field label={t("editProfile.currentPassword")} htmlFor="edit-current-password">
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
          <Field label={t("editProfile.newPassword")} htmlFor="edit-new-password">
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
          <Field label={t("editProfile.confirmNewPassword")} htmlFor="edit-confirm-password">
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

          <Button type="submit" disabled={isPwLoading}>
            {isPwLoading && <Spinner size="sm" />}
            {isPwLoading ? t("editProfile.updating") : t("editProfile.updatePassword")}
          </Button>
        </form>
      </Card>
    </section>
  );
}

export default EditProfile;
