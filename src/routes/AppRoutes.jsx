import { lazy, Suspense } from 'react'
import { PageLoader } from '../components/ui/Feedback'
import { Routes, Route } from 'react-router-dom'
import PublicLayout from '../components/layout/PublicLayout'
import { ProtectedRoute, AdminRoute, GuestOnlyRoute, SellerRoute } from './guards'
import Home from '../pages/Home/Home'

const Shop = lazy(() => import('../features/marketplace/MarketplacePage'))
const ProductDetails = lazy(() => import('../features/marketplace/ProductDetailsPage'))
const Artists = lazy(() => import('../features/artists/ArtistsPage'))
const Artist = lazy(() => import('../features/artists/ArtistPage'))
const Customize = lazy(() => import('../pages/Customize/Customize'))
const GiftFinder = lazy(() => import('../pages/GiftFinder/GiftFinder'))
const About = lazy(() => import('../pages/About/About'))
const Contact = lazy(() => import('../pages/Contact/Contact'))
const Bag = lazy(() => import('../pages/Bag/Bag'))
const Checkout = lazy(() => import('../pages/Checkout/Checkout'))
const OrderSuccess = lazy(() => import('../pages/OrderSuccess/OrderSuccess'))
const Login = lazy(() => import('../pages/Auth/Login'))
const AdminLogin = lazy(() => import('../pages/Auth/AdminLogin'))
const Register = lazy(() => import('../pages/Auth/Register'))
const ForgotPassword = lazy(() => import('../pages/Auth/ForgotPassword'))
const NotFound = lazy(() => import('../pages/NotFound/NotFound'))

const AccountLayout = lazy(() => import('../components/layout/AccountLayout'))
const AccountOverview = lazy(() => import('../pages/CustomerDashboard/Overview'))
const MyOrders = lazy(() => import('../pages/CustomerDashboard/Orders'))
const MyOrderDetail = lazy(() => import('../pages/CustomerDashboard/OrderDetail'))
const Wishlist = lazy(() => import('../pages/CustomerDashboard/Wishlist'))
const Profile = lazy(() => import('../pages/CustomerDashboard/Profile'))

const SellerLayout = lazy(() => import('../features/dashboards/seller/SellerLayout'))
const SellerOverview = lazy(() => import('../features/dashboards/seller/SellerOverview'))
const ShopProfile = lazy(() => import('../features/dashboards/seller/ShopProfile'))
const SellerProducts = lazy(() => import('../features/dashboards/seller/SellerProducts'))
const SellerProductEdit = lazy(() => import('../features/dashboards/seller/SellerProductEdit'))

const AdminSellers = lazy(() => import('../features/dashboards/admin/Sellers'))
const AdminLayout = lazy(() => import('../components/layout/AdminLayout'))
const AdminOverview = lazy(() => import('../pages/AdminDashboard/Overview'))
const AdminOrders = lazy(() => import('../pages/AdminDashboard/Orders'))
const AdminOrderDetail = lazy(() => import('../pages/AdminDashboard/OrderDetail'))
const AdminProducts = lazy(() => import('../pages/AdminDashboard/Products'))
const AdminProductForm = lazy(() => import('../pages/AdminDashboard/ProductForm'))
const AdminCategories = lazy(() => import('../pages/AdminDashboard/Categories'))
const AdminCustomers = lazy(() => import('../pages/AdminDashboard/Customers'))
const AdminCustomerDetail = lazy(() => import('../pages/AdminDashboard/CustomerDetail'))
const AdminReviews = lazy(() => import('../pages/AdminDashboard/Reviews'))
const AdminCoupons = lazy(() => import('../pages/AdminDashboard/Coupons'))
const AdminInbox = lazy(() => import('../pages/AdminDashboard/Inbox'))
const AdminAnalytics = lazy(() => import('../pages/AdminDashboard/Analytics'))
const AdminSettings = lazy(() => import('../pages/AdminDashboard/Settings'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="product/:slug" element={<ProductDetails />} />
        <Route path="artists" element={<Artists />} />
        <Route path="artists/:uid" element={<Artist />} />
        <Route path="customize" element={<Customize />} />
        <Route path="customize/:slug" element={<Customize />} />
        <Route path="gifts" element={<GiftFinder />} />
        <Route path="gifts/:occasion" element={<GiftFinder />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="bag" element={<Bag />} />

        <Route element={<GuestOnlyRoute />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/success/:orderId" element={<OrderSuccess />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Dashboards: each uses the shared DashboardLayout (sidebar, top bar, phone tab bar). */}
      <Route element={<ProtectedRoute />}>
        <Route path="account" element={<Suspense fallback={<PageLoader />}><AccountLayout /></Suspense>}>
          <Route index element={<AccountOverview />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="orders/:orderId" element={<MyOrderDetail />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="seller" element={<SellerRoute />}>
        <Route element={<Suspense fallback={<PageLoader />}><SellerLayout /></Suspense>}>
          <Route index element={<SellerOverview />} />
          <Route path="products" element={<SellerProducts />} />
          <Route path="products/new" element={<SellerProductEdit />} />
          <Route path="products/:productId" element={<SellerProductEdit />} />
          <Route path="profile" element={<ShopProfile />} />
        </Route>
      </Route>

      <Route path="admin/login" element={<Suspense fallback={<PageLoader />}><AdminLogin /></Suspense>} />
      <Route path="admin" element={<AdminRoute />}>
        <Route element={<Suspense fallback={<PageLoader />}><AdminLayout /></Suspense>}>
          <Route index element={<AdminOverview />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="sellers" element={<AdminSellers />} />
          <Route path="orders/:orderId" element={<AdminOrderDetail />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:productId" element={<AdminProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:uid" element={<AdminCustomerDetail />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="inbox" element={<AdminInbox />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Route>
    </Routes>
  )
}
