/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";
import { useEffect, useState } from "react";
import { useAuthContext } from "../../../utils/authContext";
import { toast } from "react-toastify";
import { orderProps } from "../../../utils/interface";
import { months } from "../../../utils/data";
import ReceiptDownload from "../../../utils/receiptDownload";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa6";
import OrderPopup from "../../../components/orderPopup";
import { useReorder } from "../../../utils/useReorder";


const PaginationControls = ({
  currentPage,
  totalPages,
  onPageChange,
  hasNext,
  hasPrevious,
}: any) => {
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={!hasPrevious}
        className="flex items-center px-3 py-1 text-sm bg-default-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <FaArrowLeft className="w-4 h-4" />
        Previous
      </button>

      <span className="px-4 py-1 text-sm bg-slate-100 rounded">
        Page {currentPage} of {totalPages}
      </span>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNext}
        className="flex items-center px-3 py-1 text-sm bg-default-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
        <FaArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};

const orderDate = ({ created_at }: orderProps) => {
  const date = new Date(created_at);
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const orderTime = ({ created_at }: orderProps) =>
  new Date(created_at).toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });

const badgeColors: Record<string, string> = {
  confirmed: "bg-green-700",
  received: "bg-blue-700",
};

const statusBadge = ({ status }: orderProps) => (
  <span
    className={`rounded-md px-3 py-2 text-xs font-semibold uppercase text-white ${
      badgeColors[status.toLowerCase()] ?? "bg-orange-700"
    }`}
  >
    {status}
  </span>
);

function Orders() {
  const { user } = useAuthContext();
  const { reorder, reordering } = useReorder();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Loading your orders...");
  const [orders, setOrders] = useState<orderProps[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<orderProps | null>(null);
  const [cancelModal, setCancelModal] = useState<{ open: boolean; orderId: string | null }>({
    open: false,
    orderId: null,
  });
  const itemsPerPage = 5;
  const endpoint = import.meta.env.VITE_AWENIX_BACKEND_URL;

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${endpoint}/orders/me?page=${currentPage}&size=${itemsPerPage}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      })
      .then((res) => {
        const responseData = res.data;
        setOrders(responseData.items);
        setStatus("You have no orders yet.");
        setTotalPages(responseData.pages);
        setHasNext(responseData.has_next);
        setHasPrevious(responseData.has_previous);
      })
      .catch((err) => {
        setStatus("We couldn't load your orders. Check your internet connection.");
        if (err?.response?.status === 400) {
          toast.error(err?.response?.data?.detail);
        }
      })
      .finally(() => setLoading(false));
  }, [user, currentPage, endpoint]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Open the cancel modal
  const openCancelModal = (orderId: string) => {
    setCancelModal({ open: true, orderId });
  };

  // Cancel order after user confirms via modal
  const handleConfirmCancel = async () => {
    if (!cancelModal.orderId) return;
    const orderId = cancelModal.orderId;
    setLoading(true);
    try {
      await axios.delete(`${endpoint}/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${user.accessToken}`,
        },
      });
      toast.success("Order canceled successfully");
      // Remove canceled order from state
      setOrders((prev) => prev.filter((o) => o.order_id !== orderId));
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Unable to cancel order. Please try again.");
    } finally {
      setLoading(false);
      setCancelModal({ open: false, orderId: null });
    }
  };

  const actions = (order: orderProps) => (
    <div
      className="flex flex-wrap lg:flex-nowrap items-center gap-2 lg:justify-center cursor-default"
      onClick={(e) => e.stopPropagation()}
    >
      <ReceiptDownload receiptUrl={order.user_receipt_url} orderId={order.order_id} />
      <button
        onClick={() => reorder(order)}
        disabled={reordering}
        className="text-xs px-3 py-2.5 bg-default-500 text-white rounded whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Re-order
      </button>
      <button
        onClick={() => openCancelModal(order.order_id)}
        disabled={order.status.toLowerCase() !== "ordered"}
        className="text-xs px-3 py-2.5 bg-red-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Cancel
      </button>
    </div>
  );

  return (
    <div className="flex flex-col w-full min-w-0">
      {/* Header Section */}
      <div className="flex-none">
        <h4 className="text-default-400 text-xl mb-4">Orders</h4>
      </div>

      <div className={loading ? "opacity-50" : ""} aria-busy={loading}>
        {orders.length === 0 && <p className="text-center py-8">{status}</p>}

        {/* Phones and tablets */}
        <ul className="space-y-3 lg:hidden">
          {orders.map((order) => (
            <li
              key={order.order_id}
              className="bg-slate-100 rounded-lg p-4 space-y-3 cursor-pointer"
              onClick={() => setSelectedOrder(order)}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{order.order_id}</span>
                {statusBadge(order)}
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>
                  {orderDate(order)}, {orderTime(order)}
                </span>
                <span className="font-semibold">₦{order.total_price.toLocaleString("en-gb")}</span>
              </div>
              {actions(order)}
            </li>
          ))}
        </ul>

        {/* Computers */}
        {orders.length > 0 && (
          <div className="overflow-x-auto max-lg:hidden">
            <table className="border-separate border-spacing-y-2 text-sm w-full">
              <thead className="bg-default-500 text-white">
                <tr>
                  <th className="text-start p-3">Order ID</th>
                  <th className="text-start px-3">Time</th>
                  <th className="text-start px-3">Date</th>
                  <th className="text-start px-3">Total Price(₦)</th>
                  <th className="text-center">Status</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody className="border bg-slate-100 [&>*:nth-child(even)]:bg-slate-300">
                {orders.map((order) => (
                  <tr
                    key={order.order_id}
                    className="cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <td className="p-3">{order.order_id}</td>
                    <td className="p-3 whitespace-nowrap">{orderTime(order)}</td>
                    <td className="p-3">{orderDate(order)}</td>
                    <td className="p-3">{order.total_price.toLocaleString("en-gb")}</td>
                    <td className="p-3 text-center">{statusBadge(order)}</td>
                    <td className="p-3">{actions(order)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer Section */}
      <div className="flex-none mt-4">
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
        />
      </div>

      {/* Order Popup */}
      {selectedOrder && (
        <OrderPopup
          order={selectedOrder}
          closeFn={() => setSelectedOrder(null)}
        />
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black bg-opacity-70"
            onClick={() => setCancelModal({ open: false, orderId: null })}
          />
          {/* Modal Box */}
          <div className="relative bg-white p-6 rounded shadow-md w-[90%] max-w-sm">
            <h2 className="text-lg font-bold mb-4">Cancel Order</h2>
            <p className="text-sm mb-6">
              Are you sure you want to cancel this order?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setCancelModal({ open: false, orderId: null })}
                className="px-4 py-2 text-sm rounded bg-gray-300"
              >
                No
              </button>
              <button
                onClick={handleConfirmCancel}
                className="px-4 py-2 text-sm rounded bg-red-600 text-white"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Orders;
