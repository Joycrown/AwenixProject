import { useEffect, useState } from "react";
import SectionHead from "../../../components/sectionHead";
import ProductCard from "../../../components/productCard";
import { useAuthContext } from "../../../utils/authContext";
import { Link } from "react-router-dom";
import { fetchProducts, fetchServices } from "../../../utils/catalog";
import { productProps } from "../../../utils/interface";

function ProductSection() {
  const { user } = useAuthContext();
  const [products, setProducts] = useState<productProps[]>([]);
  const [status, setStatus] = useState("Loading products...");

  useEffect(() => {
    fetchProducts(user.accessToken)
      .then((products) => {
        setProducts(products);
        setStatus("No products available");
        // Ready for the cart, so its total includes milling straight away
        fetchServices(user.accessToken).catch(console.error);
      })
      .catch((err) => {
        console.error(err);
        setStatus("We couldn't load the products. Check your internet connection.");
      });
  }, [user]);

  return (
    <section id="products" className="space-y-4">
      <SectionHead name="our products" position="left" />
      <h3 className="font-medium">Explore Our Products</h3>
      {products.length >= 1 ? (
        <div className="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="text-center">{status}</p>
      )}

      <Link
        to="/account/products?q="
        className="py-3 px-6 bg-default-500 text-white mx-auto w-fit rounded block capitalize cursor-pointer"
      >
        View all products
      </Link>
    </section>
  );
}

export default ProductSection;
