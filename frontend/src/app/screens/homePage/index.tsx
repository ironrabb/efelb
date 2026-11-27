import React, { useEffect, useState } from "react";
import { Container, Stack } from "@mui/material";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setNewProducts, setPopularProducts, setTopUsers } from "./slice";
import { Product } from "../../../lib/types/product";
import { TopUser } from "../../../lib/types/member";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import Hero from "./Hero";
import Collections from "./Collections";
import PopularFlowers from "./PopularFlowers";
import NewFlowers from "./NewFlowers";
import SellBanner from "./SellBanner";
import ActiveUsers from "./ActiveUsers";

/** REDUX SLICE **/
const actionDispatch = (dispatch: Dispatch) => ({
  setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
  setTopUsers: (data: TopUser[]) => dispatch(setTopUsers(data)),
});

export default function HomePage() {
  const { setPopularProducts, setNewProducts, setTopUsers } = actionDispatch(useDispatch());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const product = new ProductService();
    Promise.all([
      product
        .getProducts({ page: 1, limit: 4, order: "productViews" })
        .then((data) => setPopularProducts(data)),
      product
        .getProducts({ page: 1, limit: 4, order: "createdAt" })
        .then((data) => setNewProducts(data)),
    ])
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));

    new MemberService()
      .getTopUsers()
      .then((data) => setTopUsers(data))
      .catch((err) => console.log(err));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Hero />
      <Container>
        <Stack spacing={{ xs: 8, md: 10 }} sx={{ mt: { xs: 6, md: 8 } }}>
          <Collections />
          <PopularFlowers loading={loading} />
          <NewFlowers loading={loading} />
          <SellBanner />
          <ActiveUsers />
        </Stack>
      </Container>
    </>
  );
}
