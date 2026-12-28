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

/** Turns a typed or spoken message into a cart. The customer still reviews it and checks out. */
function QuickOrderSection() {
  const { user } = useAuthContext();
  const { getCart, setCart } = useCart();
  const online = useOnline();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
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
        setNotes(["Check the words above, then press Fill my cart."]);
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
    return transcribing ? "Listening..." : "Speak";
  };

  const startRecording = () => {
    setNotes([]);
    setAdded([]);
    start();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setNotes([]);
    setAdded([]);
    try {
      const { data } = await axios.post<OrderDraft>(
        `${endpoint}/orders/draft`,
        { message: message.trim() },
        { headers: { Authorization: `Bearer ${user.accessToken}` } }
      );

      if (data.items.length > 0) {
        const cart = getCart();
        const items = data.items.map(({ product_name, ...item }) => ({
          ...item,
          name: product_name,
          isCustom: false,
        }));
        setCart({
          items: mergeItems(cart.items, items),
          milling: cart.milling || data.milling,
        });
        if (data.unclear.length === 0) {
          navigate("/account/cart");
          return;
        }
        // Clear the box, so sending the missing part doesn't repeat the rest
        setMessage("");
        setAdded(items.map(({ name, quantity, size }) => `${quantity} ${size} ${name}`));
      }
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
        onChange={(e) => setMessage(e.target.value)}
        placeholder="e.g. 5 bags of maize, 20kg soya, and mill it"
      />

      <div role="status" className="space-y-1 empty:hidden">
        {added.length > 0 && (
          <p>
            Added to your cart: <span className="capitalize">{added.join(", ")}</span>.{" "}
            <Link to="/account/cart" className="text-default-500 underline">
              View cart
            </Link>
          </p>
        )}
        {notes.map((note, index) => (
          <p key={index} className="text-default-400">
            {note}
          </p>
        ))}
      </div>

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
        <button
          type="submit"
          disabled={loading || recording || transcribing || !online || !message.trim()}
          className="bg-default-500 text-white py-3 px-6 rounded disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Reading your order..." : "Fill my cart"}
        </button>
      </div>
    </form>
  );
}

export default QuickOrderSection;
