'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { CommentComposer } from '@/components/review/comment-composer';
import { ReviewDrawer } from '@/components/review/review-drawer';
import { CodeViewer } from '@/components/shared/code-viewer';
import { DifficultyMeter } from '@/components/shared/difficulty-meter';
import { FileTree } from '@/components/shared/file-tree';
import { TabBar } from '@/components/shared/tab-bar';
import { useReviewWorkspace } from '@/hooks/use-review-workspace';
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
		submitReview,
		resetReview,
	} = useReviewWorkspace(workspace, expectedBugs);

	const [selection, setSelection] = useState<FileLineRange | null>(null);
	const [quickComposeKey, setQuickComposeKey] = useState<number>(0);
	const [autoOpenComposer, setAutoOpenComposer] = useState(false);
	const [theme, setTheme] = useState<'light' | 'dark'>('dark');

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark');
	}, [theme]);

	const toggleTheme = useCallback(() => {
		setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
	}, []);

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

	return (
		<div className="flex h-screen flex-col gap-2 overflow-hidden bg-background p-2 text-foreground">
			<header className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
				<div className="flex min-w-0 items-center gap-3">
					<Link
						href="/"
						className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#A8C5A5] px-3 py-1.5 text-xs font-semibold text-[#141414] transition-colors hover:bg-[#97B894]"
					>
						<ArrowLeft className="size-3.5" />
						Levels
					</Link>
					<span className="shrink-0 rounded-md border border-border bg-secondary px-2 py-0.5 text-xs font-medium lowercase text-foreground">
						{track.slug}
					</span>
					<h1 className="truncate text-base font-bold text-foreground">{level.title}</h1>
				</div>

				<div className="flex items-center gap-4">
					<div className="flex items-center gap-2.5">
						<span className="text-xs font-medium text-muted-foreground">Difficulty</span>
						<DifficultyMeter value={level.difficulty} showLabel />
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
								<span>Dark</span>
							</>
						) : (
							<>
								<Sun className="size-3.5" />
								<span>Light</span>
							</>
						)}
					</button>
				</div>
			</header>

			<div className="rounded-lg border border-border bg-card px-4 py-2.5 text-xs leading-relaxed text-foreground">
				{level.context}
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row">
				<FileTree nodes={fileTree} activeId={activeFileId} onSelect={selectFile} />

				<div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card">
					<TabBar tabs={tabs} activeTabId={activeFileId} onSelectTab={selectFile} onCloseTab={closeTab} />
					<CodeViewer
						file={activeFile}
						theme={theme}
						highlights={highlights}
						jumpTarget={jumpTarget}
						onSelectionChange={handleSelectionChange}
						onQuickComment={handleQuickComment}
						footer={
							activeFile && visibleSelection ? (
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
					onSubmitReview={submitReview}
					onResetReview={resetReview}
				/>
			</div>
		</div>
	);
}
