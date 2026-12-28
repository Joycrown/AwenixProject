import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import Footer from "../components/footer";
import { useAuthContext } from "../utils/authContext";
import ProtectedHeader from "../components/protectedHead";

function ProtectedRoutes() {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Scroll to the section when the page mounts
    if (location.hash) {
      const sectionId = location.hash.substring(1);
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // Scroll to the top of the page if no hash is provided
      window.scrollTo(0, 0);
    }
  }, [location]);

  // Expired tokens are renewed by utils/session.ts when a request needs it
  useEffect(() => {
    if (!user.accessToken) navigate("/account/login", { replace: true });
  }, [navigate, user.accessToken]);

  return (
    <main className="flex flex-col min-h-screen">
      <ProtectedHeader />
      <Outlet />
      <Footer />
    </main>
  );
}

export default ProtectedRoutes;
