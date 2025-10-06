import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col items-center justify-center px-6 py-10">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-bold tracking-wide mb-2">
          🥔 Potato Inventory Management System
        </h1>
        <p className="text-gray-400 max-w-md mx-auto">
          Manage, track, and monitor your potatoes with ease and precision.
        </p>
      </header>

      <div className="bg-gray-900 shadow-xl rounded-2xl p-8 w-full max-w-md border border-gray-800">
        <h2 className="text-xl font-semibold text-gray-200 mb-4 text-center">
          Choose an Action
        </h2>

        <div className="flex flex-col space-y-4">
          <Link
            to="/uploader"
            className="w-full text-center py-3 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 transition text-white shadow-md"
          >
            🖼️ Image Uploader
          </Link>

          <Link
            to="/inventory"
            className="w-full text-center py-3 rounded-xl font-semibold bg-green-600 hover:bg-green-700 transition text-white shadow-md"
          >
            📊 View Inventory
          </Link>
        </div>
      </div>

      <footer className="mt-10 text-gray-500 text-sm">
        © {new Date().getFullYear()} Potato Management
      </footer>
    </div>
  );
}
