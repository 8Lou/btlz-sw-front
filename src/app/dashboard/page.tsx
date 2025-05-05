import products from '@/mocks/rnp-products.json';

export default function RNPTable() {
    return (
        <div className="p-4 overflow-x-auto">
            <h2 className="text-2xl font-semibold mb-4">📊 Рука на пульсе (РНП) / Панель управления</h2>

            <table className="min-w-[1200px] w-full border-collapse text-sm">
                <thead className="bg-gray-100 text-gray-700">
                <tr>
                    <th className="p-2 text-left">Фото</th>
                    <th className="p-2 text-left">Карточка</th>
                    <th className="p-2 text-left">Локализация</th>
                    <th className="p-2 text-left">KPI</th>
                    <th className="p-2 text-left">Заказы</th>
                    <th className="p-2 text-left">Выкупы</th>
                    <th className="p-2 text-left">ДРР</th>
                    <th className="p-2 text-left">Прибыль</th>
                    <th className="p-2 text-left">График</th>
                </tr>
                </thead>
                <tbody className="text-gray-800">
                {products.map((p, i) => (
                    <tr key={i} className="border-b hover:bg-gray-50 transition">
                        <td className="p-2">
                            <img
                                src={p.image}
                                alt={p.name}
                                width={60}
                                height={80}
                                className="rounded-md object-cover"
                            />
                        </td>
                        <td className="p-2">
                            <div className="font-medium">{p.id}</div>
                            <div className="text-gray-500 text-xs">{p.name}</div>
                        </td>
                        <td className="p-2 text-red-500 font-semibold">{p.localization}</td>
                        <td className="p-2 text-green-600 font-semibold">{p.kpi}</td>
                        <td className="p-2">{p.orders}</td>
                        <td className="p-2">{p.redemptions}</td>
                        <td className="p-2 text-red-500">{p.drr}</td>
                        <td className="p-2 text-green-600">{p.profit}</td>
                        <td className="p-2 italic text-gray-400">{p.chart}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
