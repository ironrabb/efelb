import { CartItem } from "../../lib/types/search";
import { Product } from "../../lib/types/product";
import { useGlobals } from "./useGlobals";

export const toCartItem = (product: Product): CartItem => ({
  _id: product._id,
  quantity: 1,
  name: product.productName,
  price: product.productPrice,
  image: product.productImages[0],
  sellerId: product.memberId,
  stock: product.productLeftCount,
});

/** Burak basket: add / remove / delete / clear, persisted in localStorage ("cartData"). */
const useBasket = () => {
  const { cartItems, setCartItems } = useGlobals();

  const onAdd = (input: CartItem) => {
    const exist = cartItems.find((item) => item._id === input._id);

    if (exist) {
      if (exist.quantity >= exist.stock) return; // can't order more than the florist has
      setCartItems(
        cartItems.map((item) =>
          item._id === input._id ? { ...exist, quantity: exist.quantity + 1 } : item,
        ),
      );
    } else {
      setCartItems([...cartItems, { ...input }]);
    }
  };

  const onRemove = (input: CartItem) => {
    const exist = cartItems.find((item) => item._id === input._id);
    if (!exist) return;

    if (exist.quantity === 1) {
      setCartItems(cartItems.filter((item) => item._id !== input._id));
    } else {
      setCartItems(
        cartItems.map((item) =>
          item._id === input._id ? { ...exist, quantity: exist.quantity - 1 } : item,
        ),
      );
    }
  };

  const onDelete = (input: CartItem) => {
    setCartItems(cartItems.filter((item) => item._id !== input._id));
  };

  const onDeleteAll = () => {
    setCartItems([]);
  };

  return {
    cartItems,
    onAdd,
    onRemove,
    onDelete,
    onDeleteAll,
  };
};

export default useBasket;
