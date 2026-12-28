import { useState } from "react";
import { MdClose } from "react-icons/md";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useCart } from "../utils/cartContext";
import { isSameItem } from "../utils/catalog";
import { CartItem, productProps } from "../utils/interface";

interface productPopProps extends Omit<productProps, "quantity" | "image"> {}

function ProductPopup(props: productPopProps) {
  const { price, name, description, closeFn, size } = props;
  const [quantity, setQuantity] = useState<number>(1);
  const navigate = useNavigate();
  const { getCart, setCart } = useCart();

  const removeQuantity = () => {
    setQuantity((prev) => Math.max(prev - 1, 0));
  };

  const addQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const changeQuantity = (value: string) => {
    if (value === "") {
      setQuantity(0);
      return;
    }
    const parsedValue = parseFloat(value);
    if (!isNaN(parsedValue)) {
      setQuantity(parsedValue);
    }
  };

  const addToCart = () => {
    if (quantity <= 0) return false;

    const item: CartItem = { name, price, size, quantity, isCustom: false };
    const cart = getCart();
    const exists = cart.items.some((other) => isSameItem(other, item));
    setCart({
      ...cart,
      items: exists
        ? cart.items.map((other) =>
            isSameItem(other, item)
              ? { ...item, quantity: other.quantity + quantity }
              : other
          )
        : [...cart.items, item],
    });
    return true;
  };

  const addAndClose = () => {
    if (!addToCart()) return;
    toast.success("Added to your cart");
    closeFn();
  };

  const headToCart = () => {
    if (addToCart()) navigate("/account/cart");
  };

  return (
    <div className="fixed w-full h-screen left-0 top-0 flex items-center justify-center z-50">
      <div
        onClick={closeFn}
        className="absolute w-full h-full bg-black bg-opacity-70 cursor-pointer"
      />
      <div className="relative py-8 px-6 bg-white rounded max-w-sm">
        <MdClose
          size="1.2rem"
          onClick={closeFn}
          className="absolute right-3 top-3 cursor-pointer"
        />
        <div className="pb-3 border-b border-black space-y-2">
          <h4 className="capitalize font-medium">{name}</h4>
          <p className="text-sm">{description}</p>
        </div>
        <p className="py-4 text-sm">
          +₦ {price}/{size}
        </p>

        <div className="flex flex-wrap gap-3">
          <div className="flex">
            <div
              onClick={removeQuantity}
              className="py-2 px-4 cursor-pointer select-none border rounded-l active:bg-default-500 active:text-white"
            >
              -
            </div>
            <input
              type="number"
              step="any"
              value={quantity}
              onChange={(e) => changeQuantity(e.target.value)}
              className="border-t border-b outline-none text-center max-w-16"
            />
            <div
              onClick={addQuantity}
              className="py-2 px-4 cursor-pointer select-none border rounded-r active:bg-default-500 active:text-white"
            >
              +
            </div>
          </div>
          <div
            onClick={addAndClose}
            className="border border-default-500 text-default-500 py-3 px-4 cursor-pointer rounded text-xs"
          >
            Add to cart
          </div>
          <div
            onClick={headToCart}
            className="bg-default-500 text-white py-3 px-4 cursor-pointer rounded text-xs"
          >
            Continue process
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductPopup;
