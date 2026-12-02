
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/owner.css";

interface Inquiry {
  id: string;
  message: string;
  status: "NEW" | "CONTACTED" | "CLOSED";
  createdAt: string;
  tenant?: {
    name: string;
    email: string;
    phone?: string | null;
  };
}

function OwnerInquiries() {
  const { propertyId } = useParams();
  const { token } = useAuth();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const response = await api.get(
          `/inquiries/property/${propertyId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setInquiries(response.data.data);
      } catch (error: any) {
        setError(
          error.response?.data?.message || "Unable to load inquiries."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, [propertyId, token]);

  const updateStatus = async (
    inquiryId: string,
    status: "NEW" | "CONTACTED" | "CLOSED"
  ) => {
    try {
      await api.patch(
        `/inquiries/${inquiryId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInquiries((previous) =>
        previous.map((inquiry) =>
          inquiry.id === inquiryId ? { ...inquiry, status } : inquiry
        )
      );
    } catch (error: any) {
      setError(
        error.response?.data?.message || "Unable to update inquiry status."
      );
    }
  };

  if (loading) {
    return <div className="owner-container">Loading inquiries...</div>;
  }

  return (
    <div className="owner-container">
      <div className="owner-header">
        <div>
          <h1>Property Inquiries</h1>
          <p>Manage inquiries received for this property.</p>
        </div>

        <Link to="/owner" className="owner-add-button">
          Back to Dashboard
        </Link>
      </div>

      {error && <p className="owner-error">{error}</p>}

      {inquiries.length === 0 ? (
        <div className="owner-empty">
          <p>No inquiries received for this property yet.</p>
        </div>
      ) : (
        <div className="owner-inquiry-list">
          {inquiries.map((inquiry) => (
            <div className="owner-inquiry-card" key={inquiry.id}>
              <div>
                <h3>{inquiry.tenant?.name || "Tenant"}</h3>
                <p>{inquiry.tenant?.email || "Email not available"}</p>
                {inquiry.tenant?.phone && <p>{inquiry.tenant.phone}</p>}
              </div>

              <p className="owner-inquiry-message">{inquiry.message}</p>

              <p className="owner-inquiry-date">
                Submitted: {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
              </p>

              <span className={`inquiry-status ${inquiry.status.toLowerCase()}`}>
                {inquiry.status}
              </span>

              <label htmlFor={`status-${inquiry.id}`}>
                Update Status
              </label>

              <select
                id={`status-${inquiry.id}`}
                value={inquiry.status}
                onChange={(e) =>
                  updateStatus(
                    inquiry.id,
                    e.target.value as "NEW" | "CONTACTED" | "CLOSED"
                  )
                }
              >
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OwnerInquiries;
