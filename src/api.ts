
const BASE = "http://localhost:8081";
const TENANT = "provider"; // can be switched via dropdown later

async function req(path:string, options:any={}) {
  const headers = options.headers || {};
  headers["X-Tenant-ID"] = TENANT;
  headers["Content-Type"] = "application/json";
  
  try {
    const response = await fetch(BASE + path, { ...options, headers });
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
    }
    
    if (response.status === 204) {
      return null;
    }
    
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const json = await response.json();
      console.log("API Response (JSON):", json);
      return json;
    }
    
    const text = await response.text();
    console.log("API Response (Text):", text);
    // Try to parse as JSON if it looks like JSON
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (error: any) {
    // Handle network errors (backend not running, CORS, etc.)
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error(`Không thể kết nối đến backend tại ${BASE}. Vui lòng kiểm tra xem backend đã chạy chưa.`);
    }
    throw error;
  }
}

export interface CreateAssetPayload {
  id: string;
  name: string;
  description: string;
  contentType: string;
  dataAddress: string;
  properties?: Record<string, string>;
  dataAddressDetails?: {
    endpoint?: string;
    authenticationMethod?: string;
  };
}

export const api = {
  // Assets
  listAssets: () => req("/api/assets/edc"),
  createAsset: (data: CreateAssetPayload) => 
    req("/api/assets", { method: "POST", body: JSON.stringify(data) }),
  getAssetDetail: (id: string) => req(`/api/assets/${id}`),
  deleteAsset: (id: string) => 
    req(`/api/assets/${id}`, { method: "DELETE" }),
  
  // Policies
  listPolicies: () => req("/api/policies/edc"),
  createPolicy: (id: string) => 
    req(`/api/policies/${id}`, { method: "POST" }),
  
  // Contract Definitions
  listContracts: () => req("/api/contracts/edc"),
  createContract: (data: { id: string; policyId: string }) => 
    req("/api/contracts", { method: "POST", body: JSON.stringify(data) }),
  
  // Catalog
  listCatalogs: () => req("/api/catalog/data"),
  getCatalogDetail: (id: string) => req(`/api/catalog/data/${id}`),
  purchaseCatalog: (id: string) => req(`/api/catalog/data/${id}/purchase`),
  
  // Solution
  listSolutions: () => req("/api/catalog/solution"),
  getSolutionDetail: (id: string) => req(`/api/catalog/solution/${id}`),
};
