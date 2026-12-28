/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { useState } from "react";
import { toast } from "react-toastify";
// import { googleIcon } from "../../../assets";
import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../../utils/authContext";
import { pageAfterLogin } from "../../../utils/marketing";
import LoadingScreen from "../../../components/loadingScreen";
import PasswordInput from "../../../components/passwordInput";

function Login() {
  const { setUser } = useAuthContext();
  const [details, setDetails] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = (e: any) => {
    e.preventDefault();

    const endpoint = import.meta.env.VITE_AWENIX_BACKEND_URL;
    const body = {
      username: details.email,
      password: details.password,
      client_id: "",
      client_secret: "",
      scope: "",
      grant_type: "",
    };
    setLoading(true);

    axios
      .post(`${endpoint}/login`, body, {
        data: {
          grant_type: "",
          scope: "",
          username: details.email,
          password: details.password,
          client_id: "",
          client_secret: "",
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      })
      .then((res) => {
        const { access_token, refresh_token, current_user, user_type } = res.data;

        // The server accepts staff here too, but they can't place orders
        if (user_type === "admin") {
          toast.error("This is a staff account. Please log in with a customer account to order.");
          setLoading(false);
          return;
        }

        setUser({
          accessToken: access_token,
          refreshToken: refresh_token,
          name: current_user,
          isLogged: true,
        });

        navigate(pageAfterLogin());
        setLoading(false);
      })
      .catch((err) => {
        const detail = err?.response?.data?.detail;
        toast.error(
          typeof detail === "string"
            ? detail.replace(/0-9./g, "")
            : "Could not log in. Check your internet connection and try again."
        );

        setLoading(false);
      });
  };

  // const handleSignIn = () => {
  //   console.log("Signing up with google");
  // };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col justify-center gap-4 text-black h-full w-full max-w-sm mx-auto"
    >
      {loading && <LoadingScreen />}
      <h2>Log in to Awenix</h2>
      <p>Enter your details below</p>

      {/* Email address or Phone number */}
      <input
        placeholder="Email address"
        className="border-b px-2 py-3 outline-none"
        value={details.email}
        onChange={(e) =>
          setDetails((prev) => ({ ...prev, email: e.target.value }))
        }
        required
      />

      <PasswordInput
        value={details.password}
        setValue={(value: string) =>
          setDetails((prev) => ({ ...prev, password: value }))
        }
        id="password"
        placeholder="Password"
        customClass={false}
      />

      <div>
        <Link
          className="ml-auto block w-fit text-xs hover:underline underline-offset-8 hover:text-default-500"
          to="/account/forgot-password-1"
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        className="py-3 px-6 bg-default-500 text-white rounded outline-none border-none"
      >
        Log in
      </button>

      {/* <div
        onClick={handleSignIn}
        className="w-full py-3 px-4 cursor-pointer bg-transparent flex gap-4 items-center justify-center border-default-100 border rounded-md"
      >
        <img className="w-6 mx-0" src={googleIcon} alt="Sign up with google" />{" "}
        Sign in with Google
      </div> */}

      <p className="text-center text-sm">
        Don't have account?{" "}
        <Link
          className="hover:underline underline-offset-8 hover:text-default-500"
          to="/account/register"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}

export default Login;
