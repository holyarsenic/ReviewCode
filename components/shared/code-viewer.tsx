'use client';

import type * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react';
import { MessageSquarePlus } from 'lucide-react';
import { normalizeLineRange } from '@/lib/domain/range';
import type { CodeHighlightDecoration, CodeJumpTarget, CodeSelection, CodeViewerFile } from '@/types';

type MonacoEditorInstance = Parameters<OnMount>[0];
type MonacoApi = Parameters<OnMount>[1];
type DecorationsCollection = ReturnType<MonacoEditorInstance['createDecorationsCollection']>;

interface CodeViewerProps {
	file: CodeViewerFile | null;
	theme?: 'light' | 'dark';
	highlights: readonly CodeHighlightDecoration[];
	jumpTarget: CodeJumpTarget | null;
	onSelectionChange?: (selection: CodeSelection | null) => void;
	onQuickComment?: (lineNumber: number) => void;
	footer?: React.ReactNode;
	emptyMessage?: string;
}

interface HoveredLineState {
	lineNumber: number;
	top: number;
}

export function CodeViewer({
	file,
	theme = 'dark',
	highlights,
	jumpTarget,
	onSelectionChange,
	onQuickComment,
	footer,
	emptyMessage = 'Select a file from the explorer to begin reviewing.',
}: CodeViewerProps) {
	const [editorKey, setEditorKey] = useState(0);
	const [mountCount, setMountCount] = useState(0);
	const editorRef = useRef<MonacoEditorInstance | null>(null);
	const monacoRef = useRef<MonacoApi | null>(null);
	const decorationsRef = useRef<DecorationsCollection | null>(null);
	const disposablesRef = useRef<{ dispose: () => void }[]>([]);
	const onSelectionChangeRef = useRef(onSelectionChange);
	const [hoveredLine, setHoveredLine] = useState<HoveredLineState | null>(null);

	useEffect(() => {
		onSelectionChangeRef.current = onSelectionChange;
	}, [onSelectionChange]);

	useEffect(() => {
		return () => {
			for (const disposable of disposablesRef.current) {
				disposable.dispose();
			}
			disposablesRef.current = [];
			editorRef.current = null;
			decorationsRef.current = null;
			setEditorKey((key) => key + 1);
		};
	}, []);

	useEffect(() => {
		const editor = editorRef.current;
		const monaco = monacoRef.current;
		if (!editor || !monaco || !file) return;

		if (!decorationsRef.current) {
			decorationsRef.current = editor.createDecorationsCollection([]);
		}

		const nextDecorations = highlights.map((highlight) => ({
			range: new monaco.Range(highlight.startLine, 1, highlight.endLine, 1),
			options: {
				isWholeLine: true,
				className: 'review-comment-line',
				linesDecorationsClassName: 'review-comment-gutter',
				...(highlight.hoverText ? { hoverMessage: { value: highlight.hoverText } } : {}),
			},
		}));

		decorationsRef.current.set(nextDecorations);
	}, [file, highlights, mountCount]);

	useEffect(() => {
		const editor = editorRef.current;
		const monaco = monacoRef.current;
		if (!editor || !monaco || !jumpTarget || !file) return;
		if (jumpTarget.fileId !== file.id) return;

		editor.revealLineInCenter(jumpTarget.startLine);
		editor.setSelection(new monaco.Range(jumpTarget.startLine, 1, jumpTarget.endLine, 1));
	}, [jumpTarget, file]);

	const handleBeforeMount: BeforeMount = (monaco) => {
		monaco.editor.defineTheme('contribos-dark', {
			base: 'vs-dark',
			inherit: true,
			rules: [],
			colors: {
				'editor.background': '#1C1C1C',
				'editor.foreground': '#F5F5F5',
				'editor.lineHighlightBackground': '#262626',
				'editorLineNumber.foreground': '#7A7A7A',
				'editorLineNumber.activeForeground': '#F5F5F5',
				'editorGutter.background': '#1C1C1C',
			},
		});
		monaco.editor.defineTheme('contribos-light', {
			base: 'vs',
			inherit: true,
			rules: [],
			colors: {
				'editor.background': '#FFFFFF',
				'editor.foreground': '#141414',
				'editor.lineHighlightBackground': '#F3F4F6',
				'editorLineNumber.foreground': '#6B7280',
				'editorLineNumber.activeForeground': '#141414',
				'editorGutter.background': '#FFFFFF',
			},
		});
	};

	const handleMount: OnMount = (editor, monaco) => {
		editorRef.current = editor;
		monacoRef.current = monaco;
		decorationsRef.current = editor.createDecorationsCollection([]);
		setMountCount((count) => count + 1);

		for (const disposable of disposablesRef.current) {
			disposable.dispose();
		}

		const selectionDisposable = editor.onDidChangeCursorSelection((event) => {
			const { startLineNumber, endLineNumber, startColumn, endColumn } = event.selection;
			const isSingleEmptyClick = startLineNumber === endLineNumber && startColumn === endColumn;

			if (isSingleEmptyClick) {
				onSelectionChangeRef.current?.({
					startLine: startLineNumber,
					endLine: startLineNumber,
				});
				return;
			}

			onSelectionChangeRef.current?.(normalizeLineRange(startLineNumber, endLineNumber));
		});

		const mouseMoveDisposable = editor.onMouseMove((event) => {
			const lineNumber = event.target.position?.lineNumber;
			if (!lineNumber) {
				setHoveredLine(null);
				return;
			}
			const top = editor.getTopForLineNumber(lineNumber) - editor.getScrollTop();
			setHoveredLine({ lineNumber, top });
		});

		const scrollDisposable = editor.onDidScrollChange(() => {
			setHoveredLine(null);
		});

		disposablesRef.current = [selectionDisposable, mouseMoveDisposable, scrollDisposable];
	};

	if (!file) {
		return (
			<div className="flex flex-1 items-center justify-center bg-card text-sm text-muted-foreground">
				{emptyMessage}
			</div>
		);
	}

	return (
		<div className="review-readonly-editor relative flex min-h-0 flex-1 flex-col bg-card">
			<div className="relative z-0 min-h-0 flex-1 overflow-hidden" onMouseLeave={() => setHoveredLine(null)}>
				<Editor
					key={editorKey}
					height="100%"
					theme={theme === 'dark' ? 'contribos-dark' : 'contribos-light'}
					path={file.filePath}
					language={file.language}
					value={file.code}
					beforeMount={handleBeforeMount}
					onMount={handleMount}
					options={{
						readOnly: true,
						domReadOnly: true,
						contextmenu: false,
						minimap: { enabled: false },
						renderLineHighlight: 'gutter',
						scrollBeyondLastLine: false,
						fontFamily: 'var(--font-jetbrains-nerd-mono), monospace',
						fontSize: 13,
						lineNumbersMinChars: 3,
						padding: { top: 12, bottom: 12 },
					}}
				/>
				{hoveredLine && hoveredLine.top >= 0 && (
					<button
						type="button"
						onClick={() => onQuickComment?.(hoveredLine.lineNumber)}
						style={{ top: `${hoveredLine.top}px` }}
						aria-label={`Comment on line ${hoveredLine.lineNumber}`}
						className="absolute right-4 z-10 inline-flex h-5 items-center gap-1 rounded-md border border-border bg-[#A8C5A5] px-2 text-[11px] font-semibold text-[#141414] transition-colors hover:bg-[#97B894]"
					>
						<MessageSquarePlus className="size-3" />
						<span>L{hoveredLine.lineNumber}</span>
					</button>
				)}
			</div>
			{footer ? <div className="relative z-10 shrink-0">{footer}</div> : null}
		</div>
	);
}
