import ExploreItem from "@/components/member/ExploreItem";

// Enable dynamic params for runtime generation
export const dynamicParams = true;

// Generate static params for common product IDs
export async function generateStaticParams() {
  // Generate some common product IDs - you can expand this list
  const paths = [];
  for (let i = 1; i <= 100; i++) {
    paths.push({ productID: i.toString() });
  }
  return paths;
}

export default function ProductDetailPage({
  params,
}: {
  params: { productID: string };
}) {
  const itemId = parseInt(params.productID, 10);

  if (isNaN(itemId)) {
    return <div>Item not found</div>;
  }

  return <ExploreItem item_id={itemId} />;
}
