import type { EvaluationGuide } from "../evaluation-guides";

export const design: Record<string, EvaluationGuide & { title: string; description: string }> = {
  "alternatives/figma": {
    title: "Figma alternatives for teams (Penpot vs Sketch)",
    description: "Compare Penpot and Sketch imports using a Figma checkout screen. Test component overrides, responsive layout and the handoff to a developer.",
    revisedAt: "2026-12-20",
    heading: "Will a change to one button still update every screen?",
    summary: "Try Penpot if your team works with shared components and wants to inspect CSS layout. On a Mac, Sketch can open a local .fig file directly. The quickest way to judge either import is to make the next design change. A screen can look right even when every button has become an independent drawing.",
    choices: [
      {
        name: "Penpot",
        fit: "Use the Penpot Exporter plugin in Figma to move a small library and a file that uses it. Penpot supports variants and variables, and its Inspect view shows how a flex layout translates to code.",
        tradeoff: "Allow time to fix spacing after import. Start with the narrowest screen your product supports.",
      },
      {
        name: "Sketch",
        fit: "If a client hands you a .fig file and you work on a Mac, open the file from Finder in Sketch.",
        tradeoff: "The Mac App Store edition lacks the Figma importer. Use the version distributed by Sketch for this trial.",
      },
    ],
    checks: [
      { task: "Copy a checkout flow with three instances of one primary button. Give them different labels before export.", pass: "After import, one change to the main button’s corner radius updates all three instances. Each keeps its own label." },
      { task: "Replace “Pay” with “Confirm and pay” on one screen. Narrow the frame from 390 to 320 pixels.", pass: "The label fits without covering the icon or pushing the total off screen. Record any manual fixes." },
      { task: "Change the shared accent colour, then inspect a disabled button and an active one.", pass: "The active button picks up the change. The disabled state keeps its separate colour." },
      { task: "Give a developer the new file and ask for the icon and horizontal padding.", pass: "They can export the icon and read the spacing without opening the original Figma file." },
    ],
    sources: [
      { label: "Penpot’s Figma migration FAQ", url: "https://community.penpot.app/t/can-i-migrate-my-figma-files-to-penpot/11317" },
      { label: "Penpot flexible layouts and inspection", url: "https://help.penpot.app/user-guide/designing/flexible-layouts/" },
      { label: "Sketch’s Figma importer and distribution limits", url: "https://www.sketch.com/docs/designing/importing-and-exporting/" },
    ],
    next: [{ label: "Moving an Adobe XD project?", href: "/alternatives/adobe-xd" }],
  },
  "alternatives/adobe-xd": {
    title: "Adobe XD alternatives for moving an existing prototype",
    description: "Move Adobe XD artwork to Figma or Penpot using SVG. Keep a visual reference, catch missing photos and rebuild the interactions your reviewers need.",
    revisedAt: "2026-12-20",
    heading: "Keep the artwork and the click path together",
    summary: "Adobe lists XD in maintenance mode. For a project that still needs edits, export the artboards as SVG and rebuild the interactions in Figma or Penpot. If the client only needs an archive, an ordered PDF and a recording of the prototype may be enough.",
    choices: [
      {
        name: "Figma",
        fit: "Figma imports SVG artwork as editable vectors. Use it if your team already has a Figma component library and can replace exported controls with the real components.",
        tradeoff: "A vector that looks like a button has no destination. Reconnect each interaction in the prototype.",
      },
      {
        name: "Penpot",
        fit: "Penpot documents an SVG route for XD projects. Start with the artboards that will change in the next release.",
        tradeoff: "Penpot cannot open the native .xd file. Keep the original and check gradients, masks and text after import.",
      },
    ],
    checks: [
      { task: "In XD, record a product page, a size picker and the basket. Open and dismiss the picker once before adding an item.", pass: "The recording shows the return path as well as the successful purchase path. A reviewer can identify the expected screen after each tap." },
      { task: "Export each artboard as SVG with photos embedded. Also export the selected artboards to one PDF.", pass: "Open the exports in a separate folder without the original photos. No product image is missing." },
      { task: "Import the SVGs and change a size label from “M” to “Medium”.", pass: "The label can be edited as text and still fits. Recreate any outlined label that needs future edits." },
      { task: "Rebuild both paths and give the new link to someone who has only seen the recording.", pass: "They can dismiss the picker, return to the same product and reach the basket. Replace the old review link only after both paths work." },
    ],
    sources: [
      { label: "Adobe’s XD maintenance notice", url: "https://helpx.adobe.com/xd/desktop.html" },
      { label: "Adobe XD export settings for images and artboards", url: "https://helpx.adobe.com/xd/desktop/share-export-and-review/export-design-assets.html" },
      { label: "Importing SVGs in Figma", url: "https://help.figma.com/hc/en-us/articles/360040028034-Add-images-and-videos-to-designs" },
      { label: "Prototype actions in Figma", url: "https://help.figma.com/hc/en-us/articles/360040035874-Prototype-actions" },
      { label: "Penpot’s Adobe XD migration guide", url: "https://penpot.app/blog/adobe-xd-export/" },
    ],
    next: [{ label: "Compare Penpot and Sketch for a Figma handoff", href: "/alternatives/figma" }],
  },
  "alternatives/affinity-designer": {
    title: "Affinity Designer alternatives for SVG and print work",
    description: "Choose between the new Affinity app, Inkscape and Illustrator. Check which files a client can reopen and how to keep an editable Designer V2 original.",
    revisedAt: "2026-12-20",
    heading: "Which file does the client need to edit?",
    summary: "For a client who needs SVG icons, try Inkscape. If the contract calls for editable .ai artwork, finish the job in Illustrator. If you simply want to keep using Designer’s vector tools alongside photo editing, try the new Affinity app on a copy of the project first.",
    choices: [
      {
        name: "Affinity",
        fit: "The successor combines vector design, pixel editing and page layout. On iPad it can open older Designer V1 and V2 projects.",
        tradeoff: "A collaborator using V2 on iPad cannot reopen a file saved by the new app. Keep the original until everyone who edits the project can open the new copy.",
      },
      {
        name: "Inkscape",
        fit: "Use Inkscape SVG as the working file for web icons and supply a separate plain SVG to the developer.",
        tradeoff: "Check the delivery copy after export. Plain SVG leaves out Inkscape’s editor-specific data.",
      },
      {
        name: "Adobe Illustrator",
        fit: "For a printer or studio requesting .ai, open a copy of the exported artwork in Illustrator and save an Illustrator working file.",
        tradeoff: "The .ai extension alone tells you little about editability. Ask which text, paths and layers the studio needs to change.",
      },
    ],
    checks: [
      { task: "Duplicate a label that includes a logo, a clipped photo and a product weight. Keep the original Designer file untouched.", pass: "Reopen the duplicate in the recipient’s app and version. The photo is visible inside its crop without access to your working folder." },
      { task: "Change “250 g” to “1 kg” and adjust one curve in the logo.", pass: "The recipient can edit the type and move an individual node. If the logo selects as a single bitmap, go back to the vector original." },
      { task: "For web use, render the exported logo at 24 pixels and again at 240 pixels in a browser.", pass: "The small version has legible gaps. The large version has clean edges and the artwork stays within its bounds." },
      { task: "For print, export a proof at the intended size. Measure a known dimension on a printout with scaling disabled.", pass: "A 70 mm label measures 70 mm within the printer’s tolerance. Check bleed and colour settings against the printer’s brief before delivery." },
    ],
    sources: [
      { label: "Affinity file compatibility and the V2 licence", url: "https://www.affinity.studio/get-affinity" },
      { label: "Canva’s introduction to the combined Affinity app", url: "https://www.canva.com/newsroom/news/all-new-affinity/" },
      { label: "Inkscape SVG and plain SVG", url: "https://wiki.inkscape.org/wiki/InkscapeSVG" },
      { label: "Adobe Illustrator import and save formats", url: "https://helpx.adobe.com/illustrator/desktop/get-started/learn-the-basics/supported-file-formats-in-illustrator.html" },
    ],
    next: [],
  },
  "alternatives/excalidraw": {
    title: "Excalidraw alternatives for editable diagrams",
    description: "Try tldraw for copied Excalidraw sketches or draw.io for flowcharts. Check whether arrows stay attached and another person can edit the saved diagram.",
    revisedAt: "2026-12-20",
    heading: "Can someone else move a box without redrawing the arrows?",
    summary: "Try tldraw first if you want to keep editing a sketch you’ve already made in Excalidraw. Choose draw.io if the sketch is becoming a flowchart that people will maintain. Keep the .excalidraw source alongside any image you publish so there’s a way back to the original shapes.",
    choices: [
      {
        name: "tldraw",
        fit: "Copy a selection of shapes directly from Excalidraw. The tldraw editor has a clipboard handler that converts Excalidraw objects into its own shapes.",
        tradeoff: "Test a labelled arrow and a group before moving the entire board. Pasting a screenshot only gives you an image.",
      },
      {
        name: "draw.io",
        fit: "Redraw the parts of a process that will change often. Floating connectors can follow a shape around the canvas as you rearrange steps.",
        tradeoff: "An imported Excalidraw SVG appears as an image shape in draw.io. Budget time to recreate each decision and connector you need to edit.",
      },
    ],
    checks: [
      { task: "Make a small flowchart with an “In stock?” diamond. Send “Yes” to “Pack order” and “No” to “Notify buyer”.", pass: "In the destination editor you can select each box independently and edit the question." },
      { task: "Swap the positions of “Pack order” and “Notify buyer” by dragging the boxes.", pass: "Both arrows follow the boxes and the “Yes” label still belongs to the packing route." },
      { task: "Insert “Confirm address” between the decision and the packing step.", pass: "You can reroute the existing connector and add one new arrow without redrawing the other branch." },
      { task: "Send a colleague the editable file or board link plus a PNG for the handbook.", pass: "They can rename a step, save the change and export a fresh image that’s legible at the handbook’s column width." },
    ],
    sources: [
      { label: "Excalidraw scene and image formats", url: "https://github.com/excalidraw/excalidraw" },
      { label: "How tldraw handles Excalidraw clipboard content", url: "https://tldraw.dev/sdk-features/external-content" },
      { label: "Editing flowchart connectors in draw.io", url: "https://www.drawio.com/docs/getting-started/basic-flowchart/" },
      { label: "How draw.io inserts SVG images", url: "https://www.drawio.com/docs/manual/insert/svg-insert/" },
    ],
    next: [],
  },
};
