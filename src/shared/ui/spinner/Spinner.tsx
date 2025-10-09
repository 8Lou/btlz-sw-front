import SpinnerIcon from "../../../../public/images/icons/SpinnerIcon";

interface SpinnerProps {
    size: string;
    color?: string;
}

export default function Spinner({size, color}:SpinnerProps) {
    return (
        <div className="flex justify-center items-center">
            {/*<div className={`w-${size} h-${size} border-4 border-${color} border-t-transparent rounded-full animate-spin`} />*/}
            <SpinnerIcon width={size} height={size} color={color} className="animate-spin"/>
        </div>
    );
}
