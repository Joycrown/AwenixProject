// Product.tsx
import { useEffect, useState } from "react";
import ProductCard from "../../../components/productCard";
import { useAuthContext } from "../../../utils/authContext";
import { Link, useSearchParams } from "react-router-dom";
import SearchForm from "../../../components/searchForm";
import { fetchProducts } from "../../../utils/catalog";
import { productProps } from "../../../utils/interface";
import { chicks } from "../../../assets";

function Product() {
  const { user } = useAuthContext();
  const [products, setProducts] = useState<productProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";

  // Searching filters the list already on the phone, so results show at once
  const results = products.filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setLoading(true);
    setFailed(false);
    fetchProducts(user.accessToken)
      .then(setProducts)
      .catch((err) => {
        console.error(err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    window.scrollTo({ top: 400, behavior: "smooth" });
  }, [query]);

  return (
    <section className="max-w-[1200px] w-[95%] mx-auto space-y-8 pt-8 pb-16">
      <div className="relative bg-default-500 rounded-xl min-h-[300px] md:min-h-[400px] flex items-stretch text-white overflow-hidden">
        <div className="flex flex-col max-md:gap-8 p-6 md:p-12 w-full capitalize relative z-10">
          <p className="text-sm font-medium">Awenix Nigeria Ltd</p>
          <h1 className="text-4xl md:text-5xl my-auto font-semibold">
            Customize your feed percentage
          </h1>
          <Link
            to="/account/home#categories"
            className="py-3 px-6 border-2 border-white w-fit flex items-center gap-2 rounded-lg hover:bg-white hover:text-default-500 transition-colors duration-200"
          >
            Explore Products
          </Link>
        </div>
        <div className="relative w-full flex items-end max-md:hidden">
          <img 
            src={chicks} 
            alt="Customize your feed percentage" 
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      <div className="space-y-8" id="products">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-semibold">
            {query ? `Results for "${query}"` : "Our Products"}
          </h2>
          {query && (
            <Link
              to="/account/products"
              replace
              className="text-default-500 hover:text-default-700 font-medium"
            >
              Clear search
            </Link>
          )}
        </div>
        <SearchForm className="sm:hidden" />

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-default-500 border-t-transparent" />
          </div>
        ) : results.length >= 1 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 space-y-4">
            <div className="text-6xl">😕</div>
            <p className="text-xl text-default-500">
              {failed
                ? "We couldn't load the products. Check your internet connection."
                : `No products found${query && ` for "${query}"`}`}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Product;