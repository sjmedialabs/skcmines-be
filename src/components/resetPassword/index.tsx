import { FormEvent, useState } from "react";
import { useParams } from "react-router-dom";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import axios, { AxiosError } from "axios";

interface ResetPasswordError {
  message: string;
}

export default function ResetPasswordForm() {
  const { token } = useParams<{ token: string }>(); // token from URL
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/reset-password/${token}`,
        { newPassword: password }
      );
      setSuccess(response.data.message);
    } catch (err) {
      const axiosError = err as AxiosError<ResetPasswordError>;
      setError(axiosError.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center items-center flex-1 w-full max-w-md mx-auto bg-[#fff] rounded-lg shadow mt-[200px] py-[30px]">
        <div>
          <h1 className="mb-2 font-semibold text-gray-800 text-lg dark:text-white/90 text-center">
            Reset Password
          </h1>
          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <Label>New Password</Label>
                <Input
                  type="password"
                  placeholder="Enter new password"
                  className="w-full"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  
                />
              </div>

              <div>
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  
                />
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}
              {success && <p className="text-green-500 text-sm">{success}</p>}

              <div>
                <Button
                  className="w-full"
                  size="sm"
                  disabled={loading}
                  {...({ type: "submit" } as any)}
                >
                  {loading ? "Resetting..." : "Reset Password"}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}