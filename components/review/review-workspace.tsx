'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FileText, Moon, Sun } from 'lucide-react';
import { CommentComposer } from '@/components/review/comment-composer';
import { PrContextModal, PrContextScreen } from '@/components/review/pr-context-panel';
import { ReviewDrawer } from '@/components/review/review-drawer';
import { CodeViewer } from '@/components/shared/code-viewer';
import { DifficultyMeter } from '@/components/shared/difficulty-meter';
import { FileTree } from '@/components/shared/file-tree';
import { TabBar } from '@/components/shared/tab-bar';
import { Button } from '@/components/ui/button';
import { useReviewWorkspace } from '@/hooks/use-review-workspace';
import { saveSubmission } from '@/lib/data/submission-storage';
import { evaluateReview } from '@/lib/domain/evaluator';
import { buildSubmissionRecord } from '@/lib/domain/submissions';
import type {
	CodeHighlightDecoration,
	CodeSelection,
	EditorTabItem,
	ExpectedBug,
	FileLineRange,
	LevelWorkspaceData,
} from '@/types';

interface ReviewWorkspaceProps {
	workspace: LevelWorkspaceData;
	expectedBugs: readonly ExpectedBug[];
}

export function ReviewWorkspace({ workspace, expectedBugs }: ReviewWorkspaceProps) {
	const { track, level, files } = workspace;
	const router = useRouter();

	const {
		fileTree,
		openFiles,
		activeFile,
		activeFileId,
		activeFileComments,
		comments,
		submissionResult,
		jumpTarget,
		selectFile,
		closeTab,
		addComment,
		deleteComment,
		jumpToRange,
		hasStarted,
		startedAtMs,
		startReview,
		resetReview,
		clearReview,
	} = useReviewWorkspace(workspace, expectedBugs);

	const [selection, setSelection] = useState<FileLineRange | null>(null);
	const [quickComposeKey, setQuickComposeKey] = useState<number>(0);
	const [autoOpenComposer, setAutoOpenComposer] = useState(false);
	const [theme, setTheme] = useState<'light' | 'dark'>('dark');
	const [isContextOpen, setIsContextOpen] = useState(false);
	const contextButtonRef = useRef<HTMLButtonElement | null>(null);

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark');
	}, [theme]);

	const toggleTheme = useCallback(() => {
		setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
	}, []);

	const handleCloseContext = useCallback(() => {
		setIsContextOpen(false);
	}, []);

	const handleSubmitReview = useCallback(() => {
		const result = evaluateReview(comments, expectedBugs);
		const durationMs = startedAtMs === null ? null : Math.max(0, Date.now() - startedAtMs);
		const record = buildSubmissionRecord({
			id: `submission-${crypto.randomUUID()}`,
			levelId: level.id,
			submittedAt: new Date(),
			durationMs,
			result,
			comments,
			files,
		});
		saveSubmission(record);
		clearReview();
		setSelection(null);
		router.push(`/levels/${level.id}/results`);
	}, [clearReview, comments, expectedBugs, files, level.id, router, startedAtMs]);

	const handleSelectionChange = useCallback(
		(nextSelection: CodeSelection | null) => {
			setAutoOpenComposer(false);
			if (!nextSelection || !activeFileId) {
				setSelection(null);
				return;
			}
			setSelection({
				fileId: activeFileId,
				startLine: nextSelection.startLine,
				endLine: nextSelection.endLine,
			});
		},
		[activeFileId],
	);

	const handleQuickComment = useCallback(
		(lineNumber: number) => {
			if (!activeFileId) return;
			setSelection({
				fileId: activeFileId,
				startLine: lineNumber,
				endLine: lineNumber,
			});
			setAutoOpenComposer(true);
			setQuickComposeKey((prev) => prev + 1);
		},
		[activeFileId],
	);

	const tabs = useMemo<EditorTabItem[]>(
		() => openFiles.map((file) => ({ id: file.id, label: file.filePath })),
		[openFiles],
	);

	const highlights = useMemo<CodeHighlightDecoration[]>(
		() =>
			activeFileComments.map((comment) => ({
				startLine: comment.startLine,
				endLine: comment.endLine,
				hoverText: `**Review Comment**: ${comment.body}`,
			})),
		[activeFileComments],
	);

	const visibleSelection = selection && activeFile && selection.fileId === activeFile.id ? selection : null;

	if (!hasStarted) {
		return <PrContextScreen track={track} level={level} files={files} onStartReview={startReview} />;
	}

	return (
		<div className="flex min-h-screen flex-col gap-2 bg-background p-2 text-foreground lg:h-screen lg:overflow-hidden">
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

				<div className="flex flex-wrap items-center gap-2 sm:gap-4">
					<Button
						ref={contextButtonRef}
						type="button"
						variant="outline"
						size="sm"
						onClick={() => setIsContextOpen(true)}
						className="rounded-md border border-border bg-secondary text-foreground hover:bg-muted"
					>
						<FileText className="size-3.5" />
						<span className="hidden sm:inline">PR Context</span>
						<span className="sm:hidden">Context</span>
					</Button>
					<div className="flex items-center gap-2">
						<span className="hidden text-xs font-medium text-muted-foreground sm:inline">Difficulty</span>
						<DifficultyMeter value={level.difficulty} />
					</div>
					<button
						type="button"
						onClick={toggleTheme}
						aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
						title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
						className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
					>
						{theme === 'light' ? (
							<>
								<Moon className="size-3.5" />
								<span className="hidden sm:inline">Dark</span>
							</>
						) : (
							<>
								<Sun className="size-3.5" />
								<span className="hidden sm:inline">Light</span>
							</>
						)}
					</button>
				</div>
			</header>

			<div className="review-scrollbar max-h-24 overflow-y-auto rounded-lg border border-border bg-card px-3 py-2 text-xs leading-relaxed text-foreground sm:px-4 sm:py-2.5 lg:max-h-none lg:overflow-visible">
				{level.context}
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
				<FileTree nodes={fileTree} activeId={activeFileId} onSelect={selectFile} />

				<div className="flex min-h-[420px] min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card lg:min-h-0">
					<TabBar tabs={tabs} activeTabId={activeFileId} onSelectTab={selectFile} onCloseTab={closeTab} />
					<CodeViewer
						file={activeFile}
						theme={theme}
						highlights={highlights}
						jumpTarget={jumpTarget}
						onSelectionChange={handleSelectionChange}
						onQuickComment={handleQuickComment}
						footer={
							activeFile && visibleSelection && !submissionResult ? (
								<CommentComposer
									key={`${activeFile.id}-${quickComposeKey}`}
									filePath={activeFile.filePath}
									selectedRange={visibleSelection}
									initialOpen={autoOpenComposer}
									onSubmit={addComment}
									onClearSelection={() => {
										setSelection(null);
										setAutoOpenComposer(false);
									}}
								/>
							) : null
						}
					/>
				</div>

				<ReviewDrawer
					files={files}
					comments={comments}
					submissionResult={submissionResult}
					onJumpToRange={jumpToRange}
					onDeleteComment={deleteComment}
					onSubmitReview={handleSubmitReview}
					onResetReview={resetReview}
				/>
			</div>

			<PrContextModal
				open={isContextOpen}
				track={track}
				level={level}
				files={files}
				onClose={handleCloseContext}
				returnFocusRef={contextButtonRef}
			/>
		</div>
	);
}
