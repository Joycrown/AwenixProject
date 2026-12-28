import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchProducts, mergeItems } from "./catalog";
import { useAuthContext } from "./authContext";
import { useCart } from "./cartContext";
import { CartItem, orderProps } from "./interface";

/** Puts a past order back in the cart at today's prices, keeping anything else already there. */
export const useReorder = () => {
  const { user } = useAuthContext();
  const { getCart, setCart } = useCart();
  const navigate = useNavigate();
  const [reordering, setReordering] = useState(false);

  const reorder = async (order: orderProps) => {
    setReordering(true);
    try {
      const products = await fetchProducts(user.accessToken);
      const missing: string[] = [];
      const items: CartItem[] = [];

      order.order_items.forEach(({ product_id, product, quantity }) => {
        const current = products.find(({ id }) => id === product_id);
        if (!current) {
          missing.push(product.name);
          return;
        }
        const { name, price, size } = current;
        items.push({ name, price, size, quantity, isCustom: false });
      });
      order.custom_order_items.forEach(({ product_name, quantity, size }) =>
        items.push({ name: product_name, quantity, size: size || "kg", isCustom: true })
      );

      if (missing.length > 0) {
        toast.info(`No longer available: ${missing.join(", ")}`);
      }
      if (items.length === 0) return;

      const cart = getCart();
      setCart({
        items: mergeItems(cart.items, items),
        milling: cart.milling || Boolean(order.milling),
      });
      navigate("/account/cart");
    } catch (error) {
      console.error(error);
      toast.error("Could not load this order. Please try again.");
    } finally {
      setReordering(false);
    }
  };

  return { reorder, reordering };
};
