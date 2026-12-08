import { Extension } from "@tiptap/core";
import { contrastInkForBackground } from "@/lib/themes";
import { len } from "@/lib/text";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    backgroundColor: {
      /** Sets the inline background color on selected text. */
      setBackgroundColor: (color: string) => ReturnType;
      /** Clears the inline background color on selected text. */
      unsetBackgroundColor: () => ReturnType;
    };
  }
}

/**
 * Inline text background color (distinct from highlight mark). Adds a contrasting
 * ink unless the span also carries an explicit text color, so pastel fills stay
 * readable on dark themes where inherited `--ko-text` is light.
 */
export const BackgroundColor = Extension.create({
  name: "backgroundColor",

  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          backgroundColor: {
            default: null,
            parseHTML: (element) => element.style.backgroundColor || null,
            renderHTML: (attributes) => {
              const background: string = attributes.backgroundColor ?? "";
              if (len(background) === 0) return {};
              const style = `background-color: ${background}`;
              if (len(attributes.color ?? "") > 0) return { style };
              return { style: `${style}; color: ${contrastInkForBackground(background)}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setBackgroundColor:
        (color: string) =>
        ({ chain }) =>
          chain().setMark("textStyle", { backgroundColor: color }).run(),
      unsetBackgroundColor:
        () =>
        ({ chain }) =>
          chain().setMark("textStyle", { backgroundColor: null }).removeEmptyTextStyle().run(),
    };
  },
});
