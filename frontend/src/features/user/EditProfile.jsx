import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Spinner from "../../ui/Spinner";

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
      return setProfileError("First and Last Name are required");

    try {
      setIsProfileLoading(true);
      await updateUser(formData);
      setProfileSuccess(true);
      setTimeout(() => navigate("/profile"), 1200);
    } catch (err) {
      setProfileError(err.message || "Failed to update profile");
    } finally {
      setIsProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPwError("");
    setPwSuccess(false);

    if (!pwData.currentPassword)
      return setPwError("Current password is required");
    if (pwData.newPassword.length < 6)
      return setPwError("New password must be at least 6 characters");
    if (pwData.newPassword !== pwData.confirmPassword)
      return setPwError("Passwords do not match");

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
        err.response?.data?.message || err.message || "Failed to change password"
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
          Edit Profile
        </h1>
        <p className="text-muted-foreground text-sm">
          Update your personal information and security settings.
        </p>
      </div>

      {/* PERSONAL INFO CARD */}
      <Card
        title="Personal Information"
        subtitle="Changes will be reflected across your account."
      >
        <form className="space-y-4" onSubmit={handleProfileSubmit}>
          {profileError && <Alert variant="destructive">{profileError}</Alert>}
          {profileSuccess && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              Profile updated successfully! Redirecting…
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="First Name" htmlFor="edit-first-name">
              <Input
                id="edit-first-name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Gelana"
              />
            </Field>
            <Field label="Last Name" htmlFor="edit-last-name">
              <Input
                id="edit-last-name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Techan"
              />
            </Field>
          </div>
          <Field label="Phone" htmlFor="edit-phone">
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
              {isProfileLoading ? "Saving…" : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/profile")}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>

      {/* CHANGE PASSWORD CARD */}
      <Card
        title="Change Password"
        subtitle="Choose a strong password you haven't used before."
      >
        <form className="space-y-4" onSubmit={handlePasswordSubmit}>
          {pwError && <Alert variant="destructive">{pwError}</Alert>}
          {pwSuccess && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              Password changed successfully!
            </div>
          )}

          <Field label="Current Password" htmlFor="edit-current-password">
            <Input
              id="edit-current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={pwData.currentPassword}
              onChange={handlePwChange}
              placeholder="Your current password"
            />
          </Field>
          <Field label="New Password" htmlFor="edit-new-password">
            <Input
              id="edit-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={pwData.newPassword}
              onChange={handlePwChange}
              placeholder="At least 6 characters"
            />
          </Field>
          <Field label="Confirm New Password" htmlFor="edit-confirm-password">
            <Input
              id="edit-confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={pwData.confirmPassword}
              onChange={handlePwChange}
              placeholder="Repeat new password"
            />
          </Field>

          <Button type="submit" disabled={isPwLoading}>
            {isPwLoading && <Spinner size="sm" />}
            {isPwLoading ? "Updating…" : "Update Password"}
          </Button>
        </form>
      </Card>
    </section>
  );
}

export default EditProfile;
