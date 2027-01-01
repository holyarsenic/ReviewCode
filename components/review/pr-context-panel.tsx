'use client';

import { type RefObject, useRef } from 'react';
import Link from 'next/link';
import { Dialog } from '@base-ui/react/dialog';
import { ArrowLeft, ArrowRight, Check, Clock, FileCode, GitPullRequest, X } from 'lucide-react';
import { DifficultyMeter } from '@/components/shared/difficulty-meter';
import { Button } from '@/components/ui/button';
import type { CodeFile, Level, Track } from '@/types';

interface PrContextDetailsProps {
	level: Level;
	files: readonly CodeFile[];
}

function PrContextDetails({ level, files }: PrContextDetailsProps) {
	const requirements = level.requirements ?? [];

	return (
		<div className="flex flex-col gap-5">
			<section className="flex flex-col gap-2">
				<h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</h2>
				<div className="rounded-lg border border-border bg-background p-4 text-xs leading-relaxed text-foreground">
					{level.context}
				</div>
			</section>

			{requirements.length > 0 && (
				<section className="flex flex-col gap-2">
					<h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Requirements</h2>
					<ul className="flex flex-col gap-2">
						{requirements.map((requirement) => (
							<li
								key={requirement}
								className="flex items-start gap-2.5 rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
							>
								<span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-[#A8C5A5] text-[#141414]">
									<Check className="size-2.5" />
								</span>
								<span>{requirement}</span>
							</li>
						))}
					</ul>
				</section>
			)}

			<section className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-2">
					<h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Files Changed</h2>
					<span className="rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-semibold text-foreground">
						{files.length} {files.length === 1 ? 'file' : 'files'}
					</span>
				</div>
				<ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-background">
					{files.map((file) => (
						<li key={file.id} className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs text-foreground">
							<FileCode className="size-3.5 shrink-0 text-muted-foreground" />
							<span className="truncate font-mono">{file.filePath}</span>
						</li>
					))}
				</ul>
			</section>
		</div>
	);
}

interface PrContextScreenProps {
	track: Track;
	level: Level;
	files: readonly CodeFile[];
	onStartReview: () => void;
}

export function PrContextScreen({ track, level, files, onStartReview }: PrContextScreenProps) {
	return (
		<main className="flex min-h-screen flex-col gap-2 bg-background p-2 text-foreground lg:h-screen lg:overflow-hidden">
			<header className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-border bg-card px-3 py-2 sm:px-4 sm:py-2.5">
				<div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
					<Link
						href="/"
						className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#A8C5A5] px-2.5 py-1.5 text-xs font-semibold text-[#141414] transition-colors hover:bg-[#97B894] sm:px-3"
					>
						<ArrowLeft className="size-3.5" />
						Levels
					</Link>
					<span className="shrink-0 rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium lowercase text-foreground">
						{track.slug}
					</span>
					<h1 className="truncate text-sm font-bold text-foreground sm:text-base">{level.title}</h1>
				</div>

				<div className="flex items-center gap-2">
					<span className="hidden text-xs font-medium text-muted-foreground sm:inline">Difficulty</span>
					<DifficultyMeter value={level.difficulty} />
				</div>
			</header>

			<div className="flex min-h-0 flex-1 items-center justify-center p-2 sm:p-4">
				<div className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card">
					<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary px-5 py-4">
						<div className="flex min-w-0 flex-col gap-1.5">
							<div className="flex items-center gap-2">
								<span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-xs font-semibold text-foreground">
									<GitPullRequest className="size-3" />
									PR #{level.orderIndex}
								</span>
								<span className="rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium lowercase text-muted-foreground">
									{track.slug}
								</span>
							</div>
							<h2 className="text-lg font-bold tracking-tight text-foreground">{level.title}</h2>
						</div>
					</div>

					<div className="review-scrollbar min-h-0 flex-1 overflow-y-auto p-5">
						<PrContextDetails level={level} files={files} />
					</div>

					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary px-5 py-3.5">
						<span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
							<Clock className="size-3.5" />
							Timer starts when you click Start Review
						</span>
						<Button
							size="lg"
							onClick={onStartReview}
							className="h-9 rounded-lg bg-[#A8C5A5] px-4 text-xs font-semibold text-[#141414] hover:bg-[#97B894]"
						>
							Start Review
							<ArrowRight className="size-3.5" />
						</Button>
					</div>
				</div>
			</div>
		</main>
	);
}

interface PrContextModalProps {
	open: boolean;
	track: Track;
	level: Level;
	files: readonly CodeFile[];
	onClose: () => void;
	returnFocusRef?: RefObject<HTMLElement | null>;
}

export function PrContextModal({ open, track, level, files, onClose, returnFocusRef }: PrContextModalProps) {
	const closeButtonRef = useRef<HTMLButtonElement | null>(null);

	return (
		<Dialog.Root
			open={open}
			modal
			onOpenChange={(nextOpen) => {
				if (!nextOpen) {
					onClose();
				}
			}}
		>
			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-50 bg-black/75" />
				<Dialog.Popup
					initialFocus={closeButtonRef}
					{...(returnFocusRef ? { finalFocus: returnFocusRef } : {})}
					className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 outline-none"
				>
					<div className="flex max-h-[85vh] flex-col overflow-hidden rounded-lg border border-border bg-card">
						<div className="flex items-start justify-between gap-3 border-b border-border bg-secondary px-5 py-4">
							<div className="flex min-w-0 flex-col gap-2">
								<div className="flex flex-wrap items-center gap-2">
									<span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-xs font-semibold text-foreground">
										<GitPullRequest className="size-3" />
										PR #{level.orderIndex}
									</span>
									<span className="rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium lowercase text-muted-foreground">
										{track.slug}
									</span>
								</div>
								<Dialog.Title className="font-heading text-lg font-bold leading-snug tracking-tight text-foreground">
									{level.title}
								</Dialog.Title>
							</div>
							<Dialog.Close
								ref={closeButtonRef}
								aria-label="Close PR context"
								className="inline-flex size-7 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:bg-muted"
							>
								<X className="size-4" />
							</Dialog.Close>
						</div>

						<div className="review-scrollbar min-h-0 flex-1 overflow-y-auto p-5">
							<PrContextDetails level={level} files={files} />
						</div>

						<div className="flex justify-end border-t border-border bg-secondary px-5 py-3">
							<Dialog.Close className="inline-flex h-8 items-center justify-center rounded-md bg-[#A8C5A5] px-3.5 text-xs font-semibold text-[#141414] transition-colors hover:bg-[#97B894]">
								Back to Review
							</Dialog.Close>
						</div>
					</div>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
