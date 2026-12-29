/* eslint-disable @typescript-eslint/no-explicit-any */
import { createContext, useState, useEffect, useCallback } from "react";
import { useCookies } from "react-cookie";
import { toast } from "react-toastify";
import { userProps } from "./interface";
import { parseJwt } from "./parser";
import { setSessionHandlers, setSessionTokens, watchSessionEnd } from "./session";

const COOKIE_NAME = "awenix_profiler_user";

const signedOutUser: userProps = {
  accessToken: "",
  name: "",
  refreshToken: "",
  isLogged: false,
};

// Keep the cookie for as long as the refresh token works, so closing the
// browser or the installed app doesn't log the user out.
const cookieOptions = (user: userProps) => {
  const expiry = parseJwt(user.refreshToken)?.exp;
  return {
    path: "/",
    sameSite: "lax" as const,
    secure: window.location.protocol === "https:",
    expires: expiry ? new Date(expiry * 1000) : undefined,
  };
};

// Create a new context object
export const AuthContext = createContext({
  user: signedOutUser,
  setUser: (value: userProps) => {
    () => value;
  },
});

// Provider component to wrap your application
export const AuthProvider = ({ children }: any) => {
  const [cookies, setCookie] = useCookies([COOKIE_NAME]);

  // Initialize context state from cookie or default value
  const [user, setUserState] = useState<userProps>(() => {
    const initialUser = cookies[COOKIE_NAME] || signedOutUser;
    setSessionTokens(initialUser);
    return initialUser;
  });

  const setUser = useCallback((value: userProps) => {
    setSessionTokens(value);
    // Saved before the page changes, so reloading right after login keeps it
    setCookie(COOKIE_NAME, value, cookieOptions(value));
    setUserState(value);
  }, [setCookie]);

  useEffect(() => {
    setSessionHandlers({
      // Requests pick up the new token by themselves. Only the cookie is updated,
      // because changing `user` would reload pages and reset half-filled forms.
      onRefreshed: (accessToken) =>
        setCookie(COOKIE_NAME, { ...user, accessToken }, cookieOptions(user)),
      onExpired: () => {
        toast.error("Please login again...");
        setUser(signedOutUser);
      },
    });
  }, [user, setCookie, setUser]);

  useEffect(() => {
    const expiry = parseJwt(user.refreshToken)?.exp;
    if (expiry) return watchSessionEnd(expiry * 1000);
  }, [user.refreshToken]);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};
