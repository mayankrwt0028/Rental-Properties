import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/booking.css";

interface Property {
  id: string;
  name: string;
  address: string;
  monthlyRent: number;
  imageUrl?: string;
}

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);
        setProperty(response.data.property);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load property");
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return <div className="property-message">Loading booking...</div>;
  }

  if (error || !property) {
    return (
      <div className="property-message">
        {error || "Property not found"}
      </div>
    );
  }

  return (
    <div className="booking-container">
      <div className="booking-card">
        <h1>Confirm Your Booking</h1>

        <div className="booking-property">
          {property.imageUrl && (
            <img src={property.imageUrl} alt={property.name} />
          )}

          <h2>{property.name}</h2>
          <p>{property.address}</p>
          <h3>₹{property.monthlyRent}/month</h3>
        </div>

        <div className="booking-form">
          <label>Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />

          <button
            onClick={() => navigate(`/properties/${id}/payment`)}
          >
            Continue to Payment
          </button>
        </div>
      </div>
    </div>
  );
}

export default Booking;