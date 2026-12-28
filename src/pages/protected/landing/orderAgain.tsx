import axios from "axios";
import { useEffect, useState } from "react";
import { useAuthContext } from "../../../utils/authContext";
import { orderProps } from "../../../utils/interface";
import { useReorder } from "../../../utils/useReorder";

function OrderAgainSection() {
  const { user } = useAuthContext();
  const { reorder, reordering } = useReorder();
  const [lastOrder, setLastOrder] = useState<orderProps | null>(null);

  useEffect(() => {
    if (!user.accessToken) return;
    axios
      .get(`${import.meta.env.VITE_AWENIX_BACKEND_URL}/orders/me?page=1&size=1`, {
        headers: { Authorization: `Bearer ${user.accessToken}` },
      })
      .then((res) => setLastOrder(res.data.items[0] ?? null))
      .catch((err) => console.error(err));
  }, [user]);

  if (!lastOrder) return null;

  const summary = [
    ...lastOrder.order_items.map(({ product, quantity }) => `${quantity} × ${product.name}`),
    ...lastOrder.custom_order_items.map(
      ({ product_name, quantity }) => `${quantity} × ${product_name}`
    ),
  ].join(", ");

  return (
    <div className="border rounded shadow-sm p-4 md:p-6 flex max-sm:flex-col sm:items-center justify-between gap-4">
      <div className="min-w-0">
        <h4 className="font-medium">Order again</h4>
        <p className="text-sm capitalize truncate">{summary}</p>
      </div>
      <button
        onClick={() => reorder(lastOrder)}
        disabled={reordering}
        className="bg-default-500 text-white py-3 px-6 rounded text-sm whitespace-nowrap disabled:opacity-60"
      >
        {reordering ? "Loading..." : "Add to cart"}
      </button>
    </div>
  );
}

export default OrderAgainSection;
