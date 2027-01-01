'use client';

import { FileCode2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EditorTabItem } from '@/types';

interface TabBarProps {
	tabs: readonly EditorTabItem[];
	activeTabId: string | null;
	onSelectTab: (tabId: string) => void;
	onCloseTab: (tabId: string) => void;
	emptyLabel?: string;
}

export function TabBar({ tabs, activeTabId, onSelectTab, onCloseTab, emptyLabel = 'No files open' }: TabBarProps) {
	if (tabs.length === 0) {
		return (
			<div className="flex h-10 items-center border-b border-border bg-secondary px-3 text-xs text-muted-foreground">
				{emptyLabel}
			</div>
		);
	}

	return (
		<div
			role="tablist"
			aria-label="Open files"
			className="flex h-10 items-end gap-1 overflow-x-auto border-b border-border bg-secondary px-2 pt-1.5"
		>
			{tabs.map((tab) => {
				const isActive = tab.id === activeTabId;
				return (
					<div
						key={tab.id}
						role="tab"
						aria-selected={isActive}
						className={cn(
							'group flex h-8 shrink-0 items-center gap-2 rounded-t-lg border border-b-0 border-border px-3 text-xs transition-colors',
							isActive
								? 'bg-[#A8C5A5] font-semibold text-[#141414]'
								: 'bg-card text-muted-foreground hover:bg-background hover:text-foreground',
						)}
					>
						<button
							type="button"
							onClick={() => onSelectTab(tab.id)}
							className="flex items-center gap-1.5 outline-none"
						>
							<FileCode2 className="size-3.5 shrink-0" />
							<span>{tab.label}</span>
						</button>
						<button
							type="button"
							onClick={(e) => {
								e.stopPropagation();
								onCloseTab(tab.id);
							}}
							aria-label={`Close ${tab.label}`}
							className={cn(
								'rounded p-0.5 transition-colors',
								isActive
									? 'text-[#141414] hover:bg-[#8FB58C]'
									: 'text-muted-foreground hover:bg-secondary hover:text-foreground',
							)}
						>
							<X className="size-3" />
						</button>
					</div>
				);
			})}
		</div>
	);
}
