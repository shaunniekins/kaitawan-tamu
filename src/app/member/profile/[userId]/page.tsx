import SellerProfile from "@/components/member/SellerProfile";

// Enable dynamic params for runtime generation
export const dynamicParams = true;

// Generate static params for common user IDs
export async function generateStaticParams() {
  // Generate some common user IDs - you can expand this list
  const paths = [];
  for (let i = 1; i <= 50; i++) {
    paths.push({ userId: i.toString() });
  }
  return paths;
}

export default function SellerProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  return <SellerProfile user_id={params.userId} />;
}
