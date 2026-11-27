import { useGlobals } from "./useGlobals";
import ProductService from "../services/ProductService";
import { sweetErrorHandling } from "../../lib/sweetAlert";

/** Toggle a flower in favorites; opens login when signed out. */
export const useFavorite = () => {
  const { authMember, favoriteIds, setFavoriteIds, setAuthOpen } = useGlobals();

  const toggleFavorite = async (productId: string) => {
    if (!authMember) return setAuthOpen("login");
    try {
      const isFavorite = await new ProductService().toggleFavorite(productId);
      setFavoriteIds(
        isFavorite
          ? [...favoriteIds, productId]
          : favoriteIds.filter((id) => id !== productId),
      );
    } catch (err) {
      sweetErrorHandling(err);
    }
  };

  return { favoriteIds, toggleFavorite };
};
