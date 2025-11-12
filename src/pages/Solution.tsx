import { useEffect, useState } from "react";
import { api } from "../api";
import { Link } from "react-router-dom";

interface Solution {
  "@id": string;
  "@type": string;
  "dcat:dataset": {
    title: string;
    description: string;
    provider: string;
    img_url: string;
  };
}

export default function Solution() {
  const [data, setData] = useState<Solution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSolutions();
  }, []);

  const loadSolutions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listSolutions();
      console.log("Solution API Response:", response);

      let items: Solution[] = [];
      if (Array.isArray(response)) {
        items = response;
      }

      setData(items);
    } catch (err: any) {
      setError(err.message || "Failed to load solutions");
      console.error("Error loading solutions:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading solutions...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div>
      <h1>ソリューション</h1>
      {data.length === 0 ? (
        <div className="empty">No solutions available</div>
      ) : (
        <div className="catalog-grid">
          {data.map((solution) => (
            <div key={solution["@id"]} className="catalog-card">
              {solution["dcat:dataset"]?.img_url && (
                <img
                  src={solution["dcat:dataset"].img_url}
                  alt={solution["dcat:dataset"]?.title || "Solution"}
                  className="catalog-image"
                />
              )}
              <div className="catalog-content">
                <h3>{solution["dcat:dataset"]?.title || solution["@id"]}</h3>
                <p className="catalog-description">
                  {solution["dcat:dataset"]?.description || "No description"}
                </p>
                <p className="catalog-provider">
                  Provider: {solution["dcat:dataset"]?.provider || "Unknown"}
                </p>
                <div className="catalog-actions">
                  <Link
                    to={`/solution/${solution["@id"]}`}
                    className="btn btn-primary"
                  >
                    詳細を見る
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

