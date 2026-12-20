import type { Metadata } from "next";
import { CHEATSHEETS } from "@/content/cheatsheets";

export const metadata: Metadata = { title: "Cheatsheets" };

export default function CheatsheetsPage() {
  return (
    <div className="page">
      <h1>Cheatsheets</h1>
      <p className="lede">Consulta rápida para o dia a dia de uma equipe de API. Tudo numa tela, sem rolar uma aula inteira.</p>
      <div className="sheet-grid" style={{ marginTop: 20 }}>
        {CHEATSHEETS.map((c) => (
          <section className="sheet" id={c.id} key={c.id}>
            <h2>{c.title}</h2>
            <table>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.k}>
                    <td>{r.k}</td>
                    <td>{r.v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {c.note ? <p className="note">{c.note}</p> : null}
          </section>
        ))}
      </div>
    </div>
  );
}
