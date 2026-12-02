
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/property.css";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    return <div className="property-message">Loading property...</div>;
  }

  if (error) {
    return <div className="property-message">{error}</div>;
  }

  if (!property) {
    return <div className="property-message">Property not found</div>;
  }

  const isOccupied = property.status === "RENTED";

  return (
    <div className="property-container">
      <div className="property-details">
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={property.name}
            className="property-details-image"
          />
        ) : (
          <div className="property-image-placeholder">
            No Image Available
          </div>
        )}

        <div className="property-details-info">
          <span className="property-type">{property.type}</span>

          {isOccupied && (
            <span className="occupied-badge">
              OCCUPIED
            </span>
          )}

          <h1>{property.name}</h1>

          <p>{property.address}</p>

          <h2>
            ₹{Number(property.monthlyRent).toLocaleString("en-IN")}
            <span>/month</span>
          </h2>

          <h3>Description</h3>

          <p>{property.description || "No description available."}</p>

          {!isOccupied && user?.role === "TENANT" && (
            <div className="property-action-buttons">
              <button
                className="view-property-btn"
                onClick={() => navigate(`/properties/${id}/inquiry`)}
              >
                Send Inquiry
              </button>

              <button
                className="view-property-btn booking-btn"
                onClick={() => navigate(`/properties/${id}/booking`)}
              >
                Proceed to Booking
              </button>
            </div>
          )}

          {!isOccupied && !user && (
            <button
              className="view-property-btn"
              onClick={() => navigate("/login")}
            >
              Login to Continue
            </button>
          )}

          {isOccupied && (
            <p className="occupied-message">
              This property is currently occupied and unavailable for booking.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default PropertyDetails;
