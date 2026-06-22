import { createTheme, MantineColorsTuple } from "@mantine/core";

const brand: MantineColorsTuple = [
  "#eef3ff",
  "#dce4f5",
  "#b9c7e2",
  "#94a8d0",
  "#748dc1",
  "#5f7cb8",
  "#5474b4",
  "#44639f",
  "#39588f",
  "#2d4b81",
];

export const theme = createTheme({
  primaryColor: "brand",
  colors: { brand },
  fontFamily: "Inter, sans-serif",
  headings: { fontFamily: "Inter, sans-serif", fontWeight: "600" },
  defaultRadius: "md",
  autoContrast: true,
  luminanceThreshold: 0.3,
  cursorType: "pointer",
  components: {
    Button: {
      defaultProps: { radius: "md" },
    },
    Card: {
      defaultProps: { radius: "md", withBorder: true },
    },
    TextInput: {
      defaultProps: { radius: "md" },
    },
    Select: {
      defaultProps: { radius: "md" },
    },
    DatePickerInput: {
      defaultProps: { radius: "md" },
    },
  },
});
