import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { CartState } from "./interface";
import { useAuthContext } from "./authContext";

const emptyCart: CartState = { items: [], milling: false };

// Each customer has their own cart, in case a device is shared
const storageKey = (owner: string) => `awenix_cart:${owner}`;

const readCart = (owner: string): CartState => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(owner)) || "null");
    return Array.isArray(saved?.items)
      ? { items: saved.items, milling: Boolean(saved.milling) }
      : emptyCart;
  } catch {
    return emptyCart;
  }
};

interface CartContextValue {
  cart: CartState;
  /** Reads the saved cart without subscribing to changes. */
  getCart: () => CartState;
  setCart: (cart: CartState) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue>({
  cart: emptyCart,
  getCart: () => emptyCart,
  setCart: () => {},
  clearCart: () => {},
});

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuthContext();
  const owner = user.name;
  const [state, setState] = useState(() => ({ owner, cart: readCart(owner) }));

  // Someone else logged in: switch to their cart
  if (state.owner !== owner) setState({ owner, cart: readCart(owner) });

  const getCart = useCallback(() => readCart(owner), [owner]);

  const setCart = useCallback(
    (cart: CartState) => {
      localStorage.setItem(storageKey(owner), JSON.stringify(cart));
      setState({ owner, cart });
    },
    [owner]
  );

  const clearCart = useCallback(() => setCart(emptyCart), [setCart]);

  // Keep other open tabs in step
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey(owner)) {
        setState({ owner, cart: readCart(owner) });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [owner]);

  const value = useMemo(
    () => ({ cart: state.cart, getCart, setCart, clearCart }),
    [state.cart, getCart, setCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
