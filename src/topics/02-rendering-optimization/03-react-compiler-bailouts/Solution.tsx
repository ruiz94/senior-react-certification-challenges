// Solution.tsx - Fixed version with React Compiler directives

import { useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_CART, type CartItem } from "./data";

// @compiler memo
// The component is pure and suitable for compiler memoization.

// Use a ref only for tracking renders (no read during render for UI logic).
export function Solution() {
  const renderCount = useRef(0);
  renderCount.current++;

  // State holds cart items
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);

  // Compute total cost using useMemo (pure calculation, no side‑effects)
  const totalCost = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  // Side‑effect: log render count after render (useEffect runs after paint)
  useEffect(() => {
    console.log("Render count", renderCount.current);
  }, []);

  const addItem = () => {
    // Create a new item immutably
    const newItem: CartItem = {
      id: Date.now().toLocaleString(),
      name: "New Item",
      price: 9.99,
      quantity: 1,
      category: 'Apparel'
    };
    setCart((prev) => [...prev, newItem]);
  };

  return (
    <div style={{ padding: "1rem", border: "1px solid #ccc" }}>
      <h2>Shopping Cart (Solution)</h2>
      <p>Total: ${totalCost.toFixed(2)}</p>
      <ul>
        {cart.map((item) => (
          <li key={item.id}>
            {item.name} – ${item.price} × {item.quantity}
          </li>
        ))}
      </ul>
      <button onClick={addItem}>Add Random Item</button>
    </div>
  );
}
