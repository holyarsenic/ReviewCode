'use client';

import { CheckCircle2, MessageSquare, Send, Trash2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDuration } from '@/lib/domain/duration';
import { formatLineRange } from '@/lib/domain/range';
import type { CodeFile, FileLineRange, ReviewComment, TimedSubmissionResult } from '@/types';

interface ReviewDrawerProps {
	files: readonly CodeFile[];
	comments: readonly ReviewComment[];
	submissionResult: TimedSubmissionResult | null;
	onJumpToRange: (range: FileLineRange) => void;
	onDeleteComment: (commentId: string) => void;
	onSubmitReview: () => void;
	onResetReview: () => void;
}

export function ReviewDrawer({
	files,
	comments,
	submissionResult,
	onJumpToRange,
	onDeleteComment,
	onSubmitReview,
	onResetReview,
}: ReviewDrawerProps) {
	const filePathById = new Map(files.map((file) => [file.id, file.filePath]));
	const hitCommentIds = new Set(
		submissionResult?.commentResults.filter((cr) => cr.isHit).map((cr) => cr.commentId) ?? [],
	);

	return (
		<aside className="flex max-h-[460px] w-full shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card lg:max-h-none lg:w-96">
			<div className="flex h-10 items-center justify-between border-b border-border bg-secondary px-4">
				<div className="flex items-center gap-2">
					<span className="text-xs font-bold uppercase tracking-wider text-foreground">Review Comments</span>
					<span className="rounded-md border border-border bg-card px-2 py-0.5 text-xs font-semibold text-foreground">
						{comments.length}
					</span>
				</div>
				{submissionResult && (
					<div className="flex items-center gap-1.5">
						{submissionResult.durationMs !== null && (
							<Badge variant="outline" className="border-border bg-card text-foreground">
								Time: {formatDuration(submissionResult.durationMs)}
							</Badge>
						)}
						<Badge
							className={
								submissionResult.score === 100
									? 'bg-[#A8C5A5] font-semibold text-[#141414]'
									: 'border border-border bg-card font-semibold text-foreground'
							}
						>
							Score: {submissionResult.score}%
						</Badge>
					</div>
				)}
			</div>

			<div className="review-scrollbar flex flex-1 flex-col gap-3 overflow-y-auto p-3.5">
				{comments.length === 0 ? (
					<div className="rounded-lg border border-border bg-secondary px-4 py-8 text-center">
						<MessageSquare className="mx-auto mb-2.5 size-5 text-muted-foreground" />
						<p className="text-xs font-semibold text-foreground">No review comments yet</p>
						<p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
							Hover a line or drag across lines in the code viewer to attach a comment.
						</p>
					</div>
				) : (
					<ul className="flex flex-col gap-2.5">
						{comments.map((comment) => {
							const filePath = filePathById.get(comment.fileId) ?? 'unknown';
							const lineLabel = formatLineRange(comment);
							const isHit = hitCommentIds.has(comment.id);

							return (
								<li key={comment.id}>
									<div
										role="button"
										tabIndex={0}
										onClick={() =>
											onJumpToRange({
												fileId: comment.fileId,
												startLine: comment.startLine,
												endLine: comment.endLine,
											})
										}
										onKeyDown={(e) => {
											if (e.key === 'Enter' || e.key === ' ') {
												e.preventDefault();
												onJumpToRange({
													fileId: comment.fileId,
													startLine: comment.startLine,
													endLine: comment.endLine,
												});
											}
										}}
										className="group cursor-pointer rounded-lg border border-border bg-secondary p-3.5 text-left transition-colors hover:border-[#A8C5A5]"
									>
										<div className="mb-2 flex items-center justify-between gap-2">
											<div className="flex items-center gap-1.5">
												<Badge
													variant="outline"
													className="border-border bg-card text-[11px] font-medium text-foreground"
												>
													{filePath}:{lineLabel}
												</Badge>
												{submissionResult &&
													(isHit ? (
														<span className="inline-flex size-4 items-center justify-center rounded-full bg-[#A8C5A5] text-[#141414]">
															<CheckCircle2 className="size-3" />
														</span>
													) : (
														<XCircle className="size-3.5 text-[#EF7777]" />
													))}
											</div>
											{!submissionResult && (
												<button
													type="button"
													onClick={(e) => {
														e.stopPropagation();
														onDeleteComment(comment.id);
													}}
													aria-label="Delete comment"
													className="rounded p-1 text-muted-foreground transition-colors hover:bg-card hover:text-[#EF7777]"
												>
													<Trash2 className="size-3.5" />
												</button>
											)}
										</div>
										<p className="text-xs leading-relaxed text-foreground">{comment.body}</p>
									</div>
								</li>
							);
						})}
					</ul>
				)}

				{submissionResult && (
					<Card size="sm" className="mt-1 rounded-lg border border-border bg-secondary shadow-none">
						<CardHeader>
							<CardTitle className="text-xs font-bold text-foreground">
								Ground-Truth Findings ({submissionResult.foundCount}/{submissionResult.totalBugs} found)
							</CardTitle>
						</CardHeader>
						<CardContent className="flex flex-col gap-2.5 pb-3">
							{submissionResult.bugResults.map(({ bug, found }) => {
								const filePath = filePathById.get(bug.fileId) ?? 'unknown';
								const lineLabel = formatLineRange(bug);

								return (
									<button
										key={bug.id}
										type="button"
										onClick={() =>
											onJumpToRange({
												fileId: bug.fileId,
												startLine: bug.startLine,
												endLine: bug.endLine,
											})
										}
										className="flex flex-col gap-1.5 rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-[#A8C5A5]"
									>
										<div className="flex items-center justify-between gap-2">
											<span className="text-[11px] font-semibold text-foreground">
												{filePath}:{lineLabel}
											</span>
											<Badge
												className={
													found
														? 'bg-[#A8C5A5] text-[10px] font-semibold text-[#141414]'
														: 'bg-[#EF7777] text-[10px] font-semibold text-[#141414]'
												}
											>
												{found ? 'Caught' : 'Missed'} · {bug.bugCategory}
											</Badge>
										</div>
										<p className="text-xs leading-relaxed text-muted-foreground">
											{bug.explanation}
										</p>
									</button>
								);
							})}
						</CardContent>
					</Card>
				)}
			</div>

			<div className="flex items-center gap-2 border-t border-border bg-secondary p-3">
				{submissionResult ? (
					<Button
						variant="outline"
						className="h-9 w-full rounded-lg border border-border bg-card font-semibold text-foreground hover:bg-muted"
						onClick={onResetReview}
					>
						Reattempt
					</Button>
				) : (
					<Button
						className="h-9 w-full rounded-lg bg-[#A8C5A5] font-semibold text-[#141414] hover:bg-[#97B894] disabled:border disabled:border-border disabled:bg-card disabled:text-muted-foreground disabled:opacity-100"
						disabled={comments.length === 0}
						onClick={onSubmitReview}
					>
						<Send className="size-3.5" />
						Submit Review
					</Button>
				)}
			</div>
		</aside>
	);
}
