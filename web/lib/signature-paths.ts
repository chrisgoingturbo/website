import { readFile } from "node:fs/promises";
import path from "node:path";
import opentype from "opentype.js";

export interface SignatureOutline {
  paths: string[];
  width: number;
}

/* Builds the signature's glyph outlines at build time, so the browser gets
   plain SVG path data instead of downloading opentype.js and the font file
   only to draw one word. Geometry matches what <Signature> expects. */
export async function getSignatureOutline(
  text: string,
  fontSize: number,
  fontFile = "LastoriaBoldRegular.otf",
): Promise<SignatureOutline> {
  const buffer = await readFile(path.join(process.cwd(), "public", fontFile));
  const font = opentype.parse(
    buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  );

  const horizontalPadding = fontSize * 0.1;
  const baseline = fontSize * 1.5;
  let x = horizontalPadding;
  const paths: string[] = [];

  for (const character of text) {
    const glyph = font.charToGlyph(character);
    paths.push(glyph.getPath(x, baseline, fontSize).toPathData(3));

    const advanceWidth = glyph.advanceWidth ?? font.unitsPerEm;
    x += advanceWidth * (fontSize / font.unitsPerEm);
  }

  return { paths, width: x + horizontalPadding };
}
