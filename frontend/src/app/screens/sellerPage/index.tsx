import React, { useEffect, useState } from "react";
import { Alert, Box, Container, Dialog, DialogContent, Tab, Tabs, Typography } from "@mui/material";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setMyProducts, setSellerOrders } from "./slice";
import { Order } from "../../../lib/types/order";
import OrderService from "../../services/OrderService";
import SellerOrders from "./SellerOrders";
import { Product, ProductInput } from "../../../lib/types/product";
import { ProductStatus } from "../../../lib/enums/product.enum";
import { MemberType } from "../../../lib/enums/member.enum";
import ProductService from "../../services/ProductService";
import { useGlobals } from "../../hooks/useGlobals";
import { sweetConfirm, sweetErrorHandling, sweetTopSuccessAlert } from "../../../lib/sweetAlert";
import MyProducts from "./MyProducts";
import ProductForm from "./ProductForm";

/** REDUX SLICE **/
const actionDispatch = (dispatch: Dispatch) => ({
  setMyProducts: (data: Product[]) => dispatch(setMyProducts(data)),
  setSellerOrders: (data: Order[]) => dispatch(setSellerOrders(data)),
});

export default function SellerPage() {
  const { t, authMember } = useGlobals();
  const { setMyProducts, setSellerOrders } = actionDispatch(useDispatch());
  const [tab, setTab] = useState<"list" | "add" | "orders">("list");
  const [editing, setEditing] = useState<Product | null>(null);
  const [rebuild, setRebuild] = useState(new Date());
  const isSeller = authMember?.memberType === MemberType.SELLER || authMember?.memberType === MemberType.ADMIN;

  useEffect(() => {
    if (!isSeller) return;
    new ProductService()
      .getMyProducts()
      .then((data) => setMyProducts(data))
      .catch((err) => sweetErrorHandling(err));
    new OrderService()
      .getSellerOrders({ page: 1, limit: 50 })
      .then((data) => setSellerOrders(data))
      .catch((err) => console.log(err));
  }, [isSeller, rebuild]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isSeller)
    return (
      <Container sx={{ py: 8 }}>
        <Alert severity="info">{t("sellersOnly")}</Alert>
      </Container>
    );

  /** HANDLERS **/
  // Errors propagate to ProductForm, which keeps the inputs and shows the alert.
  const createHandler = async (input: ProductInput) => {
    await new ProductService().createProduct(input);
    setRebuild(new Date());
    setTab("list");
    sweetTopSuccessAlert(t("createdPending"), 1800);
  };

  const updateHandler = async (input: ProductInput) => {
    if (!editing) return;
    await new ProductService().updateProduct(editing._id, input);
    setEditing(null);
    setRebuild(new Date());
    sweetTopSuccessAlert(t("updatedPending"), 1800);
  };

  const statusHandler = async (product: Product, productStatus: ProductStatus) => {
    try {
      if (productStatus === ProductStatus.DELETE && !(await sweetConfirm(t("confirmDelete"), t("delete"), t("cancel"))))
        return;
      await new ProductService().updateProduct(product._id, { productStatus });
      setRebuild(new Date());
    } catch (err) {
      sweetErrorHandling(err);
    }
  };

  return (
    <Container sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}>{t("sellerShop")}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>{t("reviewNote")}</Typography>

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mt: 3, mb: 3, borderBottom: 1, borderColor: "divider" }}>
        <Tab value="list" label={t("myFlowers")} />
        <Tab value="add" label={t("addFlower")} />
        <Tab value="orders" label={t("incomingOrders")} />
      </Tabs>

      {tab === "list" && <MyProducts onEdit={setEditing} onStatus={statusHandler} />}
      {tab === "add" && (
        <Box sx={{ maxWidth: 720, p: { xs: 2.5, md: 4 }, border: 1, borderColor: "divider", borderRadius: 4, bgcolor: "background.paper" }}>
          <ProductForm onSubmit={createHandler} />
        </Box>
      )}
      {tab === "orders" && <SellerOrders />}

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} fullWidth maxWidth="sm" aria-labelledby="edit-title">
        <DialogContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Typography id="edit-title" variant="h3" component="h2" sx={{ mb: 3 }}>{t("editFlower")}</Typography>
          {editing && <ProductForm key={editing._id} product={editing} onSubmit={updateHandler} onCancel={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </Container>
  );
}
