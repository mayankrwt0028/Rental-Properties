
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/owner.css";

interface Property {
  id: string;
  name: string;
  address: string;
  type: string;
  monthlyRent: string;
  status: "AVAILABLE" | "RENTED" | "INACTIVE";
  imageUrl: string | null;
}

function OwnerDashboard() {
  const { token } = useAuth();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await api.get("/properties/my-properties", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProperties(response.data.properties);
      } catch (error: any) {
        setError(
          error.response?.data?.message || "Unable to load properties."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [token]);

  const handleDelete = async () => {
    if (!selectedProperty) return;

    setDeleting(true);
    setError("");

    try {
      await api.delete(`/properties/${selectedProperty.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProperties((previous) =>
        previous.filter((property) => property.id !== selectedProperty.id)
      );

      setSelectedProperty(null);
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Unable to delete property."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="owner-container">
      <div className="owner-header">
        <div>
          <h1>Owner Dashboard</h1>
          <p>Manage your listed properties.</p>
        </div>

        <Link to="/owner/properties/new" className="owner-add-button">
          + Add Property
        </Link>
      </div>

      {error && <p className="owner-error">{error}</p>}

      {loading ? (
        <p>Loading properties...</p>
      ) : (
        <>
          <div className="owner-stats">
            <div className="owner-stat-card">
              <h3>{properties.length}</h3>
              <p>Total Properties</p>
            </div>

            <div className="owner-stat-card">
              <h3>
                {properties.filter((item) => item.status === "AVAILABLE").length}
              </h3>
              <p>Available</p>
            </div>

            <div className="owner-stat-card">
              <h3>
                {properties.filter((item) => item.status === "RENTED").length}
              </h3>
              <p>Rented</p>
            </div>
          </div>

          <h2>My Properties</h2>

          {properties.length === 0 ? (
            <div className="owner-empty">
              <p>You haven't added any properties yet.</p>
              <Link to="/owner/properties/new">
                Add your first property
              </Link>
            </div>
          ) : (
            <div className="owner-property-list">
              {properties.map((property) => (
                <div className="owner-property-card" key={property.id}>
                  {property.imageUrl && (
                    <img src={property.imageUrl} alt={property.name} />
                  )}

                  <div className="owner-property-info">
                    <h3>{property.name}</h3>
                    <p>{property.address}</p>
                    <p>{property.type}</p>
                    <h4>
                      ₹{Number(property.monthlyRent).toLocaleString("en-IN")} / month
                    </h4>

                    <span className={`owner-status ${property.status.toLowerCase()}`}>
                      {property.status}
                    </span>
                  </div>

                  <div className="owner-property-actions">
                    <Link to={`/owner/properties/${property.id}/edit`}>
                      Edit
                    </Link>

                    <Link to={`/owner/properties/${property.id}/inquiries`}>
                      View Inquiries
                    </Link>

                    <button
                      type="button"
                      onClick={() => setSelectedProperty(property)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {selectedProperty && (
        <div
          className="delete-modal-overlay"
          onClick={() => !deleting && setSelectedProperty(null)}
        >
          <div
            className="delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="delete-modal-icon">
              <span>!</span>
            </div>

            <h2>Delete Property?</h2>

            <p>
              Are you sure you want to permanently delete{" "}
              <strong>{selectedProperty.name}</strong>?
            </p>

            <p className="delete-modal-warning">
              This will also permanently delete all enquiries associated
              with this property. This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                onClick={() => setSelectedProperty(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerDashboard;
