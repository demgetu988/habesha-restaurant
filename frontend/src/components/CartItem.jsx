import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e5e7eb', padding: '1rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <img src={item.image} alt={item.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '4px' }} />
        <div>
          <h4 style={{ fontWeight: '600' }}>{item.name}</h4>
          <p style={{ color: '#4b5563' }}>${item.price}</p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button onClick={() => updateQuantity(item._id, item.qty - 1)} style={{ padding: '0.25rem 0.5rem', border: '1px solid #d1d5db', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>−</button>
        <span>{item.qty}</span>
        <button onClick={() => updateQuantity(item._id, item.qty + 1)} style={{ padding: '0.25rem 0.5rem', border: '1px solid #d1d5db', background: 'white', borderRadius: '4px', cursor: 'pointer' }}>+</button>
        <button onClick={() => removeFromCart(item._id)} style={{ color: '#dc2626', marginLeft: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>Remove</button>
      </div>
    </div>
  );
};

export default CartItem;