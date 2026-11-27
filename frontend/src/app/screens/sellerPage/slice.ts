import { createSlice } from "@reduxjs/toolkit";
import { SellerPageState } from "../../../lib/types/screen";

const initialState: SellerPageState = {
  myProducts: [],
  sellerOrders: [],
};

const sellerPageSlice = createSlice({
  name: "sellerPage",
  initialState,
  reducers: {
    setMyProducts: (state, action) => {
      state.myProducts = action.payload;
    },
    setSellerOrders: (state, action) => {
      state.sellerOrders = action.payload;
    },
  },
});

export const { setMyProducts, setSellerOrders } = sellerPageSlice.actions;

const SellerPageReducer = sellerPageSlice.reducer;
export default SellerPageReducer;
