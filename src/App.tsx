
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Assets from "./pages/Assets";
import AssetDetail from "./pages/AssetDetail";
import Policies from "./pages/Policies";
import Contracts from "./pages/Contracts";
import Catalog from "./pages/Catalog";
import CatalogDetail from "./pages/CatalogDetail";
import Solution from "./pages/Solution";
import SolutionDetail from "./pages/SolutionDetail";

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={isActive ? "active" : ""}>
      {children}
    </Link>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <header className="header">
          <h1>DataPlace</h1>
        </header>
        <div className="main-container">
          <aside className="sidebar">
            <nav className="nav-menu">
              <NavLink to="/">TOP</NavLink>
              <NavLink to="/catalog">カタログ</NavLink>
              <NavLink to="/purchased">購入済み</NavLink>
              
              <div className="nav-section">
                <div className="nav-section-title">管理メニュー(データ連携機能)</div>
                <NavLink to="/assets">アセット管理</NavLink>
                <NavLink to="/policies">ポリシー管理</NavLink>
                <NavLink to="/contracts">契約管理</NavLink>
              </div>
            </nav>
          </aside>
          <main className="content">
            <Routes>
              <Route path="/" element={
                <div>
                  <h1>共創スペースへようこそ</h1>
                  <p>多様なデータやソリューションを共有しながら新しい価値やイノベーションを創出するための場所です。</p>
                </div>
              } />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/catalog/:id" element={<CatalogDetail />} />
              <Route path="/solution" element={<Solution />} />
              <Route path="/solution/:id" element={<SolutionDetail />} />
              <Route path="/purchased" element={<div><h1>購入済み</h1></div>} />
              <Route path="/assets" element={<Assets />} />
              <Route path="/assets/:id" element={<AssetDetail />} />
              <Route path="/policies" element={<Policies />} />
              <Route path="/contracts" element={<Contracts />} />
              <Route path="*" element={
                <div>
                  <h1>共創スペースへようこそ</h1>
                  <p>多様なデータやソリューションを共有しながら新しい価値やイノベーションを創出するための場所です。</p>
                </div>
              } />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
