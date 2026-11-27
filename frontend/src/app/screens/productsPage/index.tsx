import React from "react";
import { Route, Routes } from "react-router-dom";
import ChosenProduct from "./ChosenProduct";
import Products from "./Products";

export default function ProductsPage() {
  return (
    <Routes>
      <Route path=":productId" element={<ChosenProduct />} />
      <Route index element={<Products />} />
    </Routes>
  );
}
