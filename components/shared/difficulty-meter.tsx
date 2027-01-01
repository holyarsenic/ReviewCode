import { cn } from '@/lib/utils';

interface DifficultyMeterProps {
	value: number;
	max?: number;
	showLabel?: boolean;
	className?: string;
}

const BAR_HEIGHT_CLASSES = ['h-2.5', 'h-3', 'h-3.5', 'h-4', 'h-4.5'] as const;

export function DifficultyMeter({ value, max = 5, showLabel = false, className }: DifficultyMeterProps) {
	const activeColor = value <= 2 ? 'bg-[#A8C5A5]' : value === 3 ? 'bg-[#F5B971]' : 'bg-[#EF7777]';
	const label = value <= 2 ? 'Easy' : value === 3 ? 'Medium' : 'Hard';

	return (
		<div
			className={cn('inline-flex items-center gap-2', className)}
			aria-label={`Difficulty ${label} (${value} out of ${max})`}
			title={`Difficulty: ${label} (${value}/${max})`}
		>
			<div className="inline-flex items-end gap-1">
				{Array.from({ length: max }, (_, index) => {
					const isFilled = index < value;
					const heightClass = BAR_HEIGHT_CLASSES[index] ?? 'h-4.5';
					return (
						<span
							key={index}
							className={cn(
								'w-1.5 rounded-xs transition-colors',
								heightClass,
								isFilled ? activeColor : 'bg-[#D1D5DB] dark:bg-[#3D3D3D]',
							)}
						/>
					);
				})}
			</div>
			{showLabel && <span className="text-xs font-semibold text-foreground">{label}</span>}
		</div>
	);
}
