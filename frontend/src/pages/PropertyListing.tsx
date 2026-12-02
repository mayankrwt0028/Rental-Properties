import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "../style/property.css";

interface Property {
  id: string;
  name: string;
  address: string;
  type: "APARTMENT" | "HOUSE" | "COMMERCIAL";
  monthlyRent: string;
  description: string | null;
  imageUrl: string | null;
  status: "AVAILABLE" | "RENTED" | "INACTIVE";
  createdAt: string;
}

type SortOption = "DEFAULT" | "LOW_TO_HIGH" | "HIGH_TO_LOW" | "LATEST";

function PropertyListing() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("DEFAULT");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await api.get("/properties");
        setProperties(response.data.properties);
      } catch (error) {
        console.error("Error fetching properties:", error);
        setError("Unable to load properties. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const filteredProperties = properties.filter((property) => {
    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      property.name.toLowerCase().includes(searchTerm) ||
      property.address.toLowerCase().includes(searchTerm);

    const matchesType =
      selectedType === "" || property.type === selectedType;

    return matchesSearch && matchesType;
  });

  const sortedProperties = [...filteredProperties].sort((a, b) => {
    switch (sortBy) {
      case "LOW_TO_HIGH":
        return Number(a.monthlyRent) - Number(b.monthlyRent);

      case "HIGH_TO_LOW":
        return Number(b.monthlyRent) - Number(a.monthlyRent);

      case "LATEST":
        return new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime();

      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="property-message">
        <p>Loading properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="property-message">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="property-container">
      <div className="property-header">
        <div>
          <h1>Find Your Perfect Property</h1>
          <p>Explore available and occupied properties for rent.</p>
        </div>

        <span>{sortedProperties.length} Properties</span>
      </div>

      <div className="property-search">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by property name or address..."
        />

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="APARTMENT">Apartment</option>
          <option value="HOUSE">House</option>
          <option value="COMMERCIAL">Commercial</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
        >
          <option value="DEFAULT">Default</option>
          <option value="LOW_TO_HIGH">Price: Low to High</option>
          <option value="HIGH_TO_LOW">Price: High to Low</option>
          <option value="LATEST">Latest First</option>
        </select>

        {(search || selectedType || sortBy !== "DEFAULT") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedType("");
              setSortBy("DEFAULT");
            }}
          >
            Clear
          </button>
        )}
      </div>

      {sortedProperties.length === 0 ? (
        <div className="property-message">
          <h3>No properties found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="property-grid">
          {sortedProperties.map((property) => (
            <div className="property-card" key={property.id}>
              <div className="property-image-wrapper">
                {property.imageUrl ? (
                  <img
                    src={property.imageUrl}
                    alt={property.name}
                    className="property-image"
                  />
                ) : (
                  <div className="property-image-placeholder">
                    No Image Available
                  </div>
                )}

                {property.status === "RENTED" && (
                  <span className="occupied-badge">OCCUPIED</span>
                )}
              </div>

              <div className="property-info">
                <span className="property-type">{property.type}</span>

                <h3>{property.name}</h3>

                <p className="property-address">
                  {property.address}
                </p>

                <h4>
                  ₹{Number(property.monthlyRent).toLocaleString("en-IN")}
                  <span> / month</span>
                </h4>

                <p className="property-description">
                  {property.description || "No description available."}
                </p>

                <button
                  className="view-property-btn"
                  onClick={() => navigate(`/properties/${property.id}`)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PropertyListing;