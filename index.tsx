import React, { useState, useEffect } from "react";
import { fetchProducts } from "../api/products";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
  lastUpdated: string;
  description: string;
  supplier: string;
  supplierContact: string;
  warehouse: string;
  quantity: number;
  reorderPoint: number;
}

const ProductCatalogTable: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filterText, setFilterText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortColumn, setSortColumn] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  useEffect(() => {
    // Fetch all products at once
    const loadProducts = async () => {
      const data = await fetchProducts();
      setProducts(data); // Imagine this returns 10,000+ products
    };
    loadProducts();
  }, []);

  // Filter products (recomputes on every render)
  const filteredProducts = products.filter((product) => {
    const matchesFilter =
      product.name.toLowerCase().includes(filterText.toLowerCase()) ||
      product.description.toLowerCase().includes(filterText.toLowerCase()) ||
      product.supplier.toLowerCase().includes(filterText.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    return matchesFilter && matchesCategory;
  });

  // Sort products (recomputes on every render)
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const multiplier = sortDirection === "asc" ? 1 : -1;

    if (sortColumn === "price" || sortColumn === "quantity") {
      return (a[sortColumn] - b[sortColumn]) * multiplier;
    }

    return (
      String(a[sortColumn]).localeCompare(String(b[sortColumn])) * multiplier
    );
  });

  const handleSort = (column: string) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  // Inline row rendering with complex calculations
  const getStockStatus = (product: Product) => {
    if (!product.inStock) return "Out of Stock";
    if (product.quantity <= product.reorderPoint) return "Low Stock";
    return "In Stock";
  };

  const getStockStatusClass = (status: string) => {
    // Recomputes for every row on every render
    switch (status) {
      case "Out of Stock":
        return "bg-red-100 text-red-800";
      case "Low Stock":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-green-100 text-green-800";
    }
  };

  // Format currency on every render
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  return (
    <div className="p-4">
      <div className="mb-4 flex gap-4">
        <input
          type="text"
          placeholder="Filter products..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="border p-2 rounded w-64"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="all">All Categories</option>
          <option value="electronics">Electronics</option>
          <option value="furniture">Furniture</option>
          <option value="office">Office Supplies</option>
        </select>

        <span className="text-sm text-gray-500 self-center">
          Showing {sortedProducts.length} products
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border">
          <thead className="bg-gray-50">
            <tr>
              {[
                "Name",
                "Category",
                "Price",
                "Stock Status",
                "Quantity",
                "Supplier",
                "Last Updated",
              ].map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col.toLowerCase().replace(" ", ""))}
                  className="border p-2 text-left cursor-pointer hover:bg-gray-100"
                >
                  {col}
                  {sortColumn === col.toLowerCase().replace(" ", "") && (
                    <span className="ml-1">
                      {sortDirection === "asc" ? "↑" : "↓"}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedProducts.map((product) => {
              // Complex calculations inside render for each row
              const stockStatus = getStockStatus(product);
              const statusClass = getStockStatusClass(stockStatus);
              const formattedPrice = formatPrice(product.price);
              const lastUpdated = new Date(
                product.lastUpdated,
              ).toLocaleDateString();

              return (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="border p-2 font-medium">{product.name}</td>
                  <td className="border p-2">{product.category}</td>
                  <td className="border p-2 text-right">{formattedPrice}</td>
                  <td className="border p-2">
                    <span className={`px-2 py-1 rounded ${statusClass}`}>
                      {stockStatus}
                    </span>
                  </td>
                  <td className="border p-2 text-right">{product.quantity}</td>
                  <td className="border p-2">
                    <div>
                      <div>{product.supplier}</div>
                      <div className="text-xs text-gray-500">
                        {product.supplierContact}
                      </div>
                    </div>
                  </td>
                  <td className="border p-2">{lastUpdated}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sortedProducts.length === 0 && (
        <div className="text-center p-8 text-gray-500">
          No products found matching your criteria
        </div>
      )}
    </div>
  );
};

export default ProductCatalogTable;
