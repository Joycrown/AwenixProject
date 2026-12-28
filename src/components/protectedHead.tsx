import { logo } from "../assets";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { ImExit } from "react-icons/im";
import { RxAvatar } from "react-icons/rx";
import { FiDownload, FiShoppingBag, FiShoppingCart } from "react-icons/fi";
import SearchForm from "./searchForm";
import { useAuthContext } from "../utils/authContext";
import { useCart } from "../utils/cartContext";
import { useInstallPrompt } from "../utils/installPrompt";

function ProtectedHeader() {
  const navigate = useNavigate();
  const { setUser } = useAuthContext();
  const { cart } = useCart();
  const installApp = useInstallPrompt();

  const [showAccount, setShowAccount] = useState(false);

  const logOut = () => {
    setUser({ accessToken: "", refreshToken: "", name: "", isLogged: false });
    navigate("/");
  };

  return (
    <header className="max-w-[1200px] w-[95%] py-4 mx-auto relative">
      <nav className="flex justify-between max-container items-center">
        <Link className="relative z-10" to="/account/home">
          <img src={logo} alt="Awenix logo" width={"30px"} height={"30px"} />
        </Link>

        <div className="flex gap-3 items-center w-full max-w-80 justify-end">
          <SearchForm className="max-sm:hidden ml-auto" />

          <div className="flex gap-3 items-center">
            {showAccount && (
              <div
                onClick={() => setShowAccount(false)}
                className="fixed w-full h-screen left-0 top-0 z-20 cursor-pointer"
              />
            )}
            <Link
              to="/account/cart"
              className="relative"
              aria-label={`Cart, ${cart.items.length} items`}
            >
              <FiShoppingCart size="1.4rem" />
              {cart.items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-default-400 text-white text-[10px] leading-4 min-w-4 px-1 text-center rounded-full">
                  {cart.items.length}
                </span>
              )}
            </Link>
            {/*Account options dropdown */}
            <RxAvatar
              className="bg-default-500 text-default-800 rounded-full cursor-pointer"
              size="1.5rem"
              onClick={() => {
                setShowAccount((prev) => !prev);
              }}
            />

            {showAccount && (
              <div className="absolute top-[4.55rem] right-[0.10rem] bg-opacity-25 bg-default-500 bg-blur-lg backdrop-filter backdrop-blur-lg backdrop-saturate-200 rounded-lg py-6 px-4 z-50">
                <div className="flex flex-col gap-5 text-sm">
                  <Link
                    to="/account/dashboard/profile"
                    className="flex items-center text-default-800 gap-4 cursor-pointer"
                  >
                    <RxAvatar size="1.2rem" /> Manage My Account
                  </Link>
                  <Link
                    to="/account/dashboard/orders"
                    className="flex items-center text-default-800 gap-4 cursor-pointer"
                  >
                    <FiShoppingBag size="1.2rem" /> My Orders
                  </Link>
                  {installApp && (
                    <div
                      onClick={installApp}
                      className="flex items-center text-default-800 gap-4 cursor-pointer"
                    >
                      <FiDownload size="1.2rem" /> Install App
                    </div>
                  )}
                  <div
                    onClick={logOut}
                    className="flex items-center text-default-800 gap-4 cursor-pointer"
                  >
                    <ImExit size="1.2rem" /> Logout
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default ProtectedHeader;
