import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuthContext } from "../../../utils/authContext";
import { fetchEmailChoice, saveEmailChoice } from "../../../utils/marketing";

/** Asks customers who joined before sign-up had this question. Shown until they answer. */
function EmailConsentSection() {
  const { user } = useAuthContext();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!user.accessToken) return;
    fetchEmailChoice(user.accessToken)
      .then((choice) => setAsking(choice === null))
      .catch(console.error);
  }, [user]);

  if (!asking) return null;

  const answer = async (emails: boolean) => {
    setAsking(false);
    try {
      await saveEmailChoice(user.accessToken, emails);
    } catch (error) {
      console.error(error);
      setAsking(true);
      toast.error("Could not save your choice. Please try again.");
    }
  };

  return (
    <div className="border rounded shadow-sm p-4 md:p-6 flex max-sm:flex-col sm:items-center justify-between gap-4 text-sm">
      <p>Would you like price changes, offers and reorder reminders by email?</p>
      <div className="flex gap-3 whitespace-nowrap">
        <button onClick={() => answer(false)} className="border border-default-700 py-3 px-4 rounded">
          No, thanks
        </button>
        <button onClick={() => answer(true)} className="bg-default-500 text-white py-3 px-4 rounded">
          Yes, email me
        </button>
      </div>
    </div>
  );
}

export default EmailConsentSection;
