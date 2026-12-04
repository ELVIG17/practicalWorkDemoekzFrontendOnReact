import { useState } from "react";
import { enrichProduct } from "../utils/catalogLogic";

export default function ProductDetailPage({ product, categories, orders, onBack, onAddToDraft }) {
  if (!product) return <div className="panel">Товар не найден</div>;

  const enriched = enrichProduct(product, categories, orders);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");

  const selectedVariant = enriched.variants.find((v) => v.id === selectedVariantId);

  const handleQuantityChange = (e) => {
    const raw = e.target.value;
    if (!/^\d*$/.test(raw)) {
      setError("Введите целое положительное число.");
      return;
    }
    const num = Number(raw);
    if (selectedVariant && num > selectedVariant.quantity) {
      setError(`Доступно не более ${selectedVariant.quantity} шт.`);
    } else if (num === 0) {
      setError("Количество должно быть больше 0.");
    } else {
      setError("");
    }
    setQuantity(raw);
  };

  const handleAddToDraft = () => {
    if (!selectedVariant) {
      setError("Выберите размер/параметр.");
      return;
    }
    const num = Number(quantity);
    if (num <= 0 || num > selectedVariant.quantity) {
      setError("Некорректное количество.");
      return;
    }

    onAddToDraft({
      variant_id: selectedVariant.id,
      product_id: enriched.id,
      product_name: enriched.name,
      manufacturer_name: enriched.manufacturer_name,
      size: selectedVariant.size,
      quantity: num,
      unit_price: enriched.discountedPrice,
    });
  };

  const imgSrc = enriched.image ? enriched.image : "/picture.png";
  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = "/picture.png";
  };

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Карточка товара</h1>
        <button type="button" className="btn" onClick={onBack}>← Назад</button>
      </div>

      <div className="detail-grid">
        <img className="detail-image" src={imgSrc} alt={enriched.name} onError={handleImageError} />
        <div>
          <h2 className="product-title">{enriched.manufacturer_name} | {enriched.name}</h2>
          <p className="product-meta">Категория: {enriched.categoryName}</p>
          <p className="product-meta">Состав: {enriched.composition}</p>
          <p className="product-meta">Описание: {enriched.description}</p>
          
          <div className="product-price-col" style={{ alignItems: "flex-start", marginBottom: 16 }}>
            {enriched.discountPercent > 0 && (
              <>
                <span className="price-old">{enriched.base_price} ₽</span>
                <span className="discount-badge">Скидка −{enriched.discountPercent}%</span>
              </>
            )}
            <span className="price-current">{enriched.discountedPrice} ₽</span>
          </div>

          <div>
            <strong>Доступные варианты:</strong>
            <div className="size-buttons">
              {enriched.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className={`size-btn ${selectedVariantId === v.id ? "active" : ""}`}
                  disabled={v.quantity === 0}
                  onClick={() => { setSelectedVariantId(v.id); setQuantity(1); setError(""); }}
                >
                  {v.size} ({v.quantity} шт.)
                </button>
              ))}
            </div>
          </div>

          {selectedVariant && (
            <div style={{ marginTop: 16 }}>
              <label>
                <strong>Количество:</strong>
                <input type="text" className="input" style={{ width: 80, marginLeft: 8 }} value={quantity} onChange={handleQuantityChange} />
              </label>
              {error && <div className="field-hint" style={{ color: "var(--danger)" }}>{error}</div>}
              
              <button type="button" className="btn btn-primary" style={{ marginTop: 16 }} onClick={handleAddToDraft} disabled={!!error || !quantity}>
                Добавить в заказ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}