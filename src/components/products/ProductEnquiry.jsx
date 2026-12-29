import Button from "../common/Button";
import { useSiteContent } from "../../context/SiteContentContext";

export default function ProductEnquiry({ product }) {
  const { content } = useSiteContent();
  const cleanWa = String(content.contactInfo?.whatsapp || "").replace(/\D+/g, "");

  const waLink = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        product.enquiry?.message ||
          `Hello Star Marketing, I am interested in learning more about ${product.name}. Please share the available details.`
      )}`
    : null;

  return (
    <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center" }}>
      <Button to={`/contact?product=${encodeURIComponent(product.name)}`} arrow="↗">
        Enquire Now
      </Button>
      {waLink ? (
        <Button href={waLink} arrow="↗" className="ds-btn--whatsapp">
          Connect on WhatsApp
        </Button>
      ) : null}
    </div>
  );
}
