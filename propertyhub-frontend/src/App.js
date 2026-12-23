import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PrivateRoute from "./components/PrivateRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PropertyListing from "./pages/PropertyListing";
import PropertyDetails from "./pages/PropertyDetails";
import AddProperty from "./pages/AddProperty";
import AddLand from "./pages/AddLand";
import BuyerDashboard from "./pages/BuyerDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import MyProperties from "./pages/MyProperties";
import FavoriteProperties from "./pages/FavoriteProperties";
import Enquiries from "./pages/Enquiries";
import Profile from "./pages/Profile";

import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/properties" element={<PropertyListing isLand={false} />} />
            <Route path="/land" element={<PropertyListing isLand={true} />} />
            <Route path="/properties/:id" element={<PropertyDetails />} />

            {/* Authenticated - any role */}
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

            {/* Buyer */}
            <Route path="/buyer" element={<PrivateRoute roles={["BUYER"]}><BuyerDashboard /></PrivateRoute>} />
            <Route path="/buyer/favorites" element={<PrivateRoute roles={["BUYER"]}><FavoriteProperties /></PrivateRoute>} />
            <Route path="/buyer/enquiries" element={<PrivateRoute roles={["BUYER"]}><Enquiries /></PrivateRoute>} />

            {/* Seller */}
            <Route path="/seller" element={<PrivateRoute roles={["SELLER"]}><SellerDashboard /></PrivateRoute>} />
            <Route path="/seller/add-property" element={<PrivateRoute roles={["SELLER"]}><AddProperty /></PrivateRoute>} />
            <Route path="/seller/add-land" element={<PrivateRoute roles={["SELLER"]}><AddLand /></PrivateRoute>} />
            <Route path="/seller/my-properties" element={<PrivateRoute roles={["SELLER"]}><MyProperties /></PrivateRoute>} />
            <Route path="/seller/enquiries" element={<PrivateRoute roles={["SELLER"]}><Enquiries /></PrivateRoute>} />

            {/* Admin */}
            <Route path="/admin" element={<PrivateRoute roles={["ADMIN"]}><AdminDashboard /></PrivateRoute>} />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
