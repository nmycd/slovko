import type { Metadata } from "next";
import { ResourceList } from "@/components/resource-list";

export const metadata: Metadata = { title: "Resources", alternates: { canonical: "/learn/resources" } };

export default function ResourcesPage() {
  return <ResourceList />;
}
