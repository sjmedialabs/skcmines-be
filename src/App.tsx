import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import PrivateRoute from "./routes/PrivateRoute";
import PublicRoute from "./routes/PublicRoutes";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";

// Auth Pages
const SignIn = lazy(() => import("./pages/AuthPages/SignIn"));

// Other Pages
const NotFound = lazy(() => import("./pages/OtherPage/NotFound"));
const FormElements = lazy(() => import("./pages/Forms/FormElements"));

// Home Page Sections
const HomePageSectionOne = lazy(() => import("./SKCMINES/HomePage/SectionOne"));
const HomePageSectionTwo = lazy(() => import("./SKCMINES/HomePage/SectionTwo"));
const HomePageSectionThreeEl = lazy(() => import("./SKCMINES/HomePage/SectionThree"));
const HomePageSectionFour = lazy(() => import("./SKCMINES/HomePage/SectionFour"));
const HomePageSectionFive = lazy(() => import("./SKCMINES/HomePage/SectionFive"));
const HomePageSectionSix = lazy(() => import("./SKCMINES/HomePage/SectionSix"));
const HomePageSectionSeven = lazy(() => import("./SKCMINES/HomePage/SectionSeven"));

// About Page Sections
const AboutPageSectionOne = lazy(() => import("./SKCMINES/AboutPage/SectionOne"));
const AboutPageSectionTwo = lazy(() => import("./SKCMINES/AboutPage/SectionTwo"));
const AboutPageSectionThree = lazy(() => import("./SKCMINES/AboutPage/SectionThree"));
const AboutPageFourthSection = lazy(() => import("./SKCMINES/AboutPage/SectionFour"));
const AboutPageSectionFive = lazy(() => import("./SKCMINES/AboutPage/SectionFive"));
const ModernEraSectionComp = lazy(() => import("./SKCMINES/AboutPage/SectionSix"));
const AboutPageSectionSeven = lazy(() => import("./SKCMINES/AboutPage/SectionSeven"));

// Products Page Sections
const ProductPageSectionOne = lazy(() => import("./SKCMINES/ProductsPage/SectionOne"));
const ProductsPageSectionTwo = lazy(() => import("./SKCMINES/ProductsPage/SectionTwo"));
const ProductsPageSectionThree = lazy(() => import("./SKCMINES/ProductsPage/SectionThree"));

// Products Detail Pages
const SectionOne = lazy(() => import("./SKCMINES/ProductsDetailPage/MICAPage/SectionOne"));
const SectionTwo = lazy(() => import("./SKCMINES/ProductsDetailPage/MICAPage/SectionTwo"));
const SectionThree = lazy(() => import("./SKCMINES/ProductsDetailPage/MICAPage/SectionThree"));
const SectionFour = lazy(() => import("./SKCMINES/ProductsDetailPage/MICAPage/SectionFour"));
const SectionFive = lazy(() => import("./SKCMINES/ProductsDetailPage/MICAPage/SectionFive"));

const QuartzSectionOne = lazy(() => import("./SKCMINES/ProductsDetailPage/QuartzPage/SectionOne"));
const QuartzSectionTwo = lazy(() => import("./SKCMINES/ProductsDetailPage/QuartzPage/SectionTwo"));
const QuartzSectionThree = lazy(() => import("./SKCMINES/ProductsDetailPage/QuartzPage/SectionThree"));
const QuartzSectionFour = lazy(() => import("./SKCMINES/ProductsDetailPage/QuartzPage/SectionFour"));

const FeldsparSectionOne = lazy(() => import("./SKCMINES/ProductsDetailPage/FeldsparPage/SectionOne"));
const FeldsparSectionTwo = lazy(() => import("./SKCMINES/ProductsDetailPage/FeldsparPage/SectionTwo"));
const FeldsparSectionThree = lazy(() => import("./SKCMINES/ProductsDetailPage/FeldsparPage/SectionThree"));
const FeldsparSectionFour = lazy(() => import("./SKCMINES/ProductsDetailPage/FeldsparPage/SectionFour"));

const ClaySectionOne = lazy(() => import("./SKCMINES/ProductsDetailPage/ClayPage/SectionOne"));
const ClaySectionTwo = lazy(() => import("./SKCMINES/ProductsDetailPage/ClayPage/SectionTwo"));
const ClaySectionThree = lazy(() => import("./SKCMINES/ProductsDetailPage/ClayPage/SectionThree"));
const ClaySectionFour = lazy(() => import("./SKCMINES/ProductsDetailPage/ClayPage/SectionFour"));

