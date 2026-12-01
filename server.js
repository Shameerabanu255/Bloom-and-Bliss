const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  { id: 1, name: "Blush Garden", category: "Birthday", price: 68, description: "Peonies, garden roses & seasonal blooms", image: "photo-1490750967868-88aa4486c946", badge: "Bestseller", color: "pink" },
  { id: 2, name: "Sunday in Provence", category: "Birthday", price: 56, description: "Butter-yellow roses & fragrant chamomile", image: "photo-1525310072745-f49212b5ac6d", badge: "", color: "yellow" },
  { id: 3, name: "The Love Note", category: "Anniversary", price: 84, description: "Velvety red roses, gathered with love", image: "photo-1518895949257-7621c3c786d7", badge: "Loved", color: "red" },
  { id: 4, name: "Petal Poetry", category: "Anniversary", price: 72, description: "Romantic ranunculus in soft pink hues", image: "photo-1520763185298-1b434c919102", badge: "", color: "pink" },
  { id: 5, name: "White Reverie", category: "Wedding", price: 96, description: "Ivory roses, lisianthus & delicate greens", image: "photo-1523438885200-e635ba2c371e", badge: "Premium", color: "white" },
  { id: 6, name: "Ever After", category: "Wedding", price: 88, description: "Airy white blooms with garden-fresh foliage", image: "photo-1507504031003-b417219a0fde", badge: "", color: "white" },
  { id: 7, name: "Kiss & Tell", category: "Valentine's Day", price: 78, description: "A dozen roses, wrapped in blush tissue", image: "photo-1455659817273-f96807779a8a", badge: "Bestseller", color: "red" },
  { id: 8, name: "Sweetheart Peonies", category: "Valentine's Day", price: 92, description: "Cloud-soft peonies and pretty pink roses", image: "photo-1561181286-d3fee7d55364", badge: "", color: "pink" },
  { id: 9, name: "Just Because", category: "Just Because", price: 62, description: "A joyful mix of whatever's lovely today", image: "photo-1494972308805-463bc619d34e", badge: "Fresh pick", color: "mixed" },
  { id: 10, name: "Daisy Days", category: "Just Because", price: 48, description: "Happy daisies with a little wildflower charm", image: "photo-1563241527-3004b7be0ffd", badge: "", color: "white" },
  { id: 11, name: "Golden Hour", category: "Thank You", price: 64, description: "Sunlit lilies, roses & golden seasonal stems", image: "photo-1508610048659-a06b669e3321", badge: "", color: "yellow" },
  { id: 12, name: "Kindness in Bloom", category: "Thank You", price: 58, description: "Cheerful peach roses and soft greenery", image: "photo-1501004318641-b39e6451bec6", badge: "Thoughtful", color: "peach" },
  { id: 13, name: "Meadow Muse", category: "Birthday", price: 74, description: "Loose, lovely wildflowers in painterly shades", image: "photo-1508610048659-a06b669e3321", badge: "", color: "mixed" },
  { id: 14, name: "Blush Hour", category: "Anniversary", price: 82, description: "Garden roses with a soft, romantic finish", image: "photo-1494625927555-6ec4433b1571", badge: "", color: "pink" },
  { id: 15, name: "Little Sunshine", category: "Get Well", price: 54, description: "Bright yellow blooms to lift their day", image: "photo-1501004318641-b39e6451bec6", badge: "", color: "yellow" },
  { id: 16, name: "Peaceful Wishes", category: "Sympathy", price: 76, description: "Gentle white flowers with graceful greenery", image: "photo-1526047932273-341f2a7631f9", badge: "", color: "white" }
];

const orders = [];

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/orders", (req, res) => {
  const { customer, delivery, items } = req.body || {};
  if (!customer || !delivery || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Please add flowers and complete the delivery details." });
  }
  const requiredCustomerFields = ["name", "email", "phone"];
  const requiredDeliveryFields = ["address", "city", "postalCode", "date"];
  if (
    requiredCustomerFields.some((field) => typeof customer[field] !== "string" || !customer[field].trim()) ||
    requiredDeliveryFields.some((field) => typeof delivery[field] !== "string" || !delivery[field].trim())
  ) {
    return res.status(400).json({ error: "Please complete all required customer and delivery fields." });
  }
  const normalizedItems = [];
  for (const item of items) {
    const product = products.find((entry) => entry.id === Number(item.productId));
    const quantity = Number(item.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return res.status(400).json({ error: "One or more items in your cart are invalid." });
    }
    normalizedItems.push({ productId: product.id, name: product.name, quantity, unitPrice: product.price });
  }
  const order = {
    id: `BB-${Date.now().toString(36).toUpperCase()}`,
    customer: {
      name: customer.name.trim(),
      email: customer.email.trim(),
      phone: customer.phone.trim()
    },
    delivery: {
      ...Object.fromEntries(requiredDeliveryFields.map((field) => [field, delivery[field].trim()])),
      note: typeof delivery.note === "string" ? delivery.note.trim() : ""
    },
    items: normalizedItems,
    total: normalizedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  res.status(201).json({ message: "Your flowers are on their way!", orderId: order.id, order });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Bloom & Bliss is ready at http://localhost:${PORT}`);
});
