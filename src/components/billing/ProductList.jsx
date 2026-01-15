const ProductList = ({ products, onAdd }) => {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Products</h2>
      {products.map(product => (
        <div
          key={product.id}
          onClick={() => onAdd(product)}
          className="flex justify-between p-3 mb-2 border rounded cursor-pointer hover:bg-gray-100"
        >
          <span>{product.name}</span>
          <span>₹{product.price}</span>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
