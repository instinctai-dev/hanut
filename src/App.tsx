import React, { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from './components/Layout'
import { AdminShell, DashboardShell } from './components/Shell'
import Home from './pages/Home'
import Browse from './pages/Browse'
import Vendors from './pages/Vendors'
import Storefront from './pages/Storefront'
import ProductPage from './pages/ProductPage'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import OrderConfirmed from './pages/OrderConfirmed'
import Login from './pages/Login'
import Sell from './pages/Sell'
import About from './pages/About'
import Overview from './pages/dashboard/Overview'
import Products from './pages/dashboard/Products'
import Orders from './pages/dashboard/Orders'
import Payouts from './pages/dashboard/Payouts'
import Settings from './pages/dashboard/Settings'
import AdminOverview from './pages/admin/Overview'
import AdminMerchants from './pages/admin/Merchants'
import AdminOrders from './pages/admin/Orders'
import AdminPayouts from './pages/admin/Payouts'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Browse />} />
          <Route path="vendors" element={<Vendors />} />
          <Route path="vendor/:slug" element={<Storefront />} />
          <Route path="product/:slug" element={<ProductPage />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/:id" element={<OrderConfirmed />} />
          <Route path="login" element={<Login />} />
          <Route path="sell" element={<Sell />} />
          <Route path="about" element={<About />} />
          <Route path="dashboard" element={<DashboardShell />}>
            <Route index element={<Overview />} />
            <Route path="products" element={<Products />} />
            <Route path="orders" element={<Orders />} />
            <Route path="payouts" element={<Payouts />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="admin" element={<AdminShell />}>
            <Route index element={<AdminOverview />} />
            <Route path="merchants" element={<AdminMerchants />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="payouts" element={<AdminPayouts />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  )
}
