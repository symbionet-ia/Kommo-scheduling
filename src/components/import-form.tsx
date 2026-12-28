"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type TurnoRow = {
  rowNumber: number;
  zona: string;
  nombre: string;
  barrio: string;
  direccion: string;
  depto: string;
  telefono: string;
  semana: string;
  observaciones: string;
};

type Preview = {
  sheetName: string;
  rows: TurnoRow[];
};

type ImportResult = {
  rowNumber: number;
  ok: boolean;
  leadId?: number;
  merged?: boolean;
  error?: string;
};

export function ImportForm() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [statusText, setStatusText] = useState("Revisando la conexión con Kommo…");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/status")
      .then(async (response) => {
        const body = await response.json();
        setConfigured(Boolean(body.configured) && !body.error);
        setStatusText(
          body.error ||
            body.message ||
            "Kommo respondió. Embudo turnos y Leads Entrantes están disponibles.",
        );
      })
      .catch(() => {
        setConfigured(false);
        setStatusText("No pude revisar la conexión con Kommo.");
      });
  }, []);

  const created = useMemo(
    () => results?.filter((item) => item.ok).length || 0,
    [results],
  );

  async function onPreview() {
    if (!file) return;
    setBusy(true);
    setError("");
    setResults(null);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/preview", { method: "POST", body: form });
    const body = await response.json();
    setBusy(false);
    if (!response.ok) {
      setPreview(null);
      setError(body.error || "No pude leer el archivo.");
      return;
    }
    setPreview(body);
  }

  async function onImport() {
    if (!preview) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: preview.rows }),
    });
    const body = await response.json();
    setBusy(false);
    if (!response.ok) {
      setError(body.error || "No pude cargar las filas.");
      return;
    }
    setResults(body.results);
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Ecolink · Kommo</p>
        <h1 className="text-3xl font-semibold tracking-tight">Carga masiva de turnos</h1>
        <p className="max-w-2xl text-muted-foreground">
          Subí el Excel y cada fila entra en Embudo turnos, etapa Leads Entrantes,
          con los mismos datos que hoy carga la planilla.
        </p>
      </div>

      <Alert>
        <AlertTitle>
          {configured ? "Cuenta conectada" : "Falta el token de Kommo"}
        </AlertTitle>
        <AlertDescription>{statusText}</AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Archivo</CardTitle>
          <CardDescription>
            La lectura usa la hoja con las columnas Zona, Nombre, Barrio,
            Direccion, Depto, Telefono, Semana y Observaciones. Se detiene en la
            primera fila vacía.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="excel">Excel de turnos</Label>
            <Input
              id="excel"
              type="file"
              accept=".xlsx"
              onChange={(event) => {
                setFile(event.target.files?.[0] || null);
                setPreview(null);
                setResults(null);
                setError("");
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={onPreview} disabled={!file || busy}>
              Ver filas
            </Button>
            <Button
              variant="outline"
              onClick={onImport}
              disabled={!preview || preview.rows.length === 0 || busy || !configured}
            >
              Cargar en Kommo
            </Button>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>

      {preview ? (
        <Card>
          <CardHeader>
            <CardTitle>Filas de {preview.sheetName}</CardTitle>
            <CardDescription>
              {preview.rows.length === 1
                ? "1 fila lista para cargar."
                : `${preview.rows.length} filas listas para cargar.`}
            </CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {preview.rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Esta hoja no tiene filas para cargar.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fila</TableHead>
                    <TableHead>Zona</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Barrio</TableHead>
                    <TableHead>Direccion</TableHead>
                    <TableHead>Depto</TableHead>
                    <TableHead>Telefono</TableHead>
                    <TableHead>Semana</TableHead>
                    <TableHead>Observaciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {preview.rows.map((row) => (
                    <TableRow key={row.rowNumber}>
                      <TableCell>{row.rowNumber}</TableCell>
                      <TableCell>{row.zona}</TableCell>
                      <TableCell>{row.nombre}</TableCell>
                      <TableCell>{row.barrio}</TableCell>
                      <TableCell>{row.direccion}</TableCell>
                      <TableCell>{row.depto}</TableCell>
                      <TableCell>{row.telefono}</TableCell>
                      <TableCell>{row.semana}</TableCell>
                      <TableCell>{row.observaciones}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : null}

      {results ? (
        <Card>
          <CardHeader>
            <CardTitle>Resultado</CardTitle>
            <CardDescription>
              {created} de {results.length} filas quedaron en Kommo.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {results.map((item) => (
              <div
                key={item.rowNumber}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <Badge variant={item.ok ? "secondary" : "destructive"}>
                  Fila {item.rowNumber}
                </Badge>
                <span>
                  {item.ok
                    ? `Lead ${item.leadId}${item.merged ? " · Kommo la unió con una tarjeta existente" : ""}`
                    : item.error}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
