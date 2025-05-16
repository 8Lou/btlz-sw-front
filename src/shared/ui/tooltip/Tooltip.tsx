export const Tooltip = ({ text }: { text: string; }) => (
    <div
        className="break-all whitespace-normal absolute max-h-[200px] min-w-[100px] max-w-[300px] overflow-auto z-50 px-2 py-1 text-xs text-gray-800 border border-gray-200 shadow-xl bg-white rounded opacity-90 pointer-events-none break-words block"
    >
        {text}
    </div>
);
