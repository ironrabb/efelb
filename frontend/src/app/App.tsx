import React from "react";
import { Box, Button, Container, Typography } from "@mui/material";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "./screens/homePage";
import ProductsPage from "./screens/productsPage";
import SellerPage from "./screens/sellerPage";
import OrdersPage from "./screens/ordersPage";
import PaymentsPage from "./screens/paymentsPage";
import UserPage from "./screens/userPage";
import HelpPage from "./screens/helpPage";
import Navbar from "./components/headers/Navbar";
import Footer from "./components/footer";
import AuthenticationModal from "./components/auth";
import { useGlobals } from "./hooks/useGlobals";
import "../css/app.css";

function NotFoundPage() {
  const { t } = useGlobals();
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
      <Typography variant="overline" color="primary">404</Typography>
      <Typography variant="h1" sx={{ fontSize: 36, my: 2 }}>{t("notFound")}</Typography>
      <Button component={Link} to="/" variant="contained">{t("goHome")}</Button>
    </Container>
  );
}

function App() {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar />
      <Box component="main" sx={{ flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products/*" element={<ProductsPage />} />
          <Route path="/seller" element={<SellerPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/payments/*" element={<PaymentsPage />} />
          <Route path="/member-page" element={<UserPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Box>
      <Footer />
      <AuthenticationModal />
    </Box>
  );
}

export default App;
