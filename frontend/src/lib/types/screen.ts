import { Product } from "./product";
import { Order } from "./order";
import { TopUser } from "./member";

/** REACT APP STATE **/
export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  sellerPage: SellerPageState;
  ordersPage: OrdersPageState;
  paymentsPage: PaymentsPageState;
}

/** PAYMENTS PAGE **/
export interface PaymentsPageState {
  unpaidOrders: Order[];
  paidOrders: Order[];
}

/** HOMEPAGE **/
export interface HomePageState {
  popularProducts: Product[];
  newProducts: Product[];
  topUsers: TopUser[];
}

/** PRODUCTS PAGE **/
export interface ProductsPageState {
  chosenProduct: Product | null;
  products: Product[];
}

/** SELLER PAGE **/
export interface SellerPageState {
  myProducts: Product[];
  sellerOrders: Order[];
}

/** ORDERS PAGE **/
export interface OrdersPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
