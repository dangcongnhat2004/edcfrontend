import { useEffect, useState } from "react";
import { api } from "../api";

interface Policy {
  "@id": string;
  "@type": string;
  "edc:policy": {
    "@id": string;
    "odrl:permission"?: any[];
    "odrl:prohibition"?: any[];
    "odrl:obligation"?: any[];
    [key: string]: any;
  };
  [key: string]: any;
}

export default function Policies() {
  const [data, setData] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [policyId, setPolicyId] = useState("");

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listPolicies();
      console.log("API Response:", response);
      
      // Backend returns Mono<String> (JSON string), so we need to parse it
      let items: Policy[] = [];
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
      
      setData(items);
    } catch (err: any) {
      setError(err.message || "Failed to load policies");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await api.createPolicy(policyId);
      setShowForm(false);
      setPolicyId("");
      await loadPolicies();
    } catch (err: any) {
      setError(err.message || "Failed to create policy");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>ポリシー管理</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "キャンセル" : "+ 新規作成"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="form-card">
          <h2>新規ポリシー作成</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Policy ID *</label>
              <input
                type="text"
                value={policyId}
                onChange={(e) => setPolicyId(e.target.value)}
                required
                placeholder="policy-001"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">作成</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading">読み込み中...</div>
      ) : data.length === 0 ? (
        <div className="empty-state">ポリシーがありません</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>タイプ</th>
                <th>詳細</th>
              </tr>
            </thead>
            <tbody>
              {data.map((policy) => {
                const id = policy["@id"] || "";
                const type = policy["@type"] || "";
                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td>{type}</td>
                    <td>
                      <details>
                        <summary>詳細を表示</summary>
                        <pre className="json-preview">
                          {JSON.stringify(policy, null, 2)}
                        </pre>
                      </details>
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
