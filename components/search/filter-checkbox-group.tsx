import { cn } from '@/lib/utils';

type FilterOption<T extends string | number> = {
	value: T;
	label: string;
};

type FilterCheckboxGroupProps<T extends string | number> = {
	id: string;
	label: string;
	options: readonly FilterOption<T>[];
	selected: readonly T[];
	onToggle: (value: T) => void;
	className?: string;
};

export function FilterCheckboxGroup<T extends string | number>({
	id,
	label,
	options,
	selected,
	onToggle,
	className,
}: FilterCheckboxGroupProps<T>) {
	return (
		<fieldset className={cn('space-y-2', className)}>
			<legend className="text-sm font-medium">{label}</legend>
			<div className="flex flex-wrap gap-2">
				{options.map((option) => {
					const checked = selected.includes(option.value);
					const optionId = `${id}-${String(option.value)}`;

					return (
						<label
							key={optionId}
							htmlFor={optionId}
							className={cn(
								'inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors',
								checked
									? 'border-primary bg-primary/10 text-foreground'
									: 'border-border bg-input/20 text-muted-foreground hover:bg-input/40 hover:text-foreground',
							)}
						>
							<input
								id={optionId}
								type="checkbox"
								className="size-3.5 accent-primary"
								checked={checked}
								onChange={() => onToggle(option.value)}
							/>
							<span>{option.label}</span>
						</label>
					);
				})}
			</div>
		</fieldset>
	);
}
