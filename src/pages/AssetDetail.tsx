import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

interface PropertyItem {
  key: string;
  value: string;
}

interface AssetDetail {
  id: string;
  name: string;
  description: string;
  contentType: string;
  dataAddress: string;
  endpoint?: string;
  authenticationMethod?: string;
  properties: PropertyItem[];
}

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AssetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadDetail(id);
    }
  }, [id]);

  const loadDetail = async (assetId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getAssetDetail(assetId);
      setData(response);
    } catch (err: any) {
      setError(err.message || "Failed to load asset detail");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading asset detail...</div>;
  }

  if (error) {
    return (
      <div>
        <div className="error">Error: {error}</div>
        <Link to="/assets" className="btn btn-secondary">戻る</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <div className="empty">Asset not found</div>
        <Link to="/assets" className="btn btn-secondary">戻る</Link>
      </div>
    );
  }

  return (
    <div className="asset-detail-page">
      <div className="asset-detail-header">
        <h1>Asset Details</h1>
        <Link to="/assets" className="btn btn-secondary">← back</Link>
      </div>

      <div className="asset-detail-card">
        <div className="asset-detail-row">
          <div>
            <h3>Asset ID</h3>
            <p>{data.id}</p>
          </div>
          <div>
            <h3>Asset Name</h3>
            <p>{data.name}</p>
          </div>
        </div>

        <div className="asset-detail-section">
          <h3>Description</h3>
          <p>{data.description}</p>
        </div>

        <div className="asset-detail-section">
          <h3>Content Type</h3>
          <p>{data.contentType ? data.contentType.toUpperCase() : "-"}</p>
        </div>

        <div className="asset-detail-section">
          <h3>Properties</h3>
          {data.properties && data.properties.length > 0 ? (
            <table className="detail-table">
              <tbody>
                {data.properties.map((item) => (
                  <tr key={item.key}>
                    <th>{item.key}</th>
                    <td>{item.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No properties</p>
          )}
        </div>

        <div className="asset-detail-section">
          <h3>Data Address</h3>
          <p>{data.dataAddress}</p>
        </div>

        {(data.endpoint || data.authenticationMethod) && (
          <div className="asset-detail-section boxed">
            <h3>Data Address Details</h3>
            {data.endpoint && (
              <p><strong>Endpoint</strong><br />{data.endpoint}</p>
            )}
            {data.authenticationMethod && (
              <p><strong>Authentication Method</strong><br />{data.authenticationMethod}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
