import { Product } from "../_types";

interface ProductTileProps {
  product: Product;
  onClick?: () => void;
}

export const ProductTile = ({ product, onClick }: ProductTileProps) => {
  return (
    <div
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer group"
      onClick={onClick}
    >
      <div className="h-48 bg-gray-100 overflow-hidden">
        <div
          className="w-full h-full flex items-center justify-center text-white"
          style={{ background: product.image }}
        >
          <span className="text-sm font-semibold opacity-60">
            {product.category}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-2 min-h-[3.5rem]">
          {product.name}
        </h3>

        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-bold text-blue-600">
            ${product.price}
          </span>
          {/* <StarRating rating={product.rating} size="sm" /> */}
        </div>

        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-600">
            {product.rating} ({product.reviewsCount} reviews)
          </span>
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              product.inStock
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* <button
          onClick={() => onViewDetails(product)}
          className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          View Details
        </button> */}
      </div>
    </div>
  );
};
