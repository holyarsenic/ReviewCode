'use client';

import { useState } from 'react';
import { MessageSquarePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { formatLineRange } from '@/lib/domain/range';
import type { FileLineRange } from '@/types';

interface CommentComposerProps {
	filePath: string;
	selectedRange: FileLineRange;
	initialOpen?: boolean;
	onSubmit: (range: FileLineRange, body: string) => void;
	onClearSelection?: () => void;
}

export function CommentComposer({
	filePath,
	selectedRange,
	initialOpen = false,
	onSubmit,
	onClearSelection,
}: CommentComposerProps) {
	const [isComposing, setIsComposing] = useState(initialOpen);
	const [draftBody, setDraftBody] = useState('');

	const rangeLabel = formatLineRange(selectedRange);

	const handleClose = () => {
		setIsComposing(false);
		setDraftBody('');
	};

	const handleSave = () => {
		const trimmed = draftBody.trim();
		if (!trimmed) return;
		onSubmit(selectedRange, trimmed);
		handleClose();
		onClearSelection?.();
	};

	if (!isComposing) {
		return (
			<div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary px-3 py-2 sm:px-4 sm:py-2.5">
				<span className="min-w-0 truncate text-xs text-muted-foreground">
					Selected <span className="font-semibold text-foreground">{rangeLabel}</span> in{' '}
					<span className="font-mono text-foreground">{filePath}</span>
				</span>
				<Button
					size="sm"
					className="rounded-md bg-[#A8C5A5] font-semibold text-[#141414] hover:bg-[#97B894]"
					onClick={() => {
						setDraftBody('');
						setIsComposing(true);
					}}
				>
					<MessageSquarePlus className="size-3.5" />
					Comment on {rangeLabel}
				</Button>
			</div>
		);
	}

	return (
		<div className="border-t border-border bg-secondary p-3">
			<Card size="sm" className="rounded-lg border border-border bg-card shadow-none">
				<CardHeader className="flex flex-row items-center justify-between pb-1">
					<CardTitle className="text-xs font-semibold text-foreground">
						Add review comment on {filePath} ({rangeLabel})
					</CardTitle>
					<Button
						variant="ghost"
						size="icon-xs"
						onClick={handleClose}
						aria-label="Cancel comment"
						className="text-muted-foreground hover:bg-secondary hover:text-foreground"
					>
						<X className="size-3.5" />
					</Button>
				</CardHeader>
				<CardContent>
					<Textarea
						value={draftBody}
						onChange={(e) => setDraftBody(e.target.value)}
						placeholder="Describe the bug, security issue, or edge case..."
						rows={3}
						autoFocus
						className="rounded-md border-border bg-background text-xs text-foreground placeholder:text-muted-foreground"
					/>
				</CardContent>
				<CardFooter className="justify-end gap-2 pb-3">
					<Button
						variant="outline"
						size="sm"
						onClick={handleClose}
						className="rounded-md border border-border bg-secondary text-foreground hover:bg-muted"
					>
						Cancel
					</Button>
					<Button
						size="sm"
						disabled={!draftBody.trim()}
						onClick={handleSave}
						className="rounded-md bg-[#A8C5A5] font-semibold text-[#141414] hover:bg-[#97B894] disabled:border disabled:border-border disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
					>
						Save Comment
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
}
