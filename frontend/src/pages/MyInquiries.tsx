
import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../style/inquiry.css";

interface Inquiry {
  id: string;
  message: string;
  status: "NEW" | "CONTACTED" | "CLOSED";
  createdAt: string;
  property: {
    name: string;
    address: string;
    monthlyRent: string;
  };
}

function MyInquiries() {
  const { token } = useAuth();

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const response = await api.get("/inquiries/my-inquiries", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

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
  }, [token]);

  if (loading) {
    return <div className="inquiry-container">Loading inquiries...</div>;
  }

  if (error) {
    return <div className="inquiry-container inquiry-error">{error}</div>;
  }

  return (
    <div className="inquiry-container">
      <h2>My Inquiries</h2>

      {inquiries.length === 0 ? (
        <p>You haven't submitted any inquiries yet.</p>
      ) : (
        <div className="my-inquiries-list">
          {inquiries.map((inquiry) => (
            <div className="inquiry-card" key={inquiry.id}>
              <h3>{inquiry.property.name}</h3>

              <p>{inquiry.property.address}</p>

              <h4>
                ₹{Number(inquiry.property.monthlyRent).toLocaleString("en-IN")} / month
              </h4>

              <p>{inquiry.message}</p>

              <span className={`inquiry-status ${inquiry.status.toLowerCase()}`}>
                {inquiry.status}
              </span>

              <p>
                Submitted: {new Date(inquiry.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyInquiries;
