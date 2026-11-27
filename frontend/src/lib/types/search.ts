export interface CartItem {
  _id: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
  sellerId: string; // basket splits into one order per florist
  stock: number;
}
