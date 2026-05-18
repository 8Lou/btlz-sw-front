import { useCallback } from 'react';
import type { ActionPlanRow } from '../../model/action-plan.types';
import { CommentsCell } from '../CommentsCell';
import { useActionPlanTableCtx } from '../ActionPlanTableContext';

const EMPTY: never[] = [];

interface Props {
  row: ActionPlanRow;
}

// Подключает презентационный CommentsCell к per-table контексту.
export const CommentsCellConnected = ({ row }: Props) => {
  const { comments, onAddComment, onUpdateComment, onRemoveComment } = useActionPlanTableCtx();
  const handleAdd = useCallback(
    (text: string) => onAddComment(row.id, text),
    [onAddComment, row.id],
  );
  const handleUpdate = useCallback(
    (commentId: string, text: string) => onUpdateComment(row.id, commentId, text),
    [onUpdateComment, row.id],
  );
  const handleRemove = useCallback(
    (commentId: string) => onRemoveComment(row.id, commentId),
    [onRemoveComment, row.id],
  );

  return (
    <CommentsCell
      comments={comments[row.id] ?? EMPTY}
      onAdd={handleAdd}
      onUpdate={handleUpdate}
      onRemove={handleRemove}
    />
  );
};
