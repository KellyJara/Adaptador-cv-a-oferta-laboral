import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

// --------------------
// SORTABLE ITEM
// --------------------
const SortableItem = ({ id, children }: any) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: "#fff",
    padding: "8px",
    marginBottom: "8px",
    cursor: "grab",
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
};

// --------------------
// COMPONENTE GENÉRICO
// --------------------
export const SortableList = ({
  data,
  setData,
  renderItem,
}: {
  data: any[];
  setData: (data: any[]) => void;
  renderItem: (item: any, index: number) => React.ReactNode;
}) => {
  const handleDragEnd = (event: any) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = data.findIndex(i => i.id === active.id);
    const newIndex = data.findIndex(i => i.id === over.id);

    const newList = arrayMove(data, oldIndex, newIndex);

    setData(newList);
  };

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={data.map(i => i.id)}
        strategy={verticalListSortingStrategy}
      >
        {data.map((item, index) => (
          <SortableItem key={item.id} id={item.id}>
            {renderItem(item, index)}
          </SortableItem>
        ))}
      </SortableContext>
    </DndContext>
  );
};