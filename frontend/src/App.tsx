
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PropertyListing from "./pages/PropertyListing";
import PropertyDetails from "./pages/PropertyDetails";
import ProtectedRoute from "./routes/ProtectedRoute";
import Navbar from "./component/Navbar";
import InquiryForm from "./pages/InquiryForm";
import MyInquiries from "./pages/MyInquiries";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import OwnerInquiries from "./pages/OwnerInquiries";
import OwnerDashboard from "./pages/OwnerDashboard";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";
// import Navbar from "./components/Navbar";



function App() {
  return (
 <BrowserRouter>
  <Navbar />

  <Routes>
    <Route path="/" element={<PropertyListing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />
    <Route path="/properties/:id" element={<PropertyDetails />} />

    <Route element={<ProtectedRoute allowedRoles={["TENANT"]} />}>
      <Route path="/properties/:id/inquiry" element={<InquiryForm />} />
      <Route path="/my-inquiries" element={<MyInquiries />} />
      <Route path="/properties/:id/booking" element={<Booking />} />
      <Route path="/properties/:id/payment" element={<Payment />} />
    </Route>

    <Route element={<ProtectedRoute allowedRoles={["PROPERTY_OWNER"]} />}>
      <Route path="/owner" element={<OwnerDashboard />} />
      <Route path="/owner/properties/new" element={<AddProperty />} />
      <Route path="/owner/properties/:id/edit" element={<EditProperty />} />
      <Route
        path="/owner/properties/:propertyId/inquiries"
        element={<OwnerInquiries />}
      />
    </Route>
  </Routes>
</BrowserRouter>
  );
}

export default App;
