import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "../style/booking.css";

function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError("");

      await api.post("/bookings", {
        propertyId: id,
      });

      setSuccess(true);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Payment failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="booking-container">
        <div className="booking-card payment-success">
          <div className="success-icon">✓</div>
          <h1>Booking Successful!</h1>
          <p>Your demo payment was successful.</p>
          <p>Your property has been booked successfully.</p>

          <button onClick={() => navigate("/")}>
            Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      <div className="booking-card">
        <h1>Demo Payment</h1>

        <p className="demo-notice">
          This is a demo payment. No real money will be charged.
        </p>

        <h3>Payment Method</h3>
        <div className="demo-payment-option">
          <span>Demo Payment</span>
          <span>₹0 charged</span>
        </div>

        {error && <p className="booking-error">{error}</p>}

        <button onClick={handlePayment} disabled={loading}>
          {loading ? "Processing..." : "Send Payment"}
        </button>
      </div>
    </div>
  );
}

export default Payment;