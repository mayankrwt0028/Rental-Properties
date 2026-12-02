
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/property-form.css";

interface FormData {
  name: string;
  address: string;
  type: string;
  monthlyRent: string;
  description: string;
}

interface FormErrors {
  name?: string;
  address?: string;
  type?: string;
  monthlyRent?: string;
  description?: string;
  image?: string;
}

function AddProperty() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    address: "",
    type: "",
    monthlyRent: "",
    description: "",
  });

  const [image, setImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const validateForm = (selectedImage: File | null) => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Property name is required";
    } else if (formData.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    } else if (formData.address.trim().length < 5) {
      newErrors.address = "Address must be at least 5 characters";
    }

    if (!formData.type) {
      newErrors.type = "Please select a property type";
    }

    if (!formData.monthlyRent) {
      newErrors.monthlyRent = "Monthly rent is required";
    } else if (Number(formData.monthlyRent) <= 0) {
      newErrors.monthlyRent = "Rent must be greater than zero";
    } else if (!Number.isFinite(Number(formData.monthlyRent))) {
      newErrors.monthlyRent = "Please enter a valid rent";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

if (!selectedImage) {
  newErrors.image = "Please upload a property image";
} else if (!selectedImage.type.startsWith("image/")) {
  newErrors.image = "Please select a valid image";
} else if (selectedImage.size > 5 * 1024 * 1024) {
  newErrors.image = "Image size must be less than 5MB";
}


    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    setServerError("");
  };

 
const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const selectedImage = e.target.files?.[0] || null;

  console.log("IMAGE SELECTED:", selectedImage);
  console.log("INPUT FILES:", e.target.files);

  setImage(selectedImage);

  setErrors((prev) => {
    const updatedErrors = { ...prev };
    delete updatedErrors.image;

    if (!selectedImage) {
      updatedErrors.image = "Please upload a property image";
    } else if (!selectedImage.type.startsWith("image/")) {
      updatedErrors.image = "Please select a valid image";
    } else if (selectedImage.size > 5 * 1024 * 1024) {
      updatedErrors.image = "Image size must be less than 5MB";
    }

    return updatedErrors;
  });

  setServerError("");
};


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError("");

   const selectedImage = imageInputRef.current?.files?.[0] || null;
console.log("IMAGE FROM STATE:", image);
console.log("IMAGE FROM REF:", selectedImage);
console.log("INPUT REF:", imageInputRef.current);
if (!validateForm(selectedImage)) return;

    setLoading(true);

    try {
      const response = await api.post("/properties", {
        ...formData,
        name: formData.name.trim(),
        address: formData.address.trim(),
        description: formData.description.trim(),
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const propertyId = response.data.property.id;

      const imageData = new FormData();
      imageData.append("image", selectedImage!);

      await api.post(`/properties/${propertyId}/image`, imageData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      navigate("/owner");
    } catch (error: any) {
      setServerError(
        error.response?.data?.message || "Unable to create property."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="property-form-container">
      <form className="property-form" onSubmit={handleSubmit} noValidate>
        <h2>Add New Property</h2>

        <label htmlFor="name">Property Name</label>
        <input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter property name"
          className={errors.name ? "input-error" : ""}
        />
        {errors.name && (
          <span className="property-field-error">{errors.name}</span>
        )}

        <label htmlFor="address">Address</label>
        <input
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          placeholder="Enter property address"
          className={errors.address ? "input-error" : ""}
        />
        {errors.address && (
          <span className="property-field-error">{errors.address}</span>
        )}

        <label htmlFor="type">Property Type</label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={handleChange}
          className={errors.type ? "input-error" : ""}
        >
          <option value="">Select property type</option>
          <option value="APARTMENT">Apartment</option>
          <option value="HOUSE">House</option>
          <option value="COMMERCIAL">Commercial</option>
        </select>
        {errors.type && (
          <span className="property-field-error">{errors.type}</span>
        )}

        <label htmlFor="monthlyRent">Monthly Rent</label>
        <input
          id="monthlyRent"
          name="monthlyRent"
          type="number"
          min="1"
          value={formData.monthlyRent}
          onChange={handleChange}
          placeholder="Enter monthly rent"
          className={errors.monthlyRent ? "input-error" : ""}
        />
        {errors.monthlyRent && (
          <span className="property-field-error">{errors.monthlyRent}</span>
        )}

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe your property"
          rows={5}
          className={errors.description ? "input-error" : ""}
        />
        {errors.description && (
          <span className="property-field-error">{errors.description}</span>
        )}

        <label htmlFor="image">Property Image</label>
        <input
  id="image"
  type="file"
  accept="image/*"
  ref={imageInputRef}
  onChange={handleImageChange}
  className={errors.image ? "input-error" : ""}
/>
        {image && <p>Selected: {image.name}</p>}
        {errors.image && (
          <span className="property-field-error">{errors.image}</span>
        )}

        {serverError && (
          <p className="property-form-error">{serverError}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Saving Property..." : "Add Property"}
        </button>
      </form>
    </div>
  );
}

export default AddProperty;
