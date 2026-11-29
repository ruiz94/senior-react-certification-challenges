// Problem.tsx - React Compiler Bailout Example

import { useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_CART, type CartItem } from "./data";

// Global mutable variable (causes compiler bail out)
let totalCost = 0;

export function Problem() {
  // Mutable ref that is read during render (bad)
  const renderCount = useRef(0);

  useEffect(() => {
    renderCount.current++;

    // Side‑effect in render (bad)
    console.log("Render count", renderCount.current);

    return () => {
      renderCount.current = 0;
    }
  })

  // State holds cart items
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);

  // Mutate global variable during render (bad)
  totalCost = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  const addItem = () => {
    // Directly mutating state (bad)
    const newItem: CartItem = { id: Date.now().toLocaleString(), name: "New Item", price: 9.99, quantity: 1, category: 'Books' };
    setCart(prevCart => [...prevCart, newItem]);
  };

  return (
    <div style={{ padding: "1rem", border: "1px solid #ccc" }}>
      <h2>Shopping Cart (Problem)</h2>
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
