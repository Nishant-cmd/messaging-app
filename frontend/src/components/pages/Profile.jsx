import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { userService } from "../../api";
import { useToast } from "../../hooks/useToast";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState(user?.username || "");
  const [profileForm, setProfileForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [savingUsername, setSavingUsername] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const syncProfile = async () => {
      try {
        const res = await userService.getMe();
        if (res.data?.user) {
          updateUser(res.data.user);
          setUsername(res.data.user.username || "");
          setProfileForm({
            username: res.data.user.username || "",
            email: res.data.user.email || "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
      }
    };
    syncProfile();
  }, [updateUser]);

  const extractError = (err, fallback) =>
    err.response?.data?.errors?.[0]?.msg ||
    err.response?.data?.message ||
    fallback;

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    setSavingUsername(true);
    try {
      const res = await userService.updateUsername(username.trim());
      if (res.data?.user) {
        updateUser(res.data.user);
        setProfileForm({
          username: res.data.user.username,
          email: res.data.user.email,
        });
      }
      addToast("Username updated", "success");
    } catch (err) {
      addToast(extractError(err, "Failed to update username"), "error");
    } finally {
      setSavingUsername(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({
        username: profileForm.username.trim(),
        email: profileForm.email.trim(),
      });
      if (res.data?.user) {
        updateUser(res.data.user);
        setUsername(res.data.user.username);
      }
      addToast("Profile updated", "success");
    } catch (err) {
      addToast(extractError(err, "Failed to update profile"), "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      addToast("New passwords do not match", "error");
      return;
    }
    setSavingPassword(true);
    try {
      await userService.updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      addToast("Password updated", "success");
    } catch (err) {
      addToast(extractError(err, "Failed to update password"), "error");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete your account? This cannot be undone.",
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      await userService.deleteAccount();
      logout();
      addToast("Account deleted", "info");
      navigate("/login", { replace: true });
    } catch (err) {
      addToast(extractError(err, "Failed to delete account"), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-sm text-gray-600">
          Manage your username, email, password, and account
        </p>
      </div>

      {/* Account Summary */}
      <Card className="p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-lg font-bold">
          {String(user?.username || "U").charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{user?.username}</p>
          <p className="text-xs text-gray-500">
            {user?.email} • User ID: {user?.id}
          </p>
        </div>
      </Card>

      {/* Update Username */}
      <Card>
        <h2 className="text-base font-semibold text-gray-900 mb-1">
          Update Username
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          4–10 alphanumeric characters (letters and numbers only)
        </p>
        <form onSubmit={handleUpdateUsername} className="space-y-3">
          <Input
            label="New Username"
            name="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Button type="submit" loading={savingUsername}>
            Save Username
          </Button>
        </form>
      </Card>

      {/* Update Profile */}
      <Card>
        <h2 className="text-base font-semibold text-gray-900 mb-4">
          Update Profile Details
        </h2>
        <form onSubmit={handleUpdateProfile} className="space-y-3">
          <Input
            label="Username"
            name="profileUsername"
            value={profileForm.username}
            onChange={(e) =>
              setProfileForm({ ...profileForm, username: e.target.value })
            }
            required
          />
          <Input
            label="Email"
            name="profileEmail"
            type="email"
            value={profileForm.email}
            onChange={(e) =>
              setProfileForm({ ...profileForm, email: e.target.value })
            }
            required
          />
          <Button type="submit" loading={savingProfile}>
            Save Profile
          </Button>
        </form>
      </Card>

      {/* Update Password */}
      <Card>
        <h2 className="text-base font-semibold text-gray-900 mb-1">
          Change Password
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          At least 8 characters with 1 uppercase letter and 1 number
        </p>
        <form onSubmit={handleUpdatePassword} className="space-y-3">
          <Input
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwordForm.currentPassword}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                currentPassword: e.target.value,
              })
            }
            required
          />
          <Input
            label="New Password"
            name="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={(e) =>
              setPasswordForm({ ...passwordForm, newPassword: e.target.value })
            }
            required
          />
          <Input
            label="Confirm New Password"
            name="confirmNewPassword"
            type="password"
            value={passwordForm.confirmNewPassword}
            onChange={(e) =>
              setPasswordForm({
                ...passwordForm,
                confirmNewPassword: e.target.value,
              })
            }
            required
          />
          <Button type="submit" loading={savingPassword}>
            Update Password
          </Button>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <h2 className="text-base font-semibold text-red-700 mb-1">
          Delete Account
        </h2>
        <p className="text-xs text-gray-600 mb-4">
          Permanently remove your account, contacts, notifications, and
          messages.
        </p>
        <Button
          variant="danger"
          loading={deleting}
          onClick={handleDeleteAccount}
        >
          Delete My Account
        </Button>
      </Card>
    </div>
  );
};

export default Profile;
