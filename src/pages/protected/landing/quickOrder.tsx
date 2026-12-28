import axios from "axios";
import { FormEvent, useState } from "react";
import { MdMic, MdStop } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useAuthContext } from "../../../utils/authContext";
import { useCart } from "../../../utils/cartContext";
import { mergeItems } from "../../../utils/catalog";
import { useOnline } from "../../../utils/useOnline";
import { canRecord, useRecorder } from "../../../utils/useRecorder";

const endpoint = import.meta.env.VITE_AWENIX_BACKEND_URL;
const MAX_LENGTH = 500;

const naira = (amount: number) => `₦${amount.toLocaleString("en-gb")}`;

const errorMessage = (error: unknown) => {
  const detail = axios.isAxiosError(error) && error.response?.data?.detail;
  return typeof detail === "string"
    ? detail
    : "Something went wrong. Please try again, or use Custom Order.";
};

interface OrderDraft {
  items: { product_name: string; price: number; size: string; quantity: number }[];
  milling: boolean;
  unclear: string[];
}

/** Turns a typed or spoken message into an order preview. Nothing reaches the cart until the customer agrees. */
function QuickOrderSection() {
  const { user } = useAuthContext();
  const { cart, getCart, setCart } = useCart();
  const online = useOnline();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [transcribing, setTranscribing] = useState(false);

  // Spoken words go into the box first, so the customer can correct them
  const transcribe = async (audio: Blob) => {
    setTranscribing(true);
    try {
      const form = new FormData();
      form.append("audio", audio);
      const { data } = await axios.post<{ text: string }>(
        `${endpoint}/orders/transcribe`,
        form,
        { headers: { Authorization: `Bearer ${user.accessToken}` } }
      );
      if (data.text) {
        setMessage((typed) =>
          [typed.trim(), data.text].filter(Boolean).join(", ").slice(0, MAX_LENGTH)
        );
        setNotes(["Check the words above, then press Preview order."]);
      } else {
        setNotes(["We didn't hear anything. Please try again."]);
      }
    } catch (error) {
      setNotes([errorMessage(error)]);
    } finally {
      setTranscribing(false);
    }
  };

  const { starting, recording, secondsLeft, start, stop } = useRecorder(transcribe, (problem) =>
    setNotes([problem])
  );

  const speakLabel = () => {
    if (recording) return `Stop (${secondsLeft}s)`;
    if (starting) return "Waiting for microphone...";
    return transcribing ? "Listening..." : "Talk to us";
  };

  const startRecording = () => {
    setNotes([]);
    setDraft(null);
    start();
  };

  const addToCart = () => {
    if (!draft) return;
    const cart = getCart();
    const items = draft.items.map(({ product_name, ...item }) => ({
      ...item,
      name: product_name,
      isCustom: false,
    }));
    setCart({
      items: mergeItems(cart.items, items),
      milling: cart.milling || draft.milling,
    });
    navigate("/account/cart");
  };

  const quantityInCart = (name: string) =>
    cart.items.find((item) => !item.isCustom && item.name.toLowerCase() === name.toLowerCase())
      ?.quantity;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setNotes([]);
    setDraft(null);
    try {
      const { data } = await axios.post<OrderDraft>(
        `${endpoint}/orders/draft`,
        { message: message.trim() },
        { headers: { Authorization: `Bearer ${user.accessToken}` } }
      );

      if (data.items.length > 0) setDraft(data);
      setNotes(
        data.items.length + data.unclear.length > 0
          ? data.unclear
          : ["We couldn't find any products in your message."]
      );
    } catch (error) {
      setNotes([errorMessage(error)]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border rounded shadow-sm p-4 md:p-6 space-y-4 text-sm"
    >
      <label htmlFor="quick-order" className="block font-medium text-base">
        Tell us what you need
      </label>
      <textarea
        id="quick-order"
        className="w-full border border-default-700 rounded p-3 outline-none focus:border-default-500"
        rows={2}
        maxLength={MAX_LENGTH}
        value={message}
        readOnly={loading}
        onChange={(e) => {
          setMessage(e.target.value);
          setDraft(null); // The preview no longer matches the words
        }}
        placeholder="e.g. 5 bags of maize, 20kg soya, and mill it"
      />

      <div role="status" className="space-y-1 empty:hidden">
        {notes.map((note, index) => (
          <p key={index} className="text-default-400">
            {note}
          </p>
        ))}
      </div>

      {draft && (
        <div className="bg-default-800 border rounded p-4 space-y-3">
          <h4 className="font-medium">Is this your order?</h4>
          <ul className="space-y-2">
            {draft.items.map(({ product_name, quantity, size, price }) => {
              const inCart = quantityInCart(product_name);
              return (
                <li key={product_name} className="flex justify-between gap-4">
                  <div>
                    <p>
                      {quantity} {size} <span className="capitalize">{product_name}</span>
                    </p>
                    <p className="text-xs">
                      {naira(price)}/{size}
                      {inCart !== undefined && `. Replaces the ${inCart} ${size} in your cart`}
                    </p>
                  </div>
                  <span className="whitespace-nowrap">{naira(price * quantity)}</span>
                </li>
              );
            })}
          </ul>
          <div className="flex justify-between border-t pt-3 font-medium">
            <span>Products total</span>
            <span>
              {naira(draft.items.reduce((sum, { price, quantity }) => sum + price * quantity, 0))}
            </span>
          </div>
          {draft.milling && <p>With milling. The cost is added in your cart.</p>}
          <p className="text-xs">Not right? Change your message above and preview it again.</p>
          <button
            type="button"
            onClick={addToCart}
            className="w-full bg-default-500 text-white py-3 px-6 rounded"
          >
            Add to cart
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/account/products/custom-order" className="underline underline-offset-4">
          Custom Order
        </Link>
        {canRecord && (
          <button
            type="button"
            onClick={recording ? stop : startRecording}
            disabled={!recording && (starting || loading || transcribing || !online)}
            className={`ml-auto flex items-center gap-2 py-3 px-4 rounded border disabled:opacity-60 disabled:cursor-not-allowed ${
              recording
                ? "bg-default-400 border-default-400 text-white"
                : "border-default-500 text-default-500"
            }`}
          >
            {recording ? <MdStop size="1.2rem" /> : <MdMic size="1.2rem" />}
            {speakLabel()}
          </button>
        )}
        {!draft && (
          <button
            type="submit"
            disabled={loading || recording || transcribing || !online || !message.trim()}
            className="bg-default-500 text-white py-3 px-6 rounded disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Reading your order..." : "Preview order"}
          </button>
        )}
      </div>
    </form>
  );
}

export default QuickOrderSection;
