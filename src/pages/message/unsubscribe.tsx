import axios from "axios";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { unsubscribe } from "../../utils/marketing";

function Unsubscribe() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"ask" | "saving" | "done" | "invalid" | "failed">("ask");

  const handleClick = async () => {
    setStatus("saving");
    try {
      await unsubscribe(params.get("m") ?? "");
      setStatus("done");
    } catch (error) {
      const invalid = axios.isAxiosError(error) && error.response?.status === 404;
      setStatus(invalid ? "invalid" : "failed");
    }
  };

  return (
    <section className="max-w-md w-[90%] mx-auto py-24 text-center space-y-6">
      <h1 className="text-2xl font-medium">
        {status === "done" ? "You're unsubscribed" : "Stop offers and news by email?"}
      </h1>
      <div role="status" className="text-sm">
        {status === "done" && (
          <p>We'll still email you about your orders. You can change this in your profile.</p>
        )}
        {status === "invalid" && (
          <p>
            This link no longer works.{" "}
            <Link to="/account/dashboard/profile" className="text-default-500 underline">
              Change this in your profile
            </Link>{" "}
            instead.
          </p>
        )}
        {status === "failed" && <p>Something went wrong. Please try again.</p>}
      </div>
      {status !== "done" && status !== "invalid" && (
        <button
          onClick={handleClick}
          disabled={status === "saving"}
          className="bg-default-500 text-white py-3 px-6 rounded text-sm disabled:opacity-60"
        >
          {status === "saving" ? "Saving..." : "Unsubscribe"}
        </button>
      )}
    </section>
  );
}

export default Unsubscribe;
