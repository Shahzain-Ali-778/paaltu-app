// Colours, labels and icons for Safe / Risky / Bad — shared by server and browser code
import { CircleCheck, TriangleAlert, OctagonX } from "lucide-react";

export const VERDICT_STYLE = {
  safe:  { label: "Safe",       bg: "bg-mint",  text: "text-green-800", Icon: CircleCheck },
  risky: { label: "Be careful", bg: "bg-peach", text: "text-amber-800", Icon: TriangleAlert },
  bad:   { label: "Not safe",   bg: "bg-blush", text: "text-red-800",   Icon: OctagonX },
};