import { useEffect, useState } from "react";
import { api } from "../api";
import { Link } from "react-router-dom";

interface Catalog {
  "@id": string;
  "@type": string;
  "dcat:dataset": {
    title: string;
    description: string;
    provider: string;
    img_url: string;
  };
}

export default function Catalog() {
  const [data, setData] = useState<Catalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCatalogs();
  }, []);

  const loadCatalogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listCatalogs();
      console.log("Catalog API Response:", response);

      let items: Catalog[] = [];
      if (Array.isArray(response)) {
        items = response;
      }

      setData(items);
    } catch (err: any) {
      setError(err.message || "Failed to load catalogs");
      console.error("Error loading catalogs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (id: string) => {
    try {
      await api.purchaseCatalog(id);
      alert(`Catalog ${id} purchased successfully!`);
    } catch (err: any) {
      alert(`Failed to purchase: ${err.message}`);
      console.error("Error purchasing catalog:", err);
    }
  };

  if (loading) {
    return <div className="loading">Loading catalogs...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div>
      <h1>カタログ</h1>
      {data.length === 0 ? (
        <div className="empty">No catalogs available</div>
      ) : (
        <div className="catalog-grid">
          {data.map((catalog) => (
            <div key={catalog["@id"]} className="catalog-card">
              {catalog["dcat:dataset"]?.img_url && (
                <img
                  src={catalog["dcat:dataset"].img_url}
                  alt={catalog["dcat:dataset"]?.title || "Catalog"}
                  className="catalog-image"
                />
              )}
              <div className="catalog-content">
                <h3>{catalog["dcat:dataset"]?.title || catalog["@id"]}</h3>
                <p className="catalog-description">
                  {catalog["dcat:dataset"]?.description || "No description"}
                </p>
                <p className="catalog-provider">
                  Provider: {catalog["dcat:dataset"]?.provider || "Unknown"}
                </p>
                <div className="catalog-actions">
                  <Link
                    to={`/catalog/${catalog["@id"]}`}
                    className="btn btn-primary"
                  >
                    詳細を見る
                  </Link>
                  <button
                    onClick={() => handlePurchase(catalog["@id"])}
                    className="btn btn-success"
                  >
                    購入
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

