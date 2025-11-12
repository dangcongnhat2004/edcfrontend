import { useEffect, useState } from "react";
import { api } from "../api";

interface ContractDefinition {
  "@id": string;
  "@type": string;
  "edc:contractDefinition": {
    "@id": string;
    "edc:accessPolicyId": string;
    "edc:contractPolicyId": string;
    "edc:assetsSelector"?: any[];
    [key: string]: any;
  };
  [key: string]: any;
}

export default function Contracts() {
  const [data, setData] = useState<ContractDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ id: "", policyId: "" });

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.listContracts();
      console.log("API Response:", response);
      
      // Backend returns Mono<String> (JSON string), so we need to parse it
      let items: ContractDefinition[] = [];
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
      setError(err.message || "Failed to load contract definitions");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await api.createContract(formData);
      setShowForm(false);
      setFormData({ id: "", policyId: "" });
      await loadContracts();
    } catch (err: any) {
      setError(err.message || "Failed to create contract definition");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>契約管理</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "キャンセル" : "+ 新規作成"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="form-card">
          <h2>新規契約定義作成</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Contract Definition ID *</label>
              <input
                type="text"
                value={formData.id}
                onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                required
                placeholder="contract-001"
              />
            </div>
            <div className="form-group">
              <label>Policy ID *</label>
              <input
                type="text"
                value={formData.policyId}
                onChange={(e) => setFormData({ ...formData, policyId: e.target.value })}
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
        <div className="empty-state">契約定義がありません</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Policy ID</th>
                <th>タイプ</th>
                <th>詳細</th>
              </tr>
            </thead>
            <tbody>
              {data.map((contract) => {
                const id = contract["@id"] || "";
                const policyId = contract["contractPolicyId"] || contract["accessPolicyId"] || "";
                const type = contract["@type"] || "";
                return (
                  <tr key={id}>
                    <td>{id}</td>
                    <td>{policyId}</td>
                    <td>{type}</td>
                    <td>
                      <details>
                        <summary>詳細を表示</summary>
                        <pre className="json-preview">
                          {JSON.stringify(contract, null, 2)}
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
