import { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact CinemaHub – Get in Touch",
  description: "Have questions about CinemaHub? Send us your feedback, suggestions, or report issues. We'd love to hear from you.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 pt-24 pb-12 max-w-2xl text-left">
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Contact Us</h1>
      <p className="text-muted-foreground leading-relaxed mb-8">
        If you have any questions, suggestions, or feedback, please contact us using the form below.
      </p>

      <ContactClient />
    </div>
  );
}
