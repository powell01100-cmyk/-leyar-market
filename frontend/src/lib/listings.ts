import { useEffect, useState } from "react";
import { sampleListings, type Listing } from "./data";

export function useListings() {
  const [dbListings, setDbListings] = useState<Listing[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchListings = async () => {
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedlistings");
      const data = await res.json();
      if (Array.isArray(data)) {
        setDbListings(data);
        setIsLoaded(true);
      }
    } catch (err) {
      console.error("Failed to fetch listings from SQL Server:", err);
    }
  };

  useEffect(() => {
    fetchListings();
    const onRefresh = () => fetchListings();
    window.addEventListener("listings-updated", onRefresh);
    return () => window.removeEventListener("listings-updated", onRefresh);
  }, []);

  const addListing = async (l: Listing): Promise<void> => {
    try {
      const res = await fetch("https://https://leyar-market-apiabout:sanitizedlistings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(l),
      });

      if (res.ok) {
        await fetchListings();
        return;
      }
    } catch (err) {
      console.error("Failed to save listing to SQL Server:", err);
    }

    setDbListings((prev) => [l, ...prev]);
  };

  const listings = isLoaded ? dbListings : sampleListings;

  return { listings, addListing, refreshListings: fetchListings };
}
