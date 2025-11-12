import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

interface SolutionDetail {
  "@id": string;
  "@type": string;
  "dcat:dataset": {
    title: string;
    description: string;
    provider: string;
    img_url: string;
  };
  assets?: Array<{
    "@id": string;
    "@type": string;
    properties: {
      name: string;
      id: string;
      contenttype: string;
    };
  }>;
}

export default function SolutionDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<SolutionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadSolutionDetail(id);
    }
  }, [id]);

  const loadSolutionDetail = async (solutionId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getSolutionDetail(solutionId);
      console.log("Solution Detail API Response:", response);

      setData(response);
    } catch (err: any) {
      setError(err.message || "Failed to load solution detail");
      console.error("Error loading solution detail:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading solution detail...</div>;
  }

  if (error) {
    return (
      <div>
        <div className="error">Error: {error}</div>
        <Link to="/solution" className="btn btn-primary">
          Back to Solutions
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="empty">Solution not found</div>;
  }

  return (
    <div>
      <Link to="/solution" className="btn btn-secondary">
        ← ソリューションに戻る
      </Link>
      <div className="catalog-detail">
        {data["dcat:dataset"]?.img_url && (
          <img
            src={data["dcat:dataset"].img_url}
            alt={data["dcat:dataset"]?.title || "Solution"}
            className="catalog-detail-image"
          />
        )}
        <div className="catalog-detail-content">
          <h1>{data["dcat:dataset"]?.title || data["@id"]}</h1>
          <p className="catalog-detail-description">
            {data["dcat:dataset"]?.description || "No description"}
          </p>
          <p className="catalog-detail-provider">
            <strong>Provider:</strong> {data["dcat:dataset"]?.provider || "Unknown"}
          </p>
          <p className="catalog-detail-id">
            <strong>ID:</strong> {data["@id"]}
          </p>

          {data.assets && data.assets.length > 0 && (
            <div className="catalog-assets">
              <h2>Assets</h2>
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Content Type</th>
                  </tr>
                </thead>
                <tbody>
                  {data.assets.map((asset) => (
                    <tr key={asset["@id"]}>
                      <td>{asset.properties?.id || asset["@id"]}</td>
                      <td>{asset.properties?.name || "N/A"}</td>
                      <td>{asset.properties?.contenttype || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

