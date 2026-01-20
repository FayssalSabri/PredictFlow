import Link from 'next/link';
import { BarChart3, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-secondary-200 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2.5 group mb-4">
                            <div className="w-9 h-9 rounded-xl bg-secondary-900 flex items-center justify-center shadow-lg shadow-black/10 group-hover:scale-110 transition-transform">
                                <span className="text-white font-bold text-lg font-display">P</span>
                            </div>
                            <span className="text-xl font-display font-bold text-secondary-900 tracking-tight">PredictFlow</span>
                        </Link>
                        <p className="text-secondary-500 text-sm leading-relaxed max-w-xs">
                            Plateforme de maintenance prédictive de nouvelle génération optimisée par l'IA.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-secondary-900 uppercase tracking-widest mb-4">Produit</h4>
                        <ul className="space-y-2">
                            <li><Link href="/dashboard" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">Dashboard</Link></li>
                            <li><Link href="/predictions" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">Intelligence IA</Link></li>
                            <li><Link href="/equipment" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">Parc Actifs</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-secondary-900 uppercase tracking-widest mb-4">Compagnie</h4>
                        <ul className="space-y-2">
                            <li><Link href="/about" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">À propos</Link></li>
                            <li><Link href="/pricing" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">Tarifs</Link></li>
                            <li><Link href="/contact" className="text-sm text-secondary-500 hover:text-primary-600 transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-bold text-secondary-900 uppercase tracking-widest mb-4">Social</h4>
                        <div className="flex gap-4">
                            <Link href="#" className="p-2 bg-secondary-50 rounded-lg text-secondary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"><Twitter className="w-4 h-4" /></Link>
                            <Link href="#" className="p-2 bg-secondary-50 rounded-lg text-secondary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"><Linkedin className="w-4 h-4" /></Link>
                            <Link href="#" className="p-2 bg-secondary-50 rounded-lg text-secondary-400 hover:text-primary-600 hover:bg-primary-50 transition-all"><Github className="w-4 h-4" /></Link>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-secondary-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-secondary-400">
                        &copy; {new Date().getFullYear()} PredictFlow Inc. Tous droits réservés.
                    </p>
                    <div className="flex gap-6">
                        <Link href="#" className="text-xs text-secondary-400 hover:text-secondary-600">Confidentialité</Link>
                        <Link href="#" className="text-xs text-secondary-400 hover:text-secondary-600">Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
