import CatalogSlugPage from "@/components/catalog/CatalogSlugPage";

export default async function OptionalCatalog({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  return <CatalogSlugPage slug={slug} mode="optional" />;
}
