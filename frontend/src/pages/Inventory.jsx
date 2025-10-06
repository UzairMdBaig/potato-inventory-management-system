import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import axios from "axios";
import { useState, useEffect } from "react";

export default function Inventory() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0)
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/inventory");
      const fetchedData = response.data.data || [];
      setData(fetchedData);
      const total = fetchedData.reduce((acc, item) => acc + item.counted_ids, 0);
      setTotalCount(total)

    } catch (err) {
      console.error(err);
      alert("❌ Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (index) => {
    try {
      const response = await axios.delete(`/api/inventory/${index}`);
      if (response.status === 200) {
        alert("✅ Entry deleted successfully");
        await fetchData();
      }
    } catch (err) {
      console.error(err);
      alert("❌ Failed to delete entry");
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-black text-white px-4">
      <div
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center space-x-2 text-gray-400 hover:text-white cursor-pointer transition-all"
      >
        <ArrowLeft size={20} />
        <span className="text-sm">Back to Home</span>
      </div>

      <div className="max-w-lg w-full bg-neutral-900 p-6 rounded-2xl shadow-lg mt-10">
        <h2 className="text-2xl font-semibold mb-4 text-center">🥔 Inventory</h2>

        {loading ? (
          <div className="text-center text-gray-400">Loading...</div>
        ) : data.length === 0 ? (
          <div className="text-center text-gray-400">No entries found</div>
        ) : (
          data.map((entry, index) => (
            <div
              key={index}
              className="flex items-center justify-between bg-neutral-800 px-4 py-3 rounded-xl mb-2 hover:bg-neutral-700 transition"
            >
              <div className="flex flex-col">
                <span className="text-sm text-gray-400">{entry.time}</span>
                <span className="font-medium">Counted potatoes: {entry.counted_ids}</span>
                <span className="text-sm text-gray-300">
                    {entry.video_name}
                </span>
              </div>
              <button
                onClick={() => handleDelete(index)}
                className="text-red-500 hover:text-red-400 transition"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
        {totalCount ? (<span className="font-medium">Total Potatoes: {totalCount}</span>) : ""}
      </div>
    </div>
  );
}
