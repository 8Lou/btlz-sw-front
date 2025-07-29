export default function Footer() {
    return (
        <footer className="fixed bottom-0 z-[-1] shadow-top w-full bg-gray-50 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
                © {new Date().getFullYear()} 10X — CRM система для маркетплейсов
            </div>
        </footer>
    );
}
