
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/property-form.css";

interface PropertyFormData {
  name: string;
  address: string;
  type: string;
  monthlyRent: string;
  description: string;
  status: string;
}

function EditProperty() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<PropertyFormData>({
    name: "",
    address: "",
    type: "APARTMENT",
    monthlyRent: "",
    description: "",
    status: "AVAILABLE",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`);

        const property = response.data.property;

        setFormData({
          name: property.name,
          address: property.address,
          type: property.type,
          monthlyRent: String(property.monthlyRent),
          description: property.description || "",
          status: property.status,
        });
      } catch (error: any) {
        setError(
          error.response?.data?.message || "Unable to load property."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.put(`/properties/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      navigate("/owner");
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Unable to update property."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="property-form-container">Loading property...</div>;
  }

  return (
    <div className="property-form-container">
      <form className="property-form" onSubmit={handleSubmit}>
        <h2>Edit Property</h2>

        <label htmlFor="name">Property Name</label>
        <input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="address">Address</label>
        <input
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
        />

        <label htmlFor="type">Property Type</label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={handleChange}
        >
          <option value="APARTMENT">Apartment</option>
          <option value="HOUSE">House</option>
          <option value="COMMERCIAL">Commercial</option>
        </select>

        <label htmlFor="monthlyRent">Monthly Rent</label>
        <input
          id="monthlyRent"
          name="monthlyRent"
          type="number"
          min="1"
          value={formData.monthlyRent}
          onChange={handleChange}
          required
        />

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={5}
        />

        <label htmlFor="status">Property Status</label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
        >
          <option value="AVAILABLE">Available</option>
          <option value="RENTED">Rented</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        {error && <p className="property-form-error">{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Property"}
        </button>
      </form>
    </div>
  );
}

export default EditProperty;
