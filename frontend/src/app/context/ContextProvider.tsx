import React, { ReactNode, useCallback, useEffect, useState } from "react";
import { Member } from "../../lib/types/member";
import { GlobalContext } from "../hooks/useGlobals";
import { dictionary, Language, LANG_KEY, TextKey } from "../../lib/data/i18n";
import MemberService, { MEMBER_DATA_KEY } from "../services/MemberService";
import ProductService from "../services/ProductService";
import { CartItem } from "../../lib/types/search";

const CART_DATA_KEY = "cartData";

const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const ContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authMember, setAuthMember] = useState<Member | null>(() => {
    try {
      return JSON.parse(readStorage(MEMBER_DATA_KEY) ?? "null");
    } catch {
      return null;
    }
  });
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [cartItems, setCartState] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(readStorage(CART_DATA_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const [orderBuilder, setOrderBuilder] = useState<Date>(new Date());
  const [lang, setLangState] = useState<Language>(
    readStorage(LANG_KEY) === "ko" ? "ko" : "en",
  );
  const [authOpen, setAuthOpen] = useState<"login" | "signup" | null>(null);

  // httpOnly cookie is invisible to JS, so verify the stored member on load.
  useEffect(() => {
    if (!readStorage(MEMBER_DATA_KEY)) return;
    new MemberService()
      .getMemberDetail()
      .then(setAuthMember)
      .catch(() => {
        localStorage.removeItem(MEMBER_DATA_KEY);
        setAuthMember(null);
      });
  }, []);

  useEffect(() => {
    if (!authMember) return setFavoriteIds([]);
    new ProductService()
      .getFavoriteIds()
      .then(setFavoriteIds)
      .catch(() => setFavoriteIds([]));
  }, [authMember?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Language) => {
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
    setLangState(next);
  };
  const setCartItems = (items: CartItem[]) => {
    try {
      if (items.length) localStorage.setItem(CART_DATA_KEY, JSON.stringify(items));
      else localStorage.removeItem(CART_DATA_KEY);
    } catch {}
    setCartState(items);
  };
  const t = useCallback((key: TextKey) => dictionary[lang][key], [lang]);

  return (
    <GlobalContext.Provider
      value={{
        authMember,
        setAuthMember,
        favoriteIds,
        setFavoriteIds,
        cartItems,
        setCartItems,
        orderBuilder,
        setOrderBuilder,
        lang,
        setLang,
        t,
        authOpen,
        setAuthOpen,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default ContextProvider;
