import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../api/supabase";
import { useForm } from "react-hook-form";

interface RegisterFormData {
  username: string;
  email: string;
  password: string;
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<RegisterFormData>();

  const onSubmit = async (data: RegisterFormData) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
    });

    if (error) {
      setError("email", { message: error.message });
      return;
    }

    if (authData.user) {
      await supabase.from("users").insert({
        id: authData.user.id,
        username: data.username,
      });
    }

    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-md bg-zinc-900 p-8 rounded-xl space-y-5"
      >
        <h1 className="text-2xl font-bold text-center">Register</h1>

        <div>
          <input
            type="text"
            placeholder="Display name"
            className="w-full p-3 rounded bg-zinc-800 outline-none"
            {...register("username", {
              required: "Please enter your display name",
              minLength: {
                value: 3,
                message: "Display name must be at least 3 characters",
              },
              maxLength: {
                value: 50,
                message: "Display name cannot exceed 50 characters",
              },
            })}
          />
          {errors.username && (
            <p className="text-red-500 text-sm mt-1">
              {errors.username.message}
            </p>
          )}
        </div>

        <div>
          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 rounded bg-zinc-800 outline-none"
            {...register("email", {
              required: "Please enter your email",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Invalid email address",
              },
            })}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Mật khẩu"
            className="w-full p-3 rounded bg-zinc-800 outline-none"
            {...register("password", {
              required: "Please enter your password",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message:
                  "Password must contain uppercase, lowercase and number",
              },
            })}
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-red-600 hover:bg-red-700 transition p-3 rounded font-semibold disabled:opacity-50"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>

        <p className="text-center text-sm text-zinc-400">
          Already have an account?{" "}
          <Link to="/login" className="text-red-500 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
