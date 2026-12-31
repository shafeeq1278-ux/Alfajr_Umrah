import type { Metadata } from "next";
import { PackageList } from "@/components/packages";

export const metadata: Metadata = { title: "Packages" };

export default function Packages() {
  return (
    <>
      <div className="dark stars"><div className="wrap pagehead">
        <h1>Umrah packages</h1>
        <p className="lead">See where you will stay, how you will travel and what is taken care of in each package.</p>
      </div></div>
      <div className="sky"><div className="wrap band"><PackageList /></div></div>
    </>
  );
}
