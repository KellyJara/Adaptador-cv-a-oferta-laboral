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
import {SortableList} from "../components/SortableList"
// =====================
// TYPES (MEJOR TIPADO)
// =====================

type CV = {
  nombre: string;
  perfil?: string;
  contacto: any[];
  experiencia: any[];
  educacion: any[];
  habilidades: any[];
  idiomas: any[];
  certificaciones: any[];
  proyectos: any[];
  recomendaciones: any[];
  otros: any[];
};

// =====================
// COMPONENT
// =====================
export const CVTemplate = ({
  cv,
  setCv,
}: {
  cv: CV;
  setCv: (cv: CV) => void;
}) => {
  if (!cv) return null;

  // =====================
  // REMOVE ITEM
  // =====================
  const removeItem = (section: keyof CV, index: number) => {
    const newList = [...(cv[section] as any[])];
    newList.splice(index, 1);
    setCv({ ...cv, [section]: newList });
  };

  // ==============
  // UPDATE VALUES 
  // ==============
  const updateValues = (
    id: string,
    field: string,
    value: any,
    section: keyof CV
  ) => {
    const newSection = [...(cv[section] as any[])];

    const index = newSection.findIndex(i => i.id === id);

    newSection[index] = {
      ...newSection[index],
      [field]: value,
    };

    setCv({
      ...cv,
      [section]: newSection,
    });
  };

  // =====================
  // EDITABLE TEXT
  // =====================
  const EditableText = ({ value, onChange, style }: any) => {
    return (
      <div
        contentEditable
        suppressContentEditableWarning
        style={{ outline: "none", ...style }}
        onBlur={(e) =>
          onChange(e.currentTarget.textContent || "")
        }
      >
        {value}
      </div>
    );
  };

  // =====================
  // SORTABLE ITEM
  // =====================
  const SortableItem = ({ id, children }: any) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id });

    const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: "#fff",
    cursor: "grab",
    };

    return (
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        {children}
      </div>
    );
  };

  // =====================
  // SECTION
  // =====================
  const Section = ({ title, children }: any) => (
    <div style={{ marginTop: "20px" }}>
      <h2 style={{ borderBottom: "1px solid #ccc" }}>{title}</h2>
      {children}
    </div>
  );

  return (
    <div
      id="cv-template"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "40px",
        fontFamily: "Arial",
        background: "#fff",
        boxSizing: "border-box",
      }}
    >
      {/* HEADER */}
      <h1>
        <EditableText 
          value={cv.nombre}
          onChange={(val: string) => setCv({ ...cv, nombre: val })}
          style={{ fontSize: "28px", fontWeight: "bold" }}
        />
      </h1>
      <p>
        <EditableText
          value={cv.perfil}
          onChange={(val: string) =>
            setCv({ ...cv, perfil: val })
          }
        />
      </p>

      {/* CONTACTO */}
      <DndContext collisionDetection={closestCenter} onDragEnd={(event: any) => {
       const { active, over } = event;

       if (!over || active.id === over.id) return;

       const oldIndex = cv.contacto.findIndex(i => i.id === active.id);
       const newIndex = cv.contacto.findIndex(i => i.id === over.id);

       const newItems = arrayMove(cv.contacto, oldIndex, newIndex);

       setCv({
       ...cv,
       contacto: newItems,
       });
      }}>
      <SortableContext
        items={cv.contacto.map(i => i.id)}
        strategy={verticalListSortingStrategy}
      >
      {cv.contacto.map((item, index) => (
        <SortableItem key={item.id} id={item.id}>
          <EditableText
            value={item.value}
            onChange={(val: string) => {
              const newContacto = [...cv.contacto];
              newContacto[index].value = val;
              setCv({ ...cv, contacto: newContacto });
            }}
          />
         </SortableItem>
         ))}
        </SortableContext>
        </DndContext>

      {/* EXPERIENCIA */}
      {cv.experiencia?.length > 0 && (
        <Section title="Experiencia">
          <SortableList
            data={cv.experiencia}
            setData={(data) => setCv({ ...cv, experiencia: data })}
            renderItem={(e) => (
              <div>
                <b>
                  <EditableText
                    value={e.cargo}
                    onChange={(val: string) => {
                      const updated = cv.experiencia.map(i =>
                        i.id === e.id ? { ...i, cargo: val } : i
                      );
                      setCv({ ...cv, experiencia: updated });
                    }}
                  />
                </b>
                <b>
                <EditableText
                  value={e.empresa}
                  onChange={(val: string) => {
                    const updated = cv.experiencia.map(i =>
                      i.id === e.id ? { ...i, empresa: val } : i
                    );
                    setCv({ ...cv, experiencia: updated });
                  }}
                />
                </b>
                <SortableList
                  data={e.descripcion.map((d: string, idx: number) => ({
                    id: idx.toString(),
                    text: d,
                  }))}
                  setData={(newList) => {
                    const updated = cv.experiencia.map(item => {
                      if (item.id !== e.id) return item;

                      return {
                        ...item,
                        descripcion: newList.map(i => i.text),
                      };
                    });

                    setCv({ ...cv, experiencia: updated });
                  }}
                  renderItem={(d, idx) => (
                    <div style={{ display: "flex", gap: "10px" }}>
                      <span>•</span>
                      <EditableText
                        value={d.text}
                        onChange={(val: string) => {
                          const updated = cv.experiencia.map(item => {
                            if (item.id !== e.id) return item;

                            const newDesc = [...item.descripcion];
                            newDesc[idx] = val;

                            return {
                              ...item,
                              descripcion: newDesc,
                            };
                          });

                          setCv({ ...cv, experiencia: updated });
                        }}
                       />
                      </div>
                     )}
                    />
                   </div>
                  )}  
                />
              </Section>
            )}

      {/* EDUCACIÓN */}
      {cv.educacion?.length > 0 && (
        <Section title="Educación">
          {cv.educacion.map((e: any, i: number) => (
            <div key={i}>
              <b><EditableText value= {e.titulo} onChange={(val:string)=> {
                const nuevoTitulo = [...cv.educacion];
                nuevoTitulo[i] = {
                  ...nuevoTitulo[i],
                titulo: val,
                };

                setCv({...cv, educacion:nuevoTitulo,
                });
              }}
              /></b> <EditableText value={e.institucion} onChange = {(val:string) => {
                const nuevaInstitucion = [...cv.educacion];
                nuevaInstitucion[i] = {...nuevaInstitucion[i], institucion: val,
                };

                setCv({...cv, educacion: nuevaInstitucion})
              }}/>
              {e.fecha && <div>{e.fecha}</div>}
            </div>
          ))}
        </Section>
      )}

      {/* HABILIDADES */}
      {cv.habilidades?.length > 0 && (
        <Section title="Habilidades">
          <SortableList
            data={cv.habilidades}
            setData={(data) => setCv({...cv, habilidades:data})}
            renderItem={(h)=>(
              <EditableText
                value={h.nombre}
                onChange={(val: string) => {
                  const updated = cv.habilidades.map(item =>
                    item.id === h.id
                      ? { ...item, nombre: val }
                      : item
                  );

                  setCv({
                    ...cv,
                    habilidades: updated,
                  });
                }}
              />
            )}
          />
         </Section>
      )}
        {/*<p>{cv.habilidades.join(", ")}</p>*/}
                    
                  

      {/* IDIOMAS */}
        {cv.idiomas?.length > 0 && (
          <Section title="Idiomas">
            <SortableList
              data={cv.idiomas}
              setData={(data) => setCv({ ...cv, idiomas: data })}
              renderItem={(h) => (
                <div>
                  <EditableText
                    value={h.idioma}
                    onChange={(val: string) => {
                      const update = cv.idiomas.map(item =>
                        item.id === h.id
                          ? { ...item, idioma: val }
                          : item
                      );

                      setCv({ ...cv, idiomas: update });
                    }}
                  />
                  <EditableText
                    value={h.nivel}
                    onChange={(val: string) => {
                      const update = cv.idiomas.map(item =>
                        item.id === h.id
                          ? { ...item, nivel: val }
                          : item
                      );

                      setCv({ ...cv, idiomas: update });
                    }}
                  />
                </div>
              )}
            />
          </Section>
        )}

      {/* CERTIFICACIONES */}
      {cv.certificaciones?.length > 0 && (
        <Section title="Certificaciones">
          <SortableList
            data={cv.certificaciones}
            setData={(data) => setCv({ ...cv, certificaciones: data })}
            renderItem={(c) => (
              <EditableText
                value={c.nombre}
                onChange={(val: string) => {
                  const updated = cv.certificaciones.map(i =>
                    i.id === c.id ? { ...i, nombre: val } : i
                  );
                  setCv({ ...cv, certificaciones: updated });
                }}
              />
            )}
          />
        </Section>
      )}

      {/* PROYECTOS */}
      {cv.proyectos?.length > 0 && (
        <Section title="Proyectos">
          <SortableList
            data={cv.proyectos}
            setData={(data) => setCv({...cv, proyectos:data})}
            renderItem={(e)=>(
              <div>
                <b>
                  <EditableText
                   value={e.nombre}
                   onChange={(val:string)=>{
                    const update =  cv.experiencia.map( i => 
                      i.id === e.id? {...i,cargo:val} : i
                    );
                    setCv({...cv, proyectos:update})
                   }}
                  />
                </b>
                <SortableList
                  data={e.descripcion.map((d: string, idx: number) => ({
                    id: idx.toString(),
                    text: d,
                  }))}
                  setData={(newList) => {
                    const updated = cv.proyectos.map(item => {
                      if (item.id !== e.id) return item;

                      return {
                        ...item,
                        descripcion: newList.map(i => i.text),
                      };
                    });

                    setCv({ ...cv, proyectos: updated });
                  }}
                  renderItem={(d, idx) => (
                    <div style={{ display: "flex", gap: "10px" }}>
                      <span>•</span>
                      <EditableText
                        value={d.text}
                        onChange={(val: string) => {
                          const updated = cv.experiencia.map(item => {
                            if (item.id !== e.id) return item;

                            const newDesc = [...item.descripcion];
                            newDesc[idx] = val;

                            return {
                              ...item,
                              descripcion: newDesc,
                            };
                          });

                          setCv({ ...cv, experiencia: updated });
                        }}
                       />               
              </div>
            )}
          />
          </div>
          )}
          />
        </Section>
      )}

      {/* RECOMENDACIONES */}
      {cv.recomendaciones?.length > 0 && (
        <Section title="Recomendaciones">
          <SortableList 
            data={cv.recomendaciones}
            setData={(data)=>setCv({...cv,recomendaciones:data})}
            renderItem={(r)=> (
              <div>
              <EditableText
                value = {r.texto}
                onChange = {(val:string) =>{
                  const updated = cv.recomendaciones.map(i => 
                    i.id === r.id ? {...i, texto:val} : i
                  );
                  setCv({...cv, recomendaciones: updated})
                }}
              />
              <EditableText
                value = {r.autor}
                onChange = {(val:string) => {
                  const updated = cv.recomendaciones.map(i => 
                    i.id === r.id ? {...i,autor:val} : i
                  );
                  setCv({...cv, recomendaciones: updated})
                }}
              />
              </div>
            )}
          /> 
        </Section>
      )}

      {/* OTROS */}
      {cv.otros?.length > 0 && (
        <Section title="Otros">
          {cv.otros.map((o: any, i: number) => (
            <div key={i}>
              {typeof o === "string" ? o : JSON.stringify(o)}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
};