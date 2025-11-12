import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

interface CatalogDetail {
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

export default function CatalogDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<CatalogDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadCatalogDetail(id);
    }
  }, [id]);

  const loadCatalogDetail = async (catalogId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getCatalogDetail(catalogId);
      console.log("Catalog Detail API Response:", response);

      setData(response);
    } catch (err: any) {
      setError(err.message || "Failed to load catalog detail");
      console.error("Error loading catalog detail:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!id) return;
    try {
      await api.purchaseCatalog(id);
      alert(`Catalog ${id} purchased successfully!`);
    } catch (err: any) {
      alert(`Failed to purchase: ${err.message}`);
      console.error("Error purchasing catalog:", err);
    }
  };

  if (loading) {
    return <div className="loading">Loading catalog detail...</div>;
  }

  if (error) {
    return (
      <div>
        <div className="error">Error: {error}</div>
        <Link to="/catalog" className="btn btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="empty">Catalog not found</div>;
  }

  return (
    <div>
      <Link to="/catalog" className="btn btn-secondary">
        ← カタログに戻る
      </Link>
      <div className="catalog-detail">
        {data["dcat:dataset"]?.img_url && (
          <img
            src={data["dcat:dataset"].img_url}
            alt={data["dcat:dataset"]?.title || "Catalog"}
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

          <div className="catalog-detail-actions">
            <button onClick={handlePurchase} className="btn btn-success">
              購入
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

