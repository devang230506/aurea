import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-ink text-white py-12 border-t border-line mt-auto">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-8">
          <div className="col-span-2 md:col-span-1">
            <span className="font-serif text-xl font-medium tracking-tight">AUREA</span>
            <p className="mt-3 text-sm text-white/60 leading-relaxed">
              Certified diamonds. Bespoke rings. Lifetime warranty.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase mb-3">Shop</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link href="/diamonds" className="hover:text-gold transition-colors">
                  Diamonds
                </Link>
              </li>
              <li>
                <Link href="/design-lab" className="hover:text-gold transition-colors">
                  Design Lab
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-gold transition-colors">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-xs uppercase mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <Link href="/diamonds" className="hover:text-gold transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link href="/diamonds" className="hover:text-gold transition-colors">
                  30-Day Returns
                </Link>
              </li>
              <li>
                <Link href="/diamonds" className="hover:text-gold transition-colors">
                  Certification
                </Link>
              </li>
              <li>
                <Link href="/diamonds" className="hover:text-gold transition-colors">
                  Lifetime Warranty
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-sm text-white/50">
          <p>© 2026 AUREA. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
