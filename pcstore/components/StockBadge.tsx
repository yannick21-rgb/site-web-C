export default function StockBadge({
  stock,
  stockMin = 2,
  className = "",
}: {
  stock: number;
  stockMin?: number;
  className?: string;
}) {
  const threshold = stockMin > 0 ? stockMin : 1;
  if (stock <= 0) {
    return <span className={`badge-pill stock-out ${className}`}>Rupture</span>;
  }
  if (stock <= threshold) {
    return (
      <span className={`badge-pill stock-low ${className}`}>
        {stock} en stock · seuil {threshold}
      </span>
    );
  }
  return <span className={`badge-pill stock-ok ${className}`}>{stock} en stock</span>;
}