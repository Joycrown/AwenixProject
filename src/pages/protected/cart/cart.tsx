// Cart.tsx
import axios from "axios";
import { useEffect, useState } from "react";
import { MdDeleteOutline } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import LoadingScreen from "../../../components/loadingScreen";
import { useAuthContext } from "../../../utils/authContext";
import { useCart } from "../../../utils/cartContext";
import {
  fetchProducts,
  fetchServices,
  isMilling,
  isSameItem,
  weightInKg,
} from "../../../utils/catalog";
import { CartItem, productProps, ServiceOut } from "../../../utils/interface";
import { useOnline } from "../../../utils/useOnline";

const naira = (amount: number) =>
  `₦ ${amount.toLocaleString("en-gb", { maximumFractionDigits: 2 })}`;

interface QuantityInputProps {
  label: string;
  quantity: number;
  onChange: (quantity: number) => void;
}

// Keeps what is being typed, and only saves quantities above zero
function QuantityInput({ label, quantity, onChange }: QuantityInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      aria-label={label}
      className="border border-default-700 px-3 py-2 rounded w-20"
      type="number"
      inputMode="decimal"
      min="0"
      step="any"
      value={draft ?? quantity}
      onChange={(e) => {
        setDraft(e.target.value);
        const parsed = parseFloat(e.target.value);
        if (parsed > 0) onChange(parsed);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

function Cart() {
  const { user } = useAuthContext();
  const { cart, setCart, clearCart } = useCart();
  const online = useOnline();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<productProps[] | null>(null);
  const [services, setServices] = useState<ServiceOut[] | null>(null);

  // Load today's prices, since the cart may have been saved days ago
  useEffect(() => {
    if (!user.accessToken) return;
    fetchProducts(user.accessToken).then(setProducts).catch(console.error);
    fetchServices(user.accessToken).then(setServices).catch(console.error);
  }, [user]);

  const lines = cart.items.map((item) => {
    const product = item.isCustom
      ? undefined
      : products?.find(({ name }) => name === item.name);
    return {
      item,
      price: product?.price ?? item.price,
      size: product?.size ?? item.size,
      unavailable: !item.isCustom && products !== null && !product,
    };
  });

  const millingPrice = services?.find(isMilling)?.price;
  const subtotal = lines.reduce(
    (sum, { item, price }) => sum + (price ?? 0) * item.quantity,
    0
  );
  const totalKg = lines.reduce(
    (sum, { item, size }) => sum + weightInKg(item.quantity, size),
    0
  );
  const millingCost = cart.milling ? (millingPrice ?? 0) * totalKg : 0;
  const hasUnavailable = lines.some(({ unavailable }) => unavailable);

  const changeQuantity = (target: CartItem, quantity: number) =>
    setCart({
      ...cart,
      items: cart.items.map((item) =>
        isSameItem(item, target) ? { ...item, quantity } : item
      ),
    });

  const removeItem = (target: CartItem) =>
    setCart({
      ...cart,
      items: cart.items.filter((item) => !isSameItem(item, target)),
    });

  const checkout = async () => {
    if (hasUnavailable) {
      toast.error("Please remove the items that are no longer available");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_AWENIX_BACKEND_URL}/create_orders`,
        {
          items: cart.items.map(({ name, quantity, isCustom, size }) =>
            isCustom
              ? { product_name: name, quantity, is_custom: true, size }
              : { product_name: name, quantity }
          ),
          // The backend works out the milling cost. The amount is only
          // here for backends that don't support `milling` yet.
          milling: cart.milling,
          miscellaneous: millingCost,
        },
        { headers: { Authorization: `Bearer ${user.accessToken}` } }
      );
      clearCart();
      navigate(
        `/account/payment/payment-verification?orderId=${res.data.order_id}`
      );
    } catch (error) {
      console.error(error);
      const detail = axios.isAxiosError(error) && error.response?.data?.detail;
      toast.error(
        typeof detail === "string" ? detail : "Failed to process order"
      );
      setLoading(false);
    }
  };

  return (
    <section className="max-w-[1200px] w-[95%] mx-auto space-y-12 pt-12 text-sm pb-16">
      {loading && <LoadingScreen />}
      <h4>
        <Link to="/account/home" className="text-default-700">
          Home
        </Link>{" "}
        / Cart
      </h4>

      {lines.length === 0 ? (
        <div className="text-center space-y-6 py-12">
          <p className="text-base">Your cart is empty</p>
          <Link
            to="/account/products?q="
            className="inline-block bg-default-500 text-white py-3 px-6 rounded"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-3">
            {lines.map(({ item, price, size, unavailable }) => (
              <li
                key={`${item.isCustom}-${item.name}`}
                className="flex items-center gap-3 sm:gap-6 p-4 sm:px-6 shadow rounded"
              >
                <div className="flex-1 min-w-0">
                  <p className="capitalize font-medium break-words">{item.name}</p>
                  {unavailable ? (
                    <p className="text-default-400">No longer available</p>
                  ) : (
                    <p>
                      {price === undefined
                        ? "Custom item"
                        : `${naira(price)}/${size}`}
                    </p>
                  )}
                </div>
                <QuantityInput
                  label={`Quantity of ${item.name}`}
                  quantity={item.quantity}
                  onChange={(quantity) => changeQuantity(item, quantity)}
                />
                <p className="w-24 text-right">
                  {price === undefined ? "N/A" : naira(price * item.quantity)}
                </p>
                <button
                  onClick={() => removeItem(item)}
                  aria-label={`Remove ${item.name}`}
                  className="text-default-400"
                >
                  <MdDeleteOutline size="1.4rem" />
                </button>
              </li>
            ))}
          </ul>

          <label className="flex items-center gap-3 p-4 sm:px-6 shadow rounded cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={cart.milling}
              onChange={(e) => setCart({ ...cart, milling: e.target.checked })}
            />
            <span>
              Add milling service
              {millingPrice !== undefined && ` (${naira(millingPrice)}/kg)`}
            </span>
          </label>

          <div className="flex justify-between gap-3">
            <Link
              className="border border-default-100 py-4 px-4 sm:px-8 rounded"
              to="/account/home#products"
            >
              Return to shop
            </Link>
            <Link
              to="/account/products/custom-order"
              className="border border-default-100 py-4 px-4 sm:px-8 rounded"
            >
              Edit order
            </Link>
          </div>

          {/* Total Breakdown */}
          <div className="ml-auto border-2 border-default-100 rounded px-4 py-6 max-w-sm space-y-2">
            <h5 className="font-medium">Cart Total</h5>
            <div className="flex justify-between border-b border-default-100 py-3">
              <span>Subtotal:</span>
              <span>{naira(subtotal)}</span>
            </div>
            <div className="flex justify-between border-b border-default-100 py-3">
              <span>Quantity (in KG):</span>
              <span>{totalKg.toFixed(2)} KG</span>
            </div>
            {cart.milling && (
              <div className="flex justify-between border-b border-default-100 py-3">
                <span>Milling Cost:</span>
                <span>
                  {millingPrice === undefined
                    ? "Added at checkout"
                    : naira(millingCost)}
                </span>
              </div>
            )}
            <div className="flex justify-between py-3 font-medium">
              <span>Total:</span>
              <span>{naira(subtotal + millingCost)}</span>
            </div>
            <button
              onClick={checkout}
              disabled={loading || !online}
              className="w-full bg-default-500 text-white py-3 px-4 rounded text-center mt-4 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {online ? "Proceed to checkout" : "Connect to the internet to check out"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Cart;
