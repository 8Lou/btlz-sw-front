interface SpinnerProps {
    size: string;
    color: string;
}

export default function Spinner({size, color}:SpinnerProps) {
    return (
        <div className="flex justify-center items-center">
            <div className={`w-${size} h-${size} border-4 border-${color} border-t-transparent rounded-full animate-spin`} />
        </div>
    );
}
