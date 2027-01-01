'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, FileCode2, Folder, FolderOpen, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { FileTreeNode } from '@/types';

interface FileTreeProps {
	nodes: readonly FileTreeNode[];
	activeId: string | null;
	onSelect: (fileId: string) => void;
	title?: string;
}

export function FileTree({ nodes, activeId, onSelect, title = 'Explorer' }: FileTreeProps) {
	const [collapsed, setCollapsed] = useState(false);

	if (collapsed) {
		return (
			<aside className="flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-lg border border-border bg-card py-2">
				<Button
					variant="ghost"
					size="icon-sm"
					onClick={() => setCollapsed(false)}
					aria-label="Expand file explorer"
					title="Expand file explorer"
					className="border border-border bg-secondary text-foreground hover:bg-muted"
				>
					<PanelLeftOpen className="size-4" />
				</Button>
			</aside>
		);
	}

	return (
		<aside className="flex w-60 shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
			<div className="flex h-10 items-center justify-between border-b border-border bg-secondary px-3">
				<span className="text-xs font-bold uppercase tracking-wider text-foreground">{title}</span>
				<Button
					variant="ghost"
					size="icon-xs"
					onClick={() => setCollapsed(true)}
					aria-label="Collapse file explorer"
					title="Collapse file explorer"
					className="border border-border bg-card text-foreground hover:bg-muted"
				>
					<PanelLeftClose className="size-3.5" />
				</Button>
			</div>
			<div className="flex-1 overflow-y-auto p-2.5">
				<TreeBranch nodes={nodes} depth={0} activeId={activeId} onSelect={onSelect} />
			</div>
		</aside>
	);
}

interface TreeBranchProps {
	nodes: readonly FileTreeNode[];
	depth: number;
	activeId: string | null;
	onSelect: (fileId: string) => void;
}

function TreeBranch({ nodes, depth, activeId, onSelect }: TreeBranchProps) {
	return (
		<ul className="flex flex-col gap-1">
			{nodes.map((node) =>
				node.type === 'folder' ? (
					<FolderRow key={node.path} node={node} depth={depth} activeId={activeId} onSelect={onSelect} />
				) : (
					<li key={node.fileId}>
						<button
							type="button"
							onClick={() => onSelect(node.fileId)}
							style={{ paddingLeft: `${depth * 14 + 10}px` }}
							className={cn(
								'flex w-full items-center gap-2 rounded-md py-1.5 pr-2.5 text-left text-xs transition-colors',
								activeId === node.fileId
									? 'bg-[#A8C5A5] font-semibold text-[#141414]'
									: 'text-foreground hover:bg-secondary',
							)}
						>
							<FileCode2 className="size-3.5 shrink-0" />
							<span className="truncate">{node.name}</span>
						</button>
					</li>
				),
			)}
		</ul>
	);
}

function FolderRow({
	node,
	depth,
	activeId,
	onSelect,
}: {
	node: Extract<FileTreeNode, { type: 'folder' }>;
	depth: number;
	activeId: string | null;
	onSelect: (fileId: string) => void;
}) {
	const [open, setOpen] = useState(true);

	return (
		<li>
			<button
				type="button"
				onClick={() => setOpen((prev) => !prev)}
				style={{ paddingLeft: `${depth * 14 + 10}px` }}
				className="flex w-full items-center gap-1.5 rounded-md py-1.5 pr-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
			>
				{open ? <ChevronDown className="size-3.5 shrink-0" /> : <ChevronRight className="size-3.5 shrink-0" />}
				{open ? (
					<FolderOpen className="size-3.5 shrink-0 text-muted-foreground" />
				) : (
					<Folder className="size-3.5 shrink-0 text-muted-foreground" />
				)}
				<span className="truncate">{node.name}</span>
			</button>
			{open && <TreeBranch nodes={node.children} depth={depth + 1} activeId={activeId} onSelect={onSelect} />}
		</li>
	);
}
