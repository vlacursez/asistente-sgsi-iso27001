import { eliminar } from "@/app/actions";

export function Eliminar({ proyectoId, modelo, id }: { proyectoId: string; modelo: string; id: string }) {
  return (
    <form action={eliminar.bind(null, proyectoId, modelo, id)} style={{ display: "inline" }}>
      <button className="danger" type="submit">Eliminar</button>
    </form>
  );
}

export function Campo({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (<div><label htmlFor={id}>{label}</label>{children}</div>);
}

export function Sel({ id, name, opts, def }: { id: string; name: string; opts: string[]; def?: string }) {
  return (<select id={id} name={name} defaultValue={def ?? opts[0]}>{opts.map((o) => <option key={o}>{o}</option>)}</select>);
}
