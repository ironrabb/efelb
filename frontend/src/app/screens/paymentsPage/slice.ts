import { createSlice } from "@reduxjs/toolkit";
import { PaymentsPageState } from "../../../lib/types/screen";

const initialState: PaymentsPageState = {
  unpaidOrders: [],
  paidOrders: [],
};

const paymentsPageSlice = createSlice({
  name: "paymentsPage",
  initialState,
  reducers: {
    setUnpaidOrders: (state, action) => {
      state.unpaidOrders = action.payload;
    },
    setPaidOrders: (state, action) => {
      state.paidOrders = action.payload;
    },
  },
});

export const { setUnpaidOrders, setPaidOrders } = paymentsPageSlice.actions;

const PaymentsPageReducer = paymentsPageSlice.reducer;
export default PaymentsPageReducer;
