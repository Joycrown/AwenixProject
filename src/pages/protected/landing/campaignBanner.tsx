import { useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import { Link } from "react-router-dom";
import { useAuthContext } from "../../../utils/authContext";
import { Banner, dismissBanner, fetchBanner } from "../../../utils/marketing";

/** A message Awenix is showing this customer, if there is one. */
function CampaignBanner() {
  const { user } = useAuthContext();
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    if (!user.accessToken) return;
    fetchBanner(user.accessToken).then(setBanner).catch(console.error);
  }, [user]);

  if (!banner) return null;

  const dismiss = () => {
    setBanner(null);
    dismissBanner(user.accessToken, banner.token).catch(console.error);
  };

  return (
    <div className="bg-default-600 text-white rounded p-4 md:px-6 flex items-center gap-4 text-sm">
      <div className="flex-1 flex max-sm:flex-col sm:items-center justify-between gap-3 min-w-0">
        <p className="break-words min-w-0">{banner.text}</p>
        <Link
          to={`/go?m=${encodeURIComponent(banner.token)}`}
          className="bg-white text-default-600 py-2 px-4 rounded whitespace-nowrap w-fit"
        >
          {banner.button}
        </Link>
      </div>
      <button onClick={dismiss} aria-label="Dismiss message">
        <MdClose size="1.4rem" />
      </button>
    </div>
  );
}

export default CampaignBanner;
