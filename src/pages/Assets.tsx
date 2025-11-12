import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, CreateAssetPayload } from "../api";

interface Asset {
  "@id": string;
  "@type": string;
  "properties": {
    "id": string;
    "name": string;
    "contenttype": string;
    [key: string]: any;
  };
  "dataAddress": {
    "@type": string;
    "type": string;
    "baseUrl": string;
    [key: string]: any;
  };
  "@context"?: {
    "@vocab": string;
    "edc": string;
    "odrl": string;
  };
}

interface PropertyField {
  key: string;
  value: string;
}

interface AssetFormData {
  id: string;
  name: string;
  description: string;
  contentType: string;
  dataAddress: string;
  properties: PropertyField[];
  endpoint: string;
  authenticationMethod: string;
}

const CONTENT_TYPES = [
  { label: "JSON", value: "application/json" },
  { label: "CSV", value: "text/csv" },
  { label: "XML", value: "application/xml" },
  { label: "Parquet", value: "application/parquet" },
  { label: "その他", value: "application/octet-stream" }
];

const AUTH_METHODS = [
  { label: "None", value: "none" },
  { label: "API Key", value: "apiKey" },
  { label: "Basic", value: "basic" },
  { label: "OAuth2", value: "oauth2" }
];

export default function Assets() {
  const [data, setData] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<AssetFormData>({
    id: "",
    name: "",
    description: "",
    contentType: CONTENT_TYPES[0].value,
    dataAddress: "",
    properties: [
      { key: "", value: "" },
      { key: "", value: "" }
    ],
    endpoint: "",
    authenticationMethod: AUTH_METHODS[0].value,
  });
  const [showDataDetails, setShowDataDetails] = useState(false);

  const updateProperty = (index: number, field: "key" | "value", value: string) => {
    setFormData((prev) => {
      const updated = [...prev.properties];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, properties: updated };
    });
  };

  const addProperty = () => {
    setFormData((prev) => ({
      ...prev,
      properties: [...prev.properties, { key: "", value: "" }],
    }));
  };

  const removeProperty = (index: number) => {
    setFormData((prev) => {
      const updated = prev.properties.filter((_, i) => i !== index);
      return {
        ...prev,
        properties: updated.length > 0 ? updated : [{ key: "", value: "" }],
      };
    });
  };

  const resetForm = () => {
    setFormData({
      id: "",
      name: "",
      description: "",
      contentType: CONTENT_TYPES[0].value,
      dataAddress: "",
      properties: [
        { key: "", value: "" },
        { key: "", value: "" }
      ],
      endpoint: "",
      authenticationMethod: AUTH_METHODS[0].value,
    });
    setShowDataDetails(false);
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listAssets();
      console.log("API Response:", response);
      console.log("Response type:", typeof response);
      
      // Backend returns Mono<String> (JSON string), so we need to parse it
      let items: Asset[] = [];
      if (typeof response === "string") {
        try {
          items = JSON.parse(response);
        } catch (e) {
          console.error("Failed to parse response as JSON:", e);
          items = [];
        }
      } else if (Array.isArray(response)) {
        items = response;
      }
      
      console.log("Parsed items:", items);
      setData(items);
    } catch (err: any) {
      setError(err.message || "Failed to load assets");
      console.error("Error loading assets:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      const properties = formData.properties.reduce<Record<string, string>>((acc, item) => {
        if (item.key.trim() && item.value.trim()) {
          acc[item.key.trim()] = item.value.trim();
        }
        return acc;
      }, {});

      const payload: CreateAssetPayload = {
        id: formData.id.trim(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        contentType: formData.contentType,
        dataAddress: formData.dataAddress.trim(),
        properties: Object.keys(properties).length > 0 ? properties : undefined,
      };

      const endpoint = formData.endpoint.trim();
      const authMethod = formData.authenticationMethod;
      if (endpoint || (authMethod && authMethod !== "none")) {
        payload.dataAddressDetails = {
          endpoint: endpoint || undefined,
          authenticationMethod: authMethod,
        };
      }

      await api.createAsset(payload);
      setShowForm(false);
      resetForm();
      await loadAssets();
    } catch (err: any) {
      setError(err.message || "Failed to create asset");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`削除してもよろしいですか？ (ID: ${id})`)) return;
    try {
      setError(null);
      await api.deleteAsset(id);
      await loadAssets();
    } catch (err: any) {
      setError(err.message || "Failed to delete asset");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>アセット管理</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "キャンセル" : "+ 新規作成"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="form-card">
          <h2>新規アセット作成</h2>
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label>Asset ID *</label>
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  required
                  placeholder="asset-001"
                />
              </div>
              <div className="form-group">
                <label>Asset Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Customer Data"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                placeholder="Enter a description for your asset"
                rows={3}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Content Type *</label>
                <select
                  value={formData.contentType}
                  onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                  required
                >
                  {CONTENT_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} ({option.value})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Properties</label>
              <div className="properties-list">
                {formData.properties.map((property, index) => (
                  <div className="property-row" key={index}>
                    <input
                      type="text"
                      placeholder="Key (e.g., region)"
                      value={property.key}
                      onChange={(e) => updateProperty(index, "key", e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g., us-east-1)"
                      value={property.value}
                      onChange={(e) => updateProperty(index, "value", e.target.value)}
                    />
                    {formData.properties.length > 1 && (
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => removeProperty(index)}
                        aria-label="Remove property"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" className="link-button" onClick={addProperty}>
                + Add Property
              </button>
            </div>

            <div className="form-group">
              <label>Data Address *</label>
              <input
                type="url"
                value={formData.dataAddress}
                onChange={(e) => setFormData({ ...formData, dataAddress: e.target.value })}
                required
                placeholder="https://api.example.com/data"
              />
            </div>

            <div className="form-group collapsible">
              <button
                type="button"
                className="link-button"
                onClick={() => setShowDataDetails((prev) => !prev)}
              >
                Data Address Details (Optional) {showDataDetails ? "▲" : "▼"}
              </button>
              {showDataDetails && (
                <div className="form-row">
                  <div className="form-group">
                    <label>Endpoint</label>
                    <input
                      type="url"
                      value={formData.endpoint}
                      onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                      placeholder="https://api.example.com/data"
                    />
                  </div>
                  <div className="form-group">
                    <label>Authentication Method</label>
                    <select
                      value={formData.authenticationMethod}
                      onChange={(e) => setFormData({ ...formData, authenticationMethod: e.target.value })}
                    >
                      {AUTH_METHODS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
              >
                キャンセル
              </button>
              <button type="submit" className="btn btn-primary">登録</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : data.length === 0 ? (
        <div className="empty-state">アセットがありません</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Description</th>
                <th>Content Type</th>
                <th>Data Address</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {data.map((asset) => {
                const id = asset["@id"] || asset["properties"]?.["id"] || "";
                const name = asset["properties"]?.["name"] || "";
                const description = asset["properties"]?.["description"] || "";
                const contentType = asset["properties"]?.["contenttype"] || "";
                const baseUrl = asset["dataAddress"]?.["baseUrl"] || "";
                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td>
                      <Link to={`/assets/${id}`} className="link-inline">
                        {name || id}
                      </Link>
                    </td>
                    <td>{description}</td>
                    <td>{contentType}</td>
                    <td>{baseUrl}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(id)}
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
