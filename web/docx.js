// The tool's Word documents, in its own colours. How a document is written is in design/docx.js, shared by all the tools.
import { word } from "./design/docx.js";

export const { writeDocx, toHtml } = word({ ink: "5A2A82", soft: "655F6E", line: "D5CBDD", fill: "F1E8F8" });
