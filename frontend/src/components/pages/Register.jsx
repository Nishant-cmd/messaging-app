import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import Button from "../common/Button";
import Input from "../common/Input";
import Card from "../common/Card";

const Register = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await register({
        username: form.username,
        email: form.email,
        password: form.password,
      });
      addToast("Account created! You can now sign in.", "success");
      navigate("/login", { replace: true });
    } catch (err) {
      if (!err.response) {
        setError("Cannot reach the server. Make sure the backend is running.");
      } else {
        setError(
          err.response?.data?.errors?.[0]?.msg ||
            err.response?.data?.message ||
            "Registration failed",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <span className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3">
            M
          </span>
          <h2 className="text-2xl font-bold text-gray-900">Create an account</h2>
          <p className="text-sm text-gray-600 mt-1">Join Messenger today</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Input
              label="Username"
              name="username"
              type="text"
              placeholder="JohnDoe76"
              value={form.username}
              onChange={handleChange}
              wrapperClassName="mb-1"
              required
            />
            <p className="text-xs text-gray-400">
              4–10 alphanumeric characters (letters and numbers only)
            </p>
          </div>
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="johndoe@gmail.com"
            value={form.email}
            onChange={handleChange}
            required
          />
          <div>
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              wrapperClassName="mb-1"
              required
            />
            <p className="text-xs text-gray-400">
              At least 8 characters with 1 uppercase letter and 1 number
            </p>
          </div>
          <Input
            label="Confirm password"
            name="confirm_password"
            type="password"
            placeholder="••••••••"
            value={form.confirm_password}
            onChange={handleChange}
            required
          />
          <Button type="submit" loading={loading} className="w-full mt-2">
            Register
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-primary-600 hover:underline font-medium"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
};

export default Register;
