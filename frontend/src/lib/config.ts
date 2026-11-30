export const serverApi: string = `${process.env.REACT_APP_API_URL ?? ""}`;

export const Messages = {
  error1: "Something went wrong!",
  error2: "Please login first!",
  error3: "Please fulfill all inputs!",
  error5: "Only images with jpeg, jpg, png, webp format allowed!",
};

export const PRODUCTS_LIMIT = 9;
// Mirrors backend libs/config.ts; backend is the source of truth for totals.
export const DELIVERY_FEE = 3000;
export const FREE_DELIVERY_FROM = 50000;

/** Backend saves uploads as "uploads/products/x.jpg". */
export const imageUrl = (path?: string) =>
  path ? `${serverApi}/${path}` : "/favicon.svg";

/** Loads a third-party script once (Toss / PayPal SDK). */
export const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing?.dataset.loaded) return resolve();
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => { script.dataset.loaded = "1"; resolve(); });
    script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)));
    if (!existing) { script.src = src; document.head.appendChild(script); }
  });

export const formatPrice = (value: number, lang: string) =>
  new Intl.NumberFormat(lang === "ko" ? "ko-KR" : "en-US", {
    style: "currency",
    currency: "KRW",
  }).format(value);
