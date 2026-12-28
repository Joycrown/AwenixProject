import axios from "axios";
import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import Preloader from "../../components/preloader";
import { useAuthContext } from "../../utils/authContext";
import { useCart } from "../../utils/cartContext";
import { fetchProducts } from "../../utils/catalog";
import { openMessage, rememberMessage } from "../../utils/marketing";
import { orderProps } from "../../utils/interface";
import { useReorder } from "../../utils/useReorder";

/** Where the button in an email or banner leads. It gets the cart ready, then moves on. */
function OpenMessage() {
  const { user } = useAuthContext();
  const { getCart, setCart } = useCart();
  const { reorder } = useReorder();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    const token = params.get("m") ?? "";

    const addProduct = async (productId: number | null) => {
      const product = (await fetchProducts(user.accessToken)).find(({ id }) => id === productId);
      if (!product) {
        toast.info("This product is no longer available");
        return navigate("/account/home#products", { replace: true });
      }
      const cart = getCart();
      const { name, price, size } = product;
      if (!cart.items.some((item) => !item.isCustom && item.name === name)) {
        setCart({
          ...cart,
          items: [...cart.items, { name, price, size, quantity: 1, isCustom: false }],
        });
      }
      navigate("/account/cart", { replace: true });
    };

    const orderAgain = async () => {
      const { data } = await axios.get<{ items: orderProps[] }>(
        `${import.meta.env.VITE_AWENIX_BACKEND_URL}/orders/me?page=1&size=1`,
        { headers: { Authorization: `Bearer ${user.accessToken}` } }
      );
      if (data.items[0]) await reorder(data.items[0]);
      // Nothing could be put in the cart, so we are still here
      if (window.location.pathname === "/go") navigate("/account/home", { replace: true });
    };

    const open = async () => {
      try {
        const { link, product_id, order_id } = await openMessage(token);
        if (!user.accessToken) {
          rememberMessage(token);
          navigate("/account/login", { replace: true });
        } else if (link === "product") {
          await addProduct(product_id);
        } else if (link === "reorder") {
          await orderAgain();
        } else if (link === "payment") {
          navigate(`/account/payment/payment-verification?orderId=${order_id}`, { replace: true });
        } else {
          navigate("/account/home#products", { replace: true });
        }
      } catch (error) {
        console.error(error);
        navigate("/account/home", { replace: true });
      }
    };
    open();
  }, [params, user, navigate, getCart, setCart, reorder]);

  return <Preloader />;
}

export default OpenMessage;
