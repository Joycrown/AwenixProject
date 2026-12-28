import axios from "axios";
import { CartItem, productProps, ServiceOut } from "./interface";

const endpoint = import.meta.env.VITE_AWENIX_BACKEND_URL;
const CACHE_MS = 60_000;
const saved = new Map<string, { time: number; data: Promise<unknown> }>();

// Pages share one request, and moving between them within a minute needs no new one.
// The server always uses its own prices for the order itself.
const getSaved = <T>(path: string, accessToken: string): Promise<T> => {
  const key = `${accessToken} ${path}`;
  const found = saved.get(key);
  if (found && Date.now() - found.time < CACHE_MS) return found.data as Promise<T>;

  const data = axios
    .get<T>(`${endpoint}${path}`, { headers: { Authorization: `Bearer ${accessToken}` } })
    .then((res) => res.data);
  saved.set(key, { time: Date.now(), data });
  data.catch(() => saved.delete(key));
  return data;
};

export const fetchProducts = (accessToken: string) =>
  getSaved<productProps[]>("/products?search=", accessToken);

export const fetchServices = (accessToken: string) =>
  getSaved<ServiceOut[]>("/services/", accessToken);

/** Asks Cloudinary for a small copy of a product photo. Other addresses are left alone. */
export const smallPhoto = (url: string) =>
  url
    .replace(/^http:/, "https:")
    .replace(
      /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
      "$1f_auto,q_auto,c_limit,w_600/"
    );

export const isMilling = ({ name }: { name: string }) =>
  name.toLowerCase().includes("milling");

/** Weight used to charge for milling. A bag is 25 kg; the backend applies the same rule. */
export const weightInKg = (quantity: number, size?: string) =>
  size?.trim().toLowerCase() === "bag" ? quantity * 25 : quantity;

export const isSameItem = (a: CartItem, b: CartItem) =>
  a.isCustom === b.isCustom && a.name.toLowerCase() === b.name.toLowerCase();

/** Adds items to a cart. A product already in the cart takes the new quantity. */
export const mergeItems = (current: CartItem[], added: CartItem[]) => [
  ...current.filter((existing) => !added.some((item) => isSameItem(item, existing))),
  ...added,
];
