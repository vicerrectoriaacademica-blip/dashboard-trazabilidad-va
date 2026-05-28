import {
  useEffect,
  useState,
} from "react";

import {
  BarChart3,
  FileWarning,
  Files,
  ShieldCheck,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./App.css";

const COLORS = [
  "#22c55e",
  "#ef4444",
];

type Row =
  Record<string, unknown>;

function App() {

  const [data, setData] =
    useState<Record<
      string,
      unknown
    > | null>(null);

  async function fetchAnalytics() {

    const response =
      await fetch(
        "https://script.google.com/macros/s/AKfycbwvR3gp4rafLTUfyHZxoycysqXlPZSE0zTEbUVOEYZQGv1ghJRL53a89L2-Y99EAyc/exec"
      );

    const json =
      await response.json();

    setData(json);
  }

  useEffect(() => {

    async function load() {

      await fetchAnalytics();

    }

    load();

  }, []);

  if (!data) {

    return (
      <div
        style={{
          padding: 40,
          color: "white",
        }}
      >
        Cargando dashboard...
      </div>
    );
  }

  const form1 =
    (data.form1 as Row[]) || [];

  const form2 =
    (data.form2 as Row[]) || [];

  const anulaciones =
    (data.anulaciones as Row[]) || [];

  /**
   * IDS CON SEGUIMIENTO
   */
  const idsSeguimiento =
    new Set(
      form2.map((row) => {

        return String(

          row[
            "ID-asignado"
          ] ||

          ""

        ).trim();

      })
    );

  /**
   * FILTRAR SIN SEGUIMIENTO
   */
  const sinSeguimientoRows =
    form1.filter((row) => {

      const id =
        String(

          row[
            "ID_ASIGNADO"
          ] ||

          ""

        ).trim();

      return !idsSeguimiento.has(
        id
      );

    });

  /**
   * KPIS
   */
  const totalExpedientes =
    form1.length;

  const totalAnulados =
    anulaciones.length;

  const conSeguimiento =
    form2.length;

  const sinSeguimiento =
    sinSeguimientoRows.length;

  const activos =
    totalExpedientes -
    totalAnulados;

  /**
   * LINEAS
   */
  const lineasMap =
    new Map<string, number>();

  form1.forEach((row) => {

    const linea =
      String(

        row[
          "linea Misional"
        ] ||

        "SIN LINEA"

      ).trim();

    const actual =
      lineasMap.get(
        linea
      ) || 0;

    lineasMap.set(
      linea,
      actual + 1
    );

  });

  const lineas =
    Array.from(
      lineasMap.entries()
    ).map(
      ([nombre, total]) => ({
        nombre,
        total,
      })
    );

  /**
   * PENDIENTES POR LINEA
   */
  const pendientesMap =
    new Map<string, number>();

  sinSeguimientoRows.forEach(
    (row) => {

      const linea =
        String(

          row[
            "linea Misional"
          ] ||

          "SIN LINEA"

        ).trim();

      const actual =
        pendientesMap.get(
          linea
        ) || 0;

      pendientesMap.set(
        linea,
        actual + 1
      );

    }
  );

  const pendientesLinea =
    Array.from(
      pendientesMap.entries()
    ).map(
      ([linea, total]) => ({
        linea,
        total,
      })
    );

  const seguimientoData = [
    {
      name:
        "Con seguimiento",
      value:
        conSeguimiento,
    },
    {
      name:
        "Sin seguimiento",
      value:
        sinSeguimiento,
    },
  ];

  return (

    <div className="dashboard">

      <h1>
        Dashboard Ejecutivo
      </h1>

      <h2>
        Sistema de Trazabilidad VA
      </h2>

      <div className="kpi-grid">

        <div className="card">
          <Files size={32} />
          <h3>Total Expedientes</h3>
          <p>{totalExpedientes}</p>
        </div>

        <div className="card">
          <ShieldCheck size={32} />
          <h3>Activos</h3>
          <p>{activos}</p>
        </div>

        <div className="card">
          <FileWarning size={32} />
          <h3>Anulados</h3>
          <p>{totalAnulados}</p>
        </div>

        <div className="card">
          <BarChart3 size={32} />
          <h3>Sin Seguimiento</h3>
          <p>{sinSeguimiento}</p>
        </div>

      </div>

      <div className="charts">

        <div className="chart-card">

          <h2>
            Líneas Misionales
          </h2>

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <BarChart data={lineas}>

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="nombre"
              />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="total"
                fill="#3b82f6"
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        <div className="chart-card">

          <h2>
            Seguimiento Documental
          </h2>

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <PieChart>

              <Pie
                data={
                  seguimientoData
                }
                dataKey="value"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >

                {seguimientoData.map(
                  (_, index) => (

                    <Cell
                      key={index}
                      fill={
                        COLORS[index]
                      }
                    />

                  )
                )}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>

        </div>

      </div>

      <div className="chart-card">

        <h2>
          Sin Seguimiento por Línea
        </h2>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <BarChart
            data={
              pendientesLinea
            }
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="linea"
            />

            <YAxis />

            <Tooltip />

            <Bar
              dataKey="total"
              fill="#ef4444"
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="chart-card">

        <h2>
          Expedientes Pendientes
        </h2>

        <table
          style={{
            width: "100%",
            color: "white",
            borderCollapse:
              "collapse",
          }}
        >

          <thead>

            <tr>

              <th>ID</th>
              <th>Solicitante</th>
              <th>Asunto</th>
              <th>Línea</th>

            </tr>

          </thead>

          <tbody>

            {sinSeguimientoRows.map(
              (
                row,
                index
              ) => (

                <tr key={index}>

                  <td>
                    {
                      String(
                        row[
                          "ID_ASIGNADO"
                        ] || ""
                      )
                    }
                  </td>

                  <td>
                    {
                      String(
                        row[
                          "Funcionario responsable_ solicitante"
                        ] || ""
                      )
                    }
                  </td>

                  <td>
                    {
                      String(
                        row[
                          "Asunto"
                        ] || ""
                      )
                    }
                  </td>

                  <td>
                    {
                      String(
                        row[
                          "linea Misional"
                        ] || ""
                      )
                    }
                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default App;