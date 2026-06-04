import { useState } from "react";

export default function DashboardUser() {

  const [menu, setMenu] = useState("profile");

  return (

    <div className="min-h-screen bg-gray-100">

      <div className="flex">

        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg min-h-screen p-5">

          <h2 className="text-xl font-bold mb-8">
            Glad2Know
          </h2>

          <button
            onClick={() => setMenu("profile")}
            className="block w-full text-left p-3 rounded-lg hover:bg-gray-100"
          >
            👤 Profil
          </button>

          <button
            onClick={() => setMenu("scan")}
            className="block w-full text-left p-3 rounded-lg hover:bg-gray-100"
          >
            📷 AI Scan
          </button>

          <button
            onClick={() => setMenu("history")}
            className="block w-full text-left p-3 rounded-lg hover:bg-gray-100"
          >
            📄 Riwayat
          </button>

          <button
            onClick={() => setMenu("recommendation")}
            className="block w-full text-left p-3 rounded-lg hover:bg-gray-100"
          >
            🛍️ Rekomendasi
          </button>

        </aside>

        {/* Content */}
        <main className="flex-1 p-8">

          {menu === "profile" && (
            <div>
              <h1 className="text-2xl font-bold">
                Profil Saya
              </h1>
            </div>
          )}

          {menu === "scan" && (
            <div>
              <h1 className="text-2xl font-bold">
                AI Skin Scanner
              </h1>
            </div>
          )}

          {menu === "history" && (
            <div>
              <h1 className="text-2xl font-bold">
                Riwayat Scan
              </h1>
            </div>
          )}

          {menu === "recommendation" && (
            <div>
              <h1 className="text-2xl font-bold">
                Produk Rekomendasi
              </h1>
            </div>
          )}

        </main>

      </div>

    </div>

  );
}