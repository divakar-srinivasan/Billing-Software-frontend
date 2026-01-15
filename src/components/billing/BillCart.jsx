const BillCart = ({ cart, onIncrease, onDecrease }) => {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Bill</h2>

      {cart.length === 0 && (
        <p className="text-gray-500">No items added</p>
      )}

      {cart.map(item => (
        <div
          key={item.id}
          className="flex justify-between items-center mb-2"
        >
          <span>{item.name}</span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onDecrease(item.id)}
              className="px-2 bg-gray-300 rounded"
            >
              −
            </button>

            <span>{item.qty}</span>

            <button
              onClick={() => onIncrease(item.id)}
              className="px-2 bg-gray-300 rounded"
            >
              +
            </button>
          </div>

          <span>₹{item.price * item.qty}</span>
        </div>
      ))}
    </div>
  );
};

export default BillCart;
