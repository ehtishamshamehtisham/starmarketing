import Button from "../common/Button";
import siteConfig from "../../data/siteConfig.json";

export default function ProductEnquiry({ product }) {
  const confirmedWhatsapp =
    siteConfig.contact.verified && siteConfig.contact.whatsapp
      ? siteConfig.contact.whatsapp
      : null;

  const waLink = confirmedWhatsapp
    ? `https://wa.me/${confirmedWhatsapp}?text=${encodeURIComponent(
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
        <Button href={waLink} arrow="↗">
          Connect on WhatsApp
        </Button>
      ) : null}
    </div>
  );
}