// CSR Pages
const CSRPageSectionOne = lazy(() => import("./SKCMINES/CSRPage/SectionOne"));
const CSRPageSectionTwo = lazy(() => import("./SKCMINES/CSRPage/SectionTwo"));
const CSRPageSectionThree = lazy(() => import("./SKCMINES/CSRPage/SectionThree"));

// Contact Pages
const ContactPageSectionOne = lazy(() => import("./SKCMINES/ConactPage/SectionOne"));
const ContactPageSectionTwo = lazy(() => import("./SKCMINES/ConactPage/SectionTwo"));

// Location Page
const LocationPage = lazy(() => import("./SKCMINES/LocationPage"));
const SEOPage = lazy(() => import("./SKCMINES/SEOPage"));

const Forgotpassword = lazy(() => import("./components/forgotpassword"));
const ResetPassword = lazy(() => import("./components/resetPassword"));

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={<div>Loading...</div>}>
        <Routes>
          {/* Dashboard / Private Routes */}
          <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            {/* Home */}
            <Route index path="/" element={<HomePageSectionOne />} />
            <Route path="/home/section2" element={<HomePageSectionTwo />} />
            <Route path="/home/section3" element={<HomePageSectionThreeEl />} />
            <Route path="/home/section4" element={<HomePageSectionFour />} />
            <Route path="/home/section5" element={<HomePageSectionFive />} />
            <Route path="/home/section6" element={<HomePageSectionSix />} />
            <Route path="/home/section7" element={<HomePageSectionSeven />} />

            {/* About */}
            <Route path="/about/section1" element={<AboutPageSectionOne />} />
            <Route path="/about/section2" element={<AboutPageSectionTwo />} />
            <Route path="/about/section3" element={<AboutPageSectionThree />} />
            <Route path="/about/section4" element={<AboutPageFourthSection />} />
            <Route path="/about/section5" element={<AboutPageSectionFive />} />
            <Route path="/about/section6" element={<ModernEraSectionComp />} />
            <Route path="/about/section7" element={<AboutPageSectionSeven />} />

            {/* Products */}
            <Route path="/products/section1" element={<ProductPageSectionOne />} />
            <Route path="/products/section2" element={<ProductsPageSectionTwo />} />
            <Route path="/products/section3" element={<ProductsPageSectionThree />} />

            {/* Products Detail Mica */}
            <Route path="/mica/section1" element={<SectionOne />} />
            <Route path="/mica/section2" element={<SectionTwo />} />
            <Route path="/mica/section3" element={<SectionThree />} />
            <Route path="/mica/section4" element={<SectionFour />} />
            <Route path="/mica/section5" element={<SectionFive />} />

            {/* Quartz */}
            <Route path="/quartz/section1" element={<QuartzSectionOne />} />
            <Route path="/quartz/section2" element={<QuartzSectionTwo />} />
            <Route path="/quartz/section3" element={<QuartzSectionThree />} />
            <Route path="/quartz/section4" element={<QuartzSectionFour />} />

            {/* Feldspar */}
            <Route path="/feldspar/section1" element={<FeldsparSectionOne />} />
            <Route path="/feldspar/section2" element={<FeldsparSectionTwo />} />
            <Route path="/feldspar/section3" element={<FeldsparSectionThree />} />
            <Route path="/feldspar/section4" element={<FeldsparSectionFour />} />

            {/* Clay */}
            <Route path="/clay/section1" element={<ClaySectionOne />} />
            <Route path="/clay/section2" element={<ClaySectionTwo />} />
            <Route path="/clay/section3" element={<ClaySectionThree />} />
            <Route path="/clay/section4" element={<ClaySectionFour />} />

            {/* CSR */}
            <Route path="/csr/section1" element={<CSRPageSectionOne />} />
            <Route path="/csr/section2" element={<CSRPageSectionTwo />} />
            <Route path="/csr/section3" element={<CSRPageSectionThree />} />

            {/* Contact */}
            <Route path="/contact/section1" element={<ContactPageSectionOne />} />
            <Route path="/contact/section2" element={<ContactPageSectionTwo />} />

            {/* Location */}
            <Route path="/location" element={<LocationPage />} />
            {/* SEO */}
            <Route path="/seo" element={<SEOPage />} />

            {/* Forms */}
            <Route path="/form-elements" element={<FormElements />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/signin" element={
            <PublicRoute>
              <SignIn />
            </PublicRoute>
          } />
          {/* Forgot Password */}
            <Route path="/forgotpassword" element={<Forgotpassword />} />
            {/* Reset Password */}
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
