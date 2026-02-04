import { Facebook, Twitter, Instagram, Youtube, Smartphone } from "lucide-react";

const Footer = () => {
  const footerLinks = {
    "Movies By Genre": ["Action", "Comedy", "Drama", "Horror", "Romance", "Thriller"],
    "Movies By Language": ["Hindi", "English", "Telugu", "Tamil", "Kannada", "Malayalam"],
    Help: ["About Us", "Contact Us", "FAQs", "Terms & Conditions", "Privacy Policy"],
  };

  const socialLinks = [
    { icon: Facebook, href: "#" },
    { icon: Twitter, href: "#" },
    { icon: Instagram, href: "#" },
    { icon: Youtube, href: "#" },
  ];

  return (
    <footer className="bg-card border-t border-border mt-12">
      <div className="container mx-auto px-4 py-12">
        {/* App Download Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-border">
          <div className="text-center md:text-left">
            <h3 className="text-lg font-semibold mb-2">Get the BookMyShow App</h3>
            <p className="text-sm text-muted-foreground">
              Book tickets faster with our mobile app
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
              <Smartphone className="h-5 w-5" />
              <div className="text-left">
                <p className="text-[10px] text-muted-foreground">Download on</p>
                <p className="text-sm font-medium">App Store</p>
              </div>
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
              <Smartphone className="h-5 w-5" />
              <div className="text-left">
                <p className="text-[10px] text-muted-foreground">Get it on</p>
                <p className="text-sm font-medium">Google Play</p>
              </div>
            </button>
          </div>
        </div>

        {/* Links Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-semibold mb-4 text-sm">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Social Links */}
          <div>
            <h4 className="font-semibold mb-4 text-sm">Follow Us</h4>
            <div className="flex gap-3">
              {socialLinks.map(({ icon: Icon, href }) => (
                <a
                  key={href}
                  href={href}
                  className="p-2 rounded-full bg-secondary hover:bg-primary hover:text-primary-foreground transition-all"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-8 border-t border-border text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-xl font-bold text-primary">book</span>
            <span className="text-xl font-bold text-foreground">my</span>
            <span className="text-xl font-bold text-primary">show</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 BookMyShow. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
