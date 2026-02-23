import { Product } from "@/types/product";

const categories = ["Electronics", "Clothing", "Books", "Home"] as const;

const productNames = {
  Electronics: [
    "Wireless Headphones Pro",
    "Smart Watch Ultra",
    'Laptop 15" Gaming',
    '4K Monitor 27"',
    "Bluetooth Speaker",
    "Smartphone X12",
    'Tablet Pro 11"',
    "Wireless Mouse Elite",
    "Mechanical Keyboard RGB",
    "USB-C Hub 7-in-1",
    "Webcam 1080p HD",
    "Portable SSD 1TB",
  ],
  Clothing: [
    "Premium Cotton T-Shirt",
    "Denim Jeans Classic",
    "Winter Jacket Pro",
    "Running Shoes Air",
    "Leather Boots Vintage",
    "Hoodie Comfort Fit",
    "Summer Dress Floral",
    "Business Suit Premium",
    "Yoga Pants Stretch",
    "Baseball Cap Urban",
    "Wool Sweater Cozy",
    "Sneakers Sport Max",
  ],
  Books: [
    "Modern JavaScript Guide",
    "React Patterns 2026",
    "The Art of Clean Code",
    "Psychology of Success",
    "World History Complete",
    "Cooking Masterclass",
    "Fitness for Beginners",
    "Financial Freedom",
    "Meditation & Mindfulness",
    "Travel Guide Europe",
    "Photography Essentials",
    "Business Strategy",
  ],
  Home: [
    "Coffee Maker Deluxe",
    "Air Purifier Smart",
    "Vacuum Robot Pro",
    "LED Desk Lamp",
    "Throw Pillows Set",
    "Kitchen Knife Set",
    "Bath Towels Premium",
    "Wall Clock Modern",
    "Plant Pot Ceramic",
    "Storage Baskets",
    "Candle Set Aromatherapy",
    "Picture Frame Wood",
  ],
};

const descriptions = {
  Electronics:
    "High-quality electronic device with latest technology and premium build quality. Features advanced functionality and long-lasting performance.",
  Clothing:
    "Comfortable and stylish clothing item made from premium materials. Perfect for any occasion with modern design and excellent fit.",
  Books:
    "Comprehensive guide with expert insights and practical examples. Essential reading for anyone interested in the subject.",
  Home: "Essential home item that combines functionality with elegant design. Quality craftsmanship for everyday use.",
};

const specs = {
  Electronics: {
    Brand: "TechPro",
    Warranty: "2 years",
    Color: "Black",
    Weight: "500g",
  },
  Clothing: {
    Material: "Premium Cotton",
    Size: "M",
    Care: "Machine Washable",
    Origin: "Made in EU",
  },
  Books: {
    Author: "Expert Author",
    Pages: "350",
    Publisher: "Pro Publishing",
    Language: "English",
  },
  Home: {
    Material: "High Quality",
    Dimensions: "30x20x15 cm",
    Color: "Natural",
    Care: "Easy Clean",
  },
};

const generateProducts = (): Product[] => {
  const products: Product[] = [];
  let id = 1;

  // Fixed seed values for consistent hydration (deterministic generation)
  const prices = [
    499, 89, 1299, 349, 129, 899, 649, 45, 179, 99, 149, 279, 25, 79, 199, 149,
    189, 65, 149, 249, 159, 189, 29, 22, 399, 89, 129, 599, 25, 18, 159, 249,
    89, 149, 399, 29, 299, 199, 139, 89, 199, 49, 35, 149, 79, 39, 25, 45,
  ];
  const ratings = [
    4.5, 4.2, 4.8, 4.3, 4.6, 4.7, 4.4, 4.1, 4.5, 4.3, 4.2, 4.4, 4.3, 4.6, 4.8,
    4.4, 4.2, 4.5, 4.7, 4.3, 4.1, 4.6, 4.4, 4.5, 4.2, 4.8, 4.3, 4.4, 4.6, 4.7,
    4.2, 4.5, 4.3, 4.4, 4.6, 4.5, 4.1, 4.7, 4.4, 4.8, 4.3, 4.2, 4.5, 4.6, 4.4,
    4.3, 4.7, 4.5,
  ];
  const reviewCounts = [
    234, 156, 423, 189, 267, 345, 198, 123, 289, 167, 201, 178, 145, 312, 456,
    198, 234, 176, 398, 223, 167, 289, 198, 234, 312, 445, 198, 267, 345, 423,
    198, 289, 234, 267, 389, 234, 156, 398, 234, 498, 223, 178, 267, 334, 245,
    189, 356, 278,
  ];
  const inStockFlags = [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
  ];
  const daysAgoValues = [
    5, 12, 3, 25, 8, 15, 34, 67, 89, 23, 45, 78, 12, 34, 56, 78, 90, 23, 45, 67,
    89, 12, 34, 56, 78, 90, 23, 45, 67, 89, 12, 34, 56, 78, 90, 23, 45, 67, 89,
    12, 34, 56, 78, 90, 23, 45, 67, 89,
  ];

  let productIndex = 0;

  categories.forEach((category) => {
    const names = productNames[category];
    names.forEach((name) => {
      const createdAt = new Date("2026-02-13");
      createdAt.setDate(createdAt.getDate() - daysAgoValues[productIndex]);

      products.push({
        id: id++,
        name,
        category,
        price: prices[productIndex],
        rating: ratings[productIndex],
        reviewsCount: reviewCounts[productIndex],
        inStock: inStockFlags[productIndex],
        description: descriptions[category],
        image: `https://placehold.co/600x400/${
          category === "Electronics"
            ? "3b82f6"
            : category === "Clothing"
              ? "ec4899"
              : category === "Books"
                ? "f59e0b"
                : "10b981"
        }/ffffff?text=${encodeURIComponent(name)}`,
        specs: specs[category],
        createdAt,
      });

      productIndex++;
    });
  });

  return products;
};

export const mockProducts = generateProducts();
