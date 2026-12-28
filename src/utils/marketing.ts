import axios from "axios";

const endpoint = `${import.meta.env.VITE_AWENIX_BACKEND_URL}/marketing`;
const signed = (accessToken: string) => ({
  headers: { Authorization: `Bearer ${accessToken}` },
});

export interface Banner {
  token: string;
  text: string;
  button: string;
}

export interface Destination {
  link: "shop" | "product" | "reorder" | "payment";
  product_id: number | null;
  order_id: string | null;
}

/** Whether the customer agreed to marketing emails. null means they haven't been asked. */
export const fetchEmailChoice = async (accessToken: string) =>
  (await axios.get<{ emails: boolean | null }>(`${endpoint}/preferences`, signed(accessToken)))
    .data.emails;

export const saveEmailChoice = (accessToken: string, emails: boolean) =>
  axios.put(`${endpoint}/preferences`, { emails }, signed(accessToken));

export const fetchBanner = async (accessToken: string) =>
  (await axios.get<Banner | null>(`${endpoint}/banner`, signed(accessToken))).data;

export const dismissBanner = (accessToken: string, token: string) =>
  axios.post(`${endpoint}/banner/dismiss`, null, { ...signed(accessToken), params: { m: token } });

/** Records that a message was opened, and returns where its button leads. */
export const openMessage = async (token: string) =>
  (await axios.post<Destination>(`${endpoint}/click`, null, { params: { m: token } })).data;

export const unsubscribe = (token: string) =>
  axios.post(`${endpoint}/unsubscribe`, null, { params: { m: token } });

// Remembers a message's link while the customer logs in
const AFTER_LOGIN = "awenix_after_login";
export const rememberMessage = (token: string) =>
  sessionStorage.setItem(AFTER_LOGIN, `/go?m=${encodeURIComponent(token)}`);
export const pageAfterLogin = () => {
  const page = sessionStorage.getItem(AFTER_LOGIN);
  sessionStorage.removeItem(AFTER_LOGIN);
  return page ?? "/account/home";
};
