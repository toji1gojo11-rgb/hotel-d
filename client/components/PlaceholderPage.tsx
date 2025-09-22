import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import SubNavigation from "./SubNavigation";
import Footer from "./Footer";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export default function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-hotel-cream">
      <Header onMenuToggle={handleMenuToggle} isMenuOpen={isSidebarOpen} />
      <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />
      <SubNavigation />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-6xl font-bold text-hotel-dark mb-8">
              {title}
            </h1>
            <p className="text-xl text-hotel-dark opacity-80 mb-12">
              {description}
            </p>
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <p className="text-hotel-dark mb-6">
                Cette page est en cours de développement. Contactez-nous pour plus d'informations ou continuez à naviguer sur notre site.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => window.history.back()}
                  className="px-6 py-3 bg-hotel-gold text-white rounded-md hover:bg-opacity-90 transition-colors"
                >
                  Retour
                </button>
                <a 
                  href="/"
                  className="px-6 py-3 bg-hotel-dark text-white rounded-md hover:bg-opacity-90 transition-colors"
                >
                  Accueil
                </a>
                <a 
                  href="#contact"
                  className="px-6 py-3 border border-hotel-gold text-hotel-gold rounded-md hover:bg-hotel-gold hover:text-white transition-colors"
                >
                  Contact
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
