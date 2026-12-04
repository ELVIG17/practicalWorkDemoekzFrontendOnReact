import { useMemo } from "react";
import { enrichProduct } from "../utils/catalogLogic";
import ProductCard from "../components/ProductCard";

export default function CatalogPage({
  products, categories, orders, user,
  search, setSearch, categoryId, setCategoryId, sortBy, setSortBy,
  onSelectProduct,
}) {
  const enrichedProducts = useMemo(
    () => products.map((p) => enrichProduct(p, categories, orders)),
    [products, categories, orders]
  );

  const visibleProducts = useMemo(() => {
    let result = [...enrichedProducts];

    if (categoryId && categoryId !== "all") {
      result = result.filter((p) => String(p.category_id) === String(categoryId));
    }

    const query = search.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (p) => p.name.toLowerCase().includes(query) || p.description.toLowerCase().includes(query)
      );
    }

    if (sortBy === "price_asc") {
      result.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sortBy === "price_desc") {
      result.sort((a, b) => b.discountedPrice - a.discountedPrice);
    }

    return result;
  }, [enrichedProducts, categoryId, search, sortBy]);

  return (
    <div>
      <div className="page-bar">
        <h1>Каталог товаров</h1>
      </div>

      {user && (
        <div className="filters-bar">
          <input
            className="input"
            placeholder="Поиск по названию и описанию..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="all">Все категории</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Сортировка по цене</option>
            <option value="price_asc">По возрастанию</option>
            <option value="price_desc">По убыванию</option>
          </select>
        </div>
      )}

      <div className="catalog-list">
        {visibleProducts.length === 0 ? (
          <div className="panel">Товары не найдены</div>
        ) : (
          visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
          ))
        )}
      </div>
    </div>
  );
}