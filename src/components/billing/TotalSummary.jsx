const TotalSummary = ({ total, onGenerate }) => {
  return (
    <div className="mt-6">
      <hr className="mb-4" />

      <div className="flex justify-between text-lg font-bold">
        <span>Total</span>
        <span>₹{total}</span>
      </div>

      <button
        onClick={onGenerate}
        className="w-full mt-4 bg-green-600 text-white py-2 rounded hover:bg-green-700"
      >
        Generate Bill
      </button>
    </div>
  );
};

export default TotalSummary;
