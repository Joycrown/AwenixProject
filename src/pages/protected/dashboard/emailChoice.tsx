import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuthContext } from "../../../utils/authContext";
import { fetchEmailChoice, saveEmailChoice } from "../../../utils/marketing";

/** Saves as soon as it is ticked, separately from the rest of the profile. */
function EmailChoice() {
  const { user } = useAuthContext();
  const [emails, setEmails] = useState<boolean | null>(null);

  useEffect(() => {
    fetchEmailChoice(user.accessToken)
      .then((choice) => setEmails(Boolean(choice)))
      .catch(console.error);
  }, [user]);

  if (emails === null) return null;

  const change = async (next: boolean) => {
    setEmails(next);
    try {
      await saveEmailChoice(user.accessToken, next);
      toast.success(next ? "You'll get our offers and news" : "You won't get offers and news");
    } catch (error) {
      console.error(error);
      setEmails(!next);
      toast.error("Could not save your choice. Please try again.");
    }
  };

  return (
    <label className="flex items-center gap-3 py-4 text-sm cursor-pointer w-fit">
      <input
        type="checkbox"
        className="h-4 w-4"
        checked={emails}
        onChange={(e) => change(e.target.checked)}
      />
      Email me price changes, offers and reorder reminders
    </label>
  );
}

export default EmailChoice;
