
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/inquiry.css";

function InquiryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post(
        "/inquiries",
        {
          propertyId: id,
          message,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(true);
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Unable to submit inquiry."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="inquiry-container">
        <div className="inquiry-card">
          <h2>Inquiry Submitted</h2>
          <p>Your inquiry has been submitted successfully.</p>
          <button onClick={() => navigate("/")}>
            Back to Properties
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="inquiry-container">
      <div className="inquiry-card">
        <h2>Send Property Inquiry</h2>
        <p>Send a message to the property owner.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="message">Your Message</label>

          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="I am interested in this property. Can I schedule a visit?"
            rows={5}
            required
          />

          {error && <p className="inquiry-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Inquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default InquiryForm;
