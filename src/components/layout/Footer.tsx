import Link from "next/link";
import Monogram from "@/components/Monogram";
import ProfileLinks from "@/components/ProfileLinks";

export default function Footer() {
  return (
    <footer className="night">
      <div className="section foot">
        <Link href="/" className="brand" aria-label="Arijit Samal, home">
          <Monogram />
        </Link>
        <ProfileLinks />
        <p className="small">© {new Date().getFullYear()} Arijit Samal. All rights reserved.</p>
      </div>
    </footer>
  );
}
