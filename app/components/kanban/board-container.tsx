"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useState } from "react";

const initialData = [
  { id: "list-1", title: "To Do", cards: [{ id: "c1", content: "Setup Project" }] },
  { id: "list-2", title: "In Progress", cards: [{ id: "c2", content: "Building UI" }] },
];

export const BoardContainer = () => {
  const [data, setData] = useState(initialData || []);

  const onDragEnd = (result: DropResult) => {
    const { destination, source } = result;
    if (!destination) return;
    const newData = [...data];
    const sourceList = newData.find(l => l.id === source.droppableId);
    const destList = newData.find(l => l.id === destination.droppableId);
    if (!sourceList || !destList) return;
    const [removed] = sourceList.cards.splice(source.index, 1);
    destList.cards.splice(destination.index, 0, removed);
    setData(newData);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="p-4 flex gap-x-4 h-full items-start overflow-x-auto">
        {data?.map((list) => (
          <div key={list.id} className="w-68 shrink-0 bg-[#f1f2f4] rounded-xl pb-2 shadow-sm">
            <div className="p-3 text-sm font-bold text-[#172b4d]">{list.title}</div>
            <Droppable droppableId={list.id}>
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="px-2 min-h-1.25">
                  {list.cards.map((card, index) => (
                    <Draggable key={card.id} draggableId={card.id} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="bg-white p-2 rounded-md shadow-sm text-sm mb-2 border border-transparent hover:border-blue-500 select-none"
                        >
                          {card.content}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};