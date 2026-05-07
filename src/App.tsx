import React, { useState } from "react";
import OpenAI from "openai";
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker?url";

import {PROMPT} from "./pages/prompt";
import {CVTemplate} from "./pages/basicTemplate";

// =====================
// CONFIG PDF WORKER
// =====================
(pdfjsLib as any).GlobalWorkerOptions.workerSrc = workerSrc;

// =====================
// OPENAI CLIENT
// =====================
const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});


// =====================
// APP
// =====================
const App = () => {
  const [file, setFile] = useState<File | null>(null);
  const [cv, setCv] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // =====================
  // EXTRAER TEXTO (FALLBACK)
  // =====================
  const extractTextFromPDF = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      fullText += strings.join(" ") + "\n";
    }

    return fullText.slice(0, 12000);
  };

  // =====================
  // PDF → IA
  // =====================
  const classifyCV = async (file: File) => {
    try {
      const buffer = await file.arrayBuffer();
      const base64 = btoa(
        new Uint8Array(buffer).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ""
        )
      );

      const response = await client.responses.create({
        model: "gpt-4.1",
        input: [
          { role: "system", content: PROMPT },
          {
            role: "user",
            content: [
              {
                type: "input_file",
                filename: file.name,
                file_data: `data:application/pdf;base64,${base64}`,
              },
            ],
          },
        ],
      });

      return JSON.parse(response.output_text);
    } catch (err) {
      console.error("Error PDF:", err);
      return null;
    }
  };

  // =====================
  // TEXTO → IA (FALLBACK)
  // =====================
  const classifyCVFromText = async (text: string) => {
    try {
      const response = await client.responses.create({
        model: "gpt-4.1",
        input: [
          { role: "system", content: PROMPT },
          { role: "user", content: text },
        ],
      });

      return JSON.parse(response.output_text);
    } catch (err) {
      console.error("Error texto:", err);
      return null;
    }
  };

  // =====================
  // PROCESAR CV
  // =====================
  const processCV = async () => {
    if (!file) return;

    setLoading(true);

    try {
      let result = await classifyCV(file);

      if (!result) {
        const text = await extractTextFromPDF(file);
        result = await classifyCVFromText(text);
      }
      setCv(result);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  // =====================
  // DESCARGAR PDF
  // =====================
  const downloadCV = async () => {
  const html2pdf = (await import("html2pdf.js")).default;

  const element = document.getElementById("cv-template");

  html2pdf()
    .set({
      margin: 0,
      filename: "cv_generado.pdf",
      html2canvas: {
        scale: 2,
        useCORS: true,
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
      },
    })
    .from(element)
    .save();
};

  return (
    <div style={{ padding: 20 }}>
      <h2>📄 CV AI Generator</h2>

      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <br /><br />

      <button onClick={processCV} disabled={!file || loading}>
        {loading ? "Procesando..." : "Procesar CV"}
      </button>

      <button onClick={downloadCV} disabled={!cv}>
        Descargar PDF
      </button>

      {cv && (
        <CVTemplate  cv={cv} setCv={setCv} />
       )}
    </div>
  );
};

export default App;

