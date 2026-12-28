import { MdClose } from "react-icons/md";
import { orderProps } from "../utils/interface"; // Ensure this interface includes order_items, custom_order_items, and payment
import { useReorder } from "../utils/useReorder";

interface OrderPopupProps {
  order: orderProps;
  closeFn: () => void;
  // handleConfirm: (paymentRef: string, orderId: string) => void;
}

function OrderPopup({ order, closeFn}: OrderPopupProps) {
  const { reorder, reordering } = useReorder();
  
  

  // Extract standard and custom order items from order
  const items = order.order_items;
  // const customOrderItems = order.custom_order_items;

  const getPaymentMethodLabel = (option: string): string => {
    switch (option) {
      case "full":
        return "Full Payment";
      case "installment":
        return "Installmental Payment";
      case "delivery":
        return "Cash on Delivery/Carriage";
      default:
        return option; // Fallback, if needed.
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      {/* Backdrop */}
      <div onClick={closeFn} className="absolute inset-0 bg-black bg-opacity-70 cursor-pointer" />
      <div className="relative bg-white rounded p-6 w-[90%] sm:w-[80%] md:w-[60%] max-h-[80vh] overflow-y-auto">
        {/* Close Icon */}
        <div className="absolute right-4 top-4">
          <MdClose size="1.5rem" onClick={closeFn} className="cursor-pointer" />
        </div>
        <h3 className="text-xl font-bold mb-4">Order Details</h3>

        {/* Payment Details Section */}
        {order.payment && (
          <div className="border p-4 rounded mb-4">
            <h5 className="text-lg font-bold mb-2">Payment Details</h5>
            <p>
              <strong>Payment Method:</strong>{" "}
              {getPaymentMethodLabel(order.payment.payment_option)}
            </p>
            {(order.payment.payment_option === "full" ||
              order.payment.payment_option === "installment") && (
              <>
                <p>
                  <strong>Bank Paid To:</strong> {order.payment.bank}
                </p>
                <p>
                  <strong>Payee Name:</strong> {order.payment.payee_name}
                </p>
                <p>
                  <strong>Amount Paid:</strong>{" "}
                  {order.payment.amount_paid
                    ? `₦ ${order.payment.amount_paid.toLocaleString("en-GB")}`
                    : "N/A"}
                </p>
              </>
            )}
            {order.payment.payment_option === "delivery" && (
              <p>
                <strong>Delivery Person:</strong> {order.payment.delivery_person}
              </p>
            )}
          </div>
        )}

        {/* Standard Order Items Section */}
        {order.order_items.length > 0 && (
          <div>
            <h5 className="text-lg font-bold mb-2">Standard Order Items</h5>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-default-500 text-white">
                  <tr>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-center">Price/Unit</th>
                    <th className="px-4 py-2 text-center">Quantity</th>
                    <th className="px-4 py-2 text-center">Total Price</th>
                  </tr>
                </thead>
                <tbody className="bg-slate-100">
                  {items.map((item, index) => (
                    <tr key={`${index}-${item.product_id}`}>
                      <td className="px-4 py-2 capitalize">{item.product.name}</td>
                      <td className="px-4 py-2 text-center">₦ {item.price_per_unit}</td>
                      <td className="px-4 py-2 text-center">{item.quantity}</td>
                      <td className="px-4 py-2 text-center">
                        ₦ {item.total_price.toLocaleString("en-GB")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Custom Order Items Section */}
        {order.custom_order_items.length > 0 && (
          <div>
            <h5 className="text-lg font-bold mb-2">Custom Order Items</h5>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-default-500 text-white">
                  <tr>
                    <th className="px-4 py-2 text-left">Name</th>
                    <th className="px-4 py-2 text-center">Quantity</th>
                  </tr>
                </thead>
                <tbody className="bg-slate-100">
                  {order.custom_order_items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2 capitalize">{item.product_name}</td>
                      <td className="px-4 py-2 text-center">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary Section */}
        <div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <tbody>
                {order.milling && (
                  <tr className="font-medium">
                    <td className="px-4 py-2">Milling Service</td>
                    <td className="px-4 py-2 text-center">₦ {order.milling.price_per_kg}</td>
                    <td className="px-4 py-2 text-center">{order.milling.total_kg} KG</td>
                    <td className="px-4 py-2 text-center"> ₦ {order.milling.cost.toLocaleString("en-GB")}</td>
                  </tr>
                )}
                <tr className="font-bold">
                  <td className="px-4 py-2" colSpan={3}>
                    Grand Total
                  </td>
                  <td className="px-4 py-2 text-center">
                    ₦ {order.total_price.toLocaleString("en-GB")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>


        {/* Re-order Button */}
        <div className="flex gap-3 mt-4">
          <div
            onClick={reordering ? undefined : () => reorder(order)}
            className={`bg-default-500 text-white py-3 px-4 rounded text-xs ${reordering ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
          >
            {reordering ? "Loading..." : "Re-order same feed"}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderPopup;
