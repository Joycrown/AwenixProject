import { useContext } from "react";
import { CartContext } from "./cartProvider";

// Custom hook to use the cart
export const useCart = () => useContext(CartContext);
