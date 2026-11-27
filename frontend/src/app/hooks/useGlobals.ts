import { createContext, useContext } from "react";
import { Member } from "../../lib/types/member";
import { CartItem } from "../../lib/types/search";
import { Language, TextKey } from "../../lib/data/i18n";

interface GlobalInterface {
  authMember: Member | null;
  setAuthMember: (member: Member | null) => void;
  favoriteIds: string[];
  setFavoriteIds: (ids: string[]) => void;
  cartItems: CartItem[];
  setCartItems: (items: CartItem[]) => void;
  orderBuilder: Date;
  setOrderBuilder: (input: Date) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TextKey) => string;
  authOpen: "login" | "signup" | null;
  setAuthOpen: (mode: "login" | "signup" | null) => void;
}

export const GlobalContext = createContext<GlobalInterface | undefined>(
  undefined,
);

export const useGlobals = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) throw new Error("useGlobals without Provider");
  return context;
};
