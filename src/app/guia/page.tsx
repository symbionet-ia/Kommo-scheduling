import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { readGuide, type GuideBlock } from "@/lib/guide";

export const metadata: Metadata = {
  title: "Guía de usuario · Carga masiva de turnos",
};

function Inline({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={index} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "heading":
      if (block.level === 1) {
        return <h1 className="text-3xl font-semibold tracking-tight">{block.text}</h1>;
      }
      if (block.level === 2) {
        return (
          <h2 id={block.id} className="mt-8 scroll-mt-6 border-b pb-2 text-xl font-semibold">
            {block.text}
          </h2>
        );
      }
      return (
        <h3 id={block.id} className="mt-4 scroll-mt-6 text-lg font-medium">
          {block.text}
        </h3>
      );
    case "paragraph":
      return (
        <p className="leading-7">
          <Inline text={block.text} />
        </p>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          className={`flex flex-col gap-2 pl-6 leading-7 ${block.ordered ? "list-decimal" : "list-disc"}`}
        >
          {block.items.map((item) => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                {block.head.map((cell) => (
                  <TableHead key={cell}>{cell}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.rows.map((row) => (
                <TableRow key={row.join("|")}>
                  {row.map((cell, index) => (
                    <TableCell
                      key={index}
                      className={`align-top whitespace-normal ${block.head.length === 2 ? "min-w-40" : ""}`}
                    >
                      <Inline text={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      );
  }
}

export default function GuidePage() {
  const blocks = readGuide();
  const sections = blocks.flatMap((block) =>
    block.type === "heading" &&
    (block.level === 2 || block.id === "formato-de-cada-columna")
      ? [block]
      : [],
  );
  const firstSection = blocks.findIndex(
    (block) => block.type === "heading" && block.level === 2,
  );
  const split = firstSection === -1 ? blocks.length : firstSection;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Ecolink · Kommo</p>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Ir a la carga de turnos
        </Link>
      </div>
      {blocks.slice(0, split).map((block, index) => (
        <Block key={index} block={block} />
      ))}
      <nav aria-label="Contenido" className="rounded-lg border bg-muted/40 p-4">
        <p className="mb-2 font-medium">Contenido</p>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="underline-offset-4 hover:underline">
                {section.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {blocks.slice(split).map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </main>
  );
}
