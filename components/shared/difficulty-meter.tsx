import { cn } from '@/lib/utils';

interface DifficultyMeterProps {
	value: number;
	max?: number;
	className?: string;
}

export function DifficultyMeter({ value, max = 5, className }: DifficultyMeterProps) {
	const label = value <= 2 ? 'Easy' : value === 3 ? 'Medium' : 'Hard';
	const colorClass =
		value <= 2
			? 'bg-[#A8C5A5] text-[#141414]'
			: value === 3
				? 'bg-[#F5B971] text-[#141414]'
				: 'bg-[#EF7777] text-[#141414]';

	return (
		<span
			className={cn(
				'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold',
				colorClass,
				className,
			)}
			aria-label={`Difficulty ${label} (${value} out of ${max})`}
			title={`Difficulty: ${label} (${value}/${max})`}
		>
			{label}
		</span>
	);
}
